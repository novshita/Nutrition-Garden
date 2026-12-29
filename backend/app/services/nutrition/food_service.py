"""Food search and lookup with a local cache so the app survives USDA outages (spec §19, §66)."""

import logging
from datetime import UTC, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import FOOD_SEARCH_WINDOW, USDA_CACHE_TTL_DAYS
from app.models import UsdaFoodCache
from app.schemas.nutrition import FoodDetailResponse, FoodItem, FoodSearchResponse
from app.services.nutrition.usda_client import UsdaClient, UsdaUnavailableError
from app.services.nutrition.usda_normalizer import normalize_food

logger = logging.getLogger(__name__)

GENERIC_DATA_TYPES = ["Foundation", "SR Legacy"]
BRANDED_DATA_TYPE = "Branded"


def _escape_like(text: str) -> str:
    return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


# Words that mark a processed or unusual form of a food. Someone searching "banana" almost always means
# the plain fruit, so these sink down the list (they are never removed).
_PROCESSED_WORDS = frozenset(
    [
        "dehydrated",
        "dried",
        "powder",
        "powdered",
        "flour",
        "chips",
        "freeze-dried",
        "babyfood",
        "infant",
        "juice",
        "syrup",
        "candied",
        "canned",
        "frozen",
        "flavored",
        "imitation",
        "substitute",
        "puffed",
        "meatless",
        "breaded",
        "giblets",
        "feet",
        "gizzard",
        "liver",
        "heart",
        "neck",
        "tongue",
        "tripe",
        "kidney",
        "brain",
        "lungs",
        "spleen",
        "smoked",
        "cured",
    ]
)

# shortcut: a hand-made list. Foods people nearly always eat cooked: for these, "rice" should find cooked
# rice, not the 3x-higher-calorie raw grain. Fruit is left out on purpose (raw apples are what people
# mean). Add a word here when a search for it leads with the raw form.
_COOKED_STAPLES = frozenset(
    [
        "rice",
        "pasta",
        "spaghetti",
        "noodle",
        "chicken",
        "beef",
        "pork",
        "turkey",
        "lamb",
        "fish",
        "salmon",
        "egg",
        "potato",
        "bean",
        "lentil",
        "quinoa",
        "oat",
    ]
)
_AS_EATEN_WORDS = frozenset(
    [
        "cooked",
        "boiled",
        "steamed",
        "baked",
        "roasted",
        "fried",
        "scrambled",
        "poached",
        "grilled",
        "simmered",
        "stewed",
        "broiled",
        "heated",
    ]
)
_RAW_WORDS = frozenset(["raw", "dry", "uncooked", "unprepared", "crude"])


def _forms(word: str) -> set[str]:
    """The word and its simple singulars, so "potatoes" matches "potato" and "cakes" matches "cake"."""
    forms = {word}
    if word.endswith("s"):
        forms.add(word[:-1])
    if word.endswith("es"):
        forms.add(word[:-2])
    return forms


def _same_phrase(left: list[str], right: list[str]) -> bool:
    return len(left) == len(right) and all(
        _forms(a) & _forms(b) for a, b in zip(left, right, strict=True)
    )


def rank_foods(foods: list[FoodItem], query: str) -> list[FoodItem]:
    """Plain, closely-named foods first. A stable sort, so USDA's own order breaks ties.

    "rice" puts "Rice, white, cooked" ahead of "Rice crackers" (the name before the first comma is the
    food itself), and for everyday cooked staples the as-eaten forms lead the raw and dry ones.
    """
    wanted = query.lower().replace(",", " ").split()
    wants_staple = any(_forms(word) & _COOKED_STAPLES for word in wanted[:1])
    chose_a_form = any(word in _AS_EATEN_WORDS | _RAW_WORDS for word in wanted)
    prefer_as_eaten = wants_staple and not chose_a_form

    def key(food: FoodItem) -> tuple[int, int, int, int, int, int]:
        name = food.name.lower()
        words = [w.strip(",()") for w in name.replace(",", " , ").split()]
        first_part = name.split(",")[0].strip()
        named_exactly = 0 if wanted and _same_phrase(first_part.split(), wanted) else 1
        has_every_word = 0 if all(any(_forms(w) & _forms(t) for t in words) for w in wanted) else 1
        starts = 0 if wanted and first_part.startswith(wanted[0]) else 1
        raw_form = 1 if prefer_as_eaten and not any(w in _AS_EATEN_WORDS for w in words) else 0
        processed = sum(1 for w in words if w in _PROCESSED_WORDS)
        return (named_exactly, has_every_word, starts, raw_form, processed, len(words))

    return sorted(foods, key=key)


def build_search_response(raw: dict, query: str, page: int, page_size: int) -> FoodSearchResponse:
    """Turn a raw USDA answer (the first FOOD_SEARCH_WINDOW matches) into one ranked page of results.

    Raises on an unusable payload.
    """
    foods = rank_foods(
        [normalize_food(item) for item in raw.get("foods", []) if "fdcId" in item], query
    )
    # shortcut: pages only cover the window, so very broad searches stop at FOOD_SEARCH_WINDOW foods.
    # Searching for something more specific is the way past that; revisit if people ask for more.
    return FoodSearchResponse(
        query=query,
        page=page,
        total_hits=int(raw.get("totalHits", len(foods))),
        total_pages=max(1, -(-len(foods) // page_size)),
        results=foods[(page - 1) * page_size : page * page_size],
        source="usda",
    )


def search_foods(
    db: Session,
    client: UsdaClient,
    query: str,
    page: int,
    page_size: int,
    include_branded: bool,
) -> FoodSearchResponse:
    data_types = GENERIC_DATA_TYPES + ([BRANDED_DATA_TYPE] if include_branded else [])
    try:
        raw = client.search(query, 1, FOOD_SEARCH_WINDOW, data_types)
        return build_search_response(raw, query, page, page_size)
    except (UsdaUnavailableError, KeyError, TypeError, ValueError):
        logger.warning("USDA search unavailable; falling back to cached foods")
        return search_cache(db, query, page, page_size)


def search_cache(db: Session, query: str, page: int, page_size: int) -> FoodSearchResponse:
    pattern = f"%{_escape_like(query)}%"
    where = UsdaFoodCache.name.ilike(pattern, escape="\\")
    rows = list(
        db.scalars(
            select(UsdaFoodCache)
            .where(where)
            .order_by(UsdaFoodCache.last_accessed_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    )
    total = db.scalar(select(func.count(UsdaFoodCache.id)).where(where)) or 0
    return FoodSearchResponse(
        query=query,
        page=page,
        total_hits=total,
        total_pages=max(1, -(-total // page_size)),
        results=[FoodItem.model_validate(row.data_json) for row in rows],
        source="cache",
    )


def get_food(db: Session, client: UsdaClient, fdc_id: int) -> FoodDetailResponse:
    """Fresh cache first, then USDA. A stale cached copy is used if USDA is down.

    Raises UsdaNotFoundError for unknown ids and UsdaUnavailableError if USDA is down and the
    food was never cached.
    """
    now = datetime.now(UTC)
    cached = db.scalar(select(UsdaFoodCache).where(UsdaFoodCache.fdc_id == fdc_id))
    if cached is not None and cached.fetched_at > now - timedelta(days=USDA_CACHE_TTL_DAYS):
        cached.last_accessed_at = now
        db.flush()
        return FoodDetailResponse(
            food=FoodItem.model_validate(cached.data_json), source="cache", stale=False
        )

    try:
        food = normalize_food(client.get_food(fdc_id))
    except UsdaUnavailableError:
        if cached is None:
            raise
        logger.warning("USDA unavailable; serving stale cached food %s", fdc_id)
        return FoodDetailResponse(
            food=FoodItem.model_validate(cached.data_json), source="cache", stale=True
        )

    _store(db, food, cached, now)
    return FoodDetailResponse(food=food, source="usda", stale=False)


def _store(db: Session, food: FoodItem, existing: UsdaFoodCache | None, now: datetime) -> None:
    payload = food.model_dump(mode="json")
    if existing is not None:
        existing.name, existing.data_json = food.name[:500], payload
        existing.fetched_at = existing.last_accessed_at = now
        db.flush()
        return
    try:
        with db.begin_nested():  # a concurrent request may have inserted the same food
            db.add(
                UsdaFoodCache(
                    fdc_id=food.fdc_id,
                    name=food.name[:500],
                    data_json=payload,
                    fetched_at=now,
                    last_accessed_at=now,
                )
            )
    except IntegrityError:
        logger.info("Food %s was cached concurrently", food.fdc_id)
