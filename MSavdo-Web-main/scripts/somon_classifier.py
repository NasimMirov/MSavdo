#!/usr/bin/env python3
"""Deterministic Somon category classifier.

Reads one JSON object from stdin and writes one JSON object to stdout.
The caller supplies the current official category snapshot.
"""
import json
import re
import sys
import unicodedata

FORBIDDEN = ()
STOP = {
    "и", "в", "во", "на", "для", "из", "с", "со", "по", "под", "до", "от", "the", "and", "for", "with", "of",
    "товар", "товары", "категория", "новый", "новая", "новое", "новые", "комплект", "набор", "шт", "шт.",
}
ALIASES = {
    "фонарь": {"светильник", "освещение", "туризм", "кемпинг"},
    "кемпинг": {"туризм", "пикник", "палатка", "поход"},
    "наушник": {"гарнитура", "аудио"},
    "зарядка": {"зарядное", "кабель", "питание"},
    "телефон": {"связь", "аксессуар"},
    "рюкзак": {"сумка", "туризм"},
    "кроссовка": {"обувь"},
    "кроссовки": {"обувь"},
    "кроссов": {"обувь"},
    "пылесос": {"уборка"},
    "лампа": {"освещение", "светильник"},
    "лампы": {"освещение", "светильник"},
    "электродвигатель": {"двигатель", "мотор", "электромобиль", "автомобиль", "транспорт", "电机", "电动车"},
    "двигатель": {"мотор", "электродвигатель", "транспорт", "двухколесный"},
    "мотор": {"двигатель", "электродвигатель", "автомобиль", "电机"},
    "электромобиль": {"автомобиль", "транспорт", "запчасти", "新能源", "电动车"},
}

# Explicit product signals are evaluated before path-token similarity. This prevents
# generic branch words such as "техника", "аксессуары" and "товары" from winning.
SIGNAL_RULES = (
    (r"(?:рюкзак|backpack|schoolbag|双肩包)", "Одежда и личные вещи / Чемоданы, сумки, клатчи"),
    (r"(?:кастрюл|сковород|приготовлени.{0,8}пищ|锅)", "Все для дома / Посуда и кухонная утварь / Приготовление пищи"),
    (r"(?:тарелк|чашк|стакан|сервировк|餐具|碗)", "Все для дома / Посуда и кухонная утварь / Cервировка стола"),
    (r"(?:посуда|кухонн.{0,12}утвар)", "Все для дома / Посуда и кухонная утварь / Другое"),
    (r"(?:конструктор|игрушк|пазл|кукл|настольн.{0,10}игр|детск.{0,10}(?:игр|товар)|玩具)", "Детский мир / Игрушки"),
    (r"(?:мужск.{0,12}(?:куртк|пальто|верхн.{0,8}одежд)|куртк.{0,12}(?:мужск|мужчин))", "Одежда и личные вещи / Мужская одежда / Верхняя одежда"),
    (r"(?:женск.{0,12}(?:куртк|пальто|верхн.{0,8}одежд)|куртк.{0,12}(?:женск|женщин))", "Одежда и личные вещи / Женская одежда / Верхняя одежда"),
    (r"(?:футболк|t.?shirt)", "Одежда и личные вещи / Мужская одежда / Футболки"),
    (r"(?:复印纸|打印纸|办公用纸|копировальн.{0,12}бумаг|офисн.{0,12}бумаг)", "Все для дома / Канцтовары"),
    (r"(?:墨水|墨盒|硒鼓|碳粉|чернил|картридж|тонер)", "Компьютеры и оргтехника / Принтеры и сканеры"),
    (r"(?:термопринтер|принтер|打印机|标签机|печат.{0,16}этикет|этикет.{0,16}печат|(?<![а-я])мфу(?![а-я]))", "Компьютеры и оргтехника / Принтеры и сканеры"),
    # Vehicle diagnostics and EV charging must be checked before phone, cable and
    # camera words: their descriptions often mention a smartphone app or a cable.
    (r"(?:диагностическ|автодиагност|автосканер|сканер.{0,12}(?:авто|автомобил|obd)|(?<![a-z])obd|(?<![a-z])vas\s?\d|(?<![a-z])odis(?![a-z])|elm\s?327|(?<![a-z])x\s?431|launch.{0,16}(?:crp|creader|диагност|сканер)|симулятор.{0,16}(?:сигнал|датчик)|тестер.{0,16}(?:авто|двигател|датчик)|汽车诊断)", "Транспорт / Автосервис и ремонт"),
    (r"(?:(?<![a-z])type\s?2(?![0-9])|(?<![a-z])gb\s?t(?![a-z])|(?<![a-z])evse|wallbox|электромобил|new\s?energy|tesla|тесла|充电桩|充电枪|新能源).{0,40}(?:заряд|кабел|адаптер|пистолет|розетк|разъем)|(?:разъем|пистолет).{0,24}заряд.{0,40}(?:vehicle|авто|автомобил|электромобил|new\s?energy)|(?:заряд|кабел|адаптер|пистолет).{0,40}(?:(?<![a-z])type\s?2(?![0-9])|(?<![a-z])gb\s?t(?![a-z])|(?<![a-z])evse|электромобил|tesla|тесла)", "Транспорт / Запчасти и принадлежности / Аксессуары для авто"),
    (r"(?:умн.{0,6}очк|смарт.?очк|smart.?glass|аудио.?очк|(?<![a-z])ai.?очк|очк.{0,24}(?:bluetooth|блютуз|наушник|(?<![a-z])ai(?![a-z]))|智能眼镜)", "Электроника и бытовая техника / Другая техника"),
    (r"(?:мотор|двигател|контроллер).{0,30}(?:электросамокат|самокат|скутер|электровелосипед)|(?:электросамокат|самокат|скутер|электровелосипед).{0,30}(?:мотор|двигател|контроллер)", "Транспорт / Запчасти и принадлежности / Мотозапчасти"),
    (r"(?:женск.{0,12}(?:обув|туфл|туфел|ботин|кроссов|кед|сапог|босонож|лофер)|(?:обув|туфл|туфел|ботин|кроссов|сапог|босонож|лофер).{0,16}(?:женск|для женщин)|жен鞋|女鞋)", "Одежда и личные вещи / Обувь / Женская обувь"),
    (r"(?:劳保鞋|皮鞋|运动鞋|跑步鞋|кроссов|кеды|ботин|туфл|туфел|лофер|сапог|обувь)", "Одежда и личные вещи / Обувь / Мужская обувь"),
    (r"(?:смартфон|мобильн.{0,10}телефон|iphone|айфон|手机)", "Телефоны и связь / Мобильные телефоны / Другая марка"),
    (r"(?:наушник|гарнитур|headphone|earphone)", "Телефоны и связь / Аксессуары для телефонов / Гарнитуры и наушники"),
    (r"(?:смарт.?час|умн.{0,10}час|smartwatch)", "Телефоны и связь / Аксессуары для телефонов / Смарт часы"),
    (r"(?:(?<![а-я])авто(?![а-я])|автомобил|автомашин|автозаряд|электромобил|车载|汽车|新能源|充电枪|电动车).{0,24}(?:запчаст|аксессуар|заряд|адаптер|пистолет|инвертор|пусков)|(?:запчаст|аксессуар|зарядн.{0,12}(?:устрой|станц)|зарядка|инвертор|пусков.{0,12}устрой).{0,24}(?:(?<![а-я])авто(?![а-я])|автомобил|автомашин|электромобил)", "Транспорт / Запчасти и принадлежности / Аксессуары для авто"),
    (r"(?:коврик|подлокотник|чехл.{0,8}сиден|органайзер|багажник).{0,40}(?:автомобил|(?<![а-я])авто(?![а-я])|машин)|автомобильн.{0,12}(?:коврик|подлокотник|органайзер|чехл)", "Транспорт / Запчасти и принадлежности / Аксессуары для авто"),
    (r"(?:кабель|провод).{0,24}(?:usb|type.?c|телефон|смартфон|заряд)|(?:usb|type.?c).{0,24}(?:кабель|провод)", "Телефоны и связь / Аксессуары для телефонов / Data-кабели"),
    (r"инвертор.{0,80}(?<![0-9])(?:12|24)\s?(?:v|в)(?![a-zа-я0-9])", "Транспорт / Запчасти и принадлежности / Аксессуары для авто"),
    (r"(?:бесперебойн|(?<![a-z])ups(?![a-z])|(?<![а-я])ибп(?![а-я])|портативн.{0,12}электростанц|солнечн.{0,12}(?:генератор|электростанц)|(?<![а-я])инвертор)", "Компьютеры и оргтехника / Комплектующие и аксессуары / Источники бесперебойного питания (ИБП)"),
    (r"(?:power.?bank|пауэрбанк|внешн.{0,8}аккумулятор|повербанк)", "Телефоны и связь / Аксессуары для телефонов / Внешние аккумуляторы"),
    (r"(?:зарядн.{0,12}(?:устрой|телефон)|зарядка)", "Телефоны и связь / Аксессуары для телефонов / Зарядные устройства"),
    (r"(?:электросамокат|гироскутер)", "Транспорт / Другой транспорт / Гироскутеры и электросамокаты"),
    (r"(?:велосипед|электровелосипед|самокат|ролик)", "Хобби, музыка и спорт / Велосипеды и принадлежности"),
    (r"(?:arduino|esp32|stm32|микроконтрол|开发板)", "Электроника и бытовая техника / Электронные компоненты и радиодетали"),
    (r"(?:резистор|конденсатор|катушк|индуктив|电阻|电容)", "Электроника и бытовая техника / Электронные компоненты и радиодетали"),
    (r"(?:(?<!свето)диод|транзистор|микросхем|芯片|二极管|三极管)", "Электроника и бытовая техника / Электронные компоненты и радиодетали"),
    (r"(?:пылесос)", "Электроника и бытовая техника / Техника для дома и кухни / Пылесосы"),
    (r"(?:чайник|кофевар|кофемашин)", "Электроника и бытовая техника / Техника для дома и кухни / Кофеварки / кофемолки"),
    (r"(?:утюг|стиральн.{0,10}машин)", "Электроника и бытовая техника / Техника для дома и кухни / Утюги"),
    (r"(?:светильник|ламп|люстр|освещен)", "Все для дома / Текстиль и интерьер / Светильники"),
    (r"(?:инструмент|отвертк|шуруповерт|дрель|крепеж)", "Строительство, сырье и ремонт / Ручной инструмент"),
    (r"(?:наушник|гарнитур)", "Телефоны и связь / Аксессуары для телефонов / Гарнитуры и наушники"),
)


def fold(value):
    value = unicodedata.normalize("NFKC", str(value or "")).lower().replace("ё", "е")
    return re.sub(r"[^\wЀ-ӿ㐀-鿿]+", " ", value, flags=re.UNICODE)


def token_stem(token):
    """Return a conservative stem for Russian/English inflections.

    The official catalog uses plural and case forms (for example, рюкзаки and
    рюкзак). A small suffix normalizer improves recall without turning short
    generic words into product evidence.
    """
    if len(token) < 5 or not re.search(r"[а-яa-z]", token, re.IGNORECASE):
        return token
    for suffix in (
        "иями", "ами", "ями", "ого", "ему", "ому", "ами", "ями", "ов", "ев", "ей",
        "ы", "и", "а", "я", "у", "ю", "е", "ом", "ем", "ой", "ий", "ый", "ая", "ое", "ые",
        "s", "es",
    ):
        if token.endswith(suffix) and len(token) - len(suffix) >= 4:
            return token[:-len(suffix)]
    return token


def tokens(value):
    result = []
    for token in fold(value).split():
        if len(token) < 3 or token in STOP or token.isdigit():
            continue
        result.append(token)
        result.append(token_stem(token))
        for alias in ALIASES.get(token, ()):
            result.append(alias)
            result.append(token_stem(alias))
    return set(result)


def product_text(payload):
    """Build evidence from the product itself, excluding source taxonomy."""
    fields = []
    for key, weight in (("title", 5), ("description", 2)):
        value = payload.get(key, "")
        fields.extend([str(value)] * weight)
    specs = payload.get("specifications", [])
    if isinstance(specs, list):
        for item in specs[:100]:
            if isinstance(item, dict):
                fields.append(f"{item.get('name', '')} {item.get('value', '')}")
    return " ".join(fields)


# Descriptions of almost any gadget mention "подключение к смартфону"; a phone
# category is only trusted when the title or specifications say so.
TITLE_ONLY_SIGNAL_TARGETS = {"Телефоны и связь / Мобильные телефоны / Другая марка"}


def signal_texts(payload):
    """Yield evidence for SIGNAL_RULES from the most to the least reliable field.

    Supplier descriptions are long and noisy (shoe pages mention delivery
    scanners, UPS pages list printers), so the title and specifications are
    checked first and the description is used only when they say nothing.
    """
    title = fold(payload.get("title", ""))
    specs = payload.get("specifications", [])
    spec_text = ""
    if isinstance(specs, list):
        spec_text = fold(" ".join(
            f"{item.get('name', '')} {item.get('value', '')}" for item in specs[:100] if isinstance(item, dict)
        ))
    yield title, False
    if spec_text:
        yield f"{title} {spec_text}", False
    yield fold(payload.get("description", "")), True


def source_text(payload):
    return f"{product_text(payload)} {payload.get('category_hint', '')}"


def meaningful_product_tokens(value):
    return {token for token in tokens(value) if token not in STOP and len(token) >= 4}


def classify(payload):
    categories = payload.get("categories")
    if not isinstance(categories, list):
        return {"status": "error", "reason": "categories_missing"}
    rows = [row for row in categories if isinstance(row, dict) and isinstance(row.get("path"), str) and str(row["path"]).strip()]
    if not rows:
        return {"status": "unclassified", "reason": "categories_empty", "path": None, "rubric_id": None, "confidence": 0.0}

    text = product_text(payload)
    text_tokens = tokens(text)

    # Resolve high precision product signals against product facts only. A
    # marketplace breadcrumb is never treated as evidence of what the item is.
    # A rule is accepted only when it maps to exactly one supplied path.
    signal_matches = []
    for evidence, from_description in signal_texts(payload):
        signal_matches = [
            target for pattern, target in SIGNAL_RULES
            if not (from_description and target in TITLE_ONLY_SIGNAL_TARGETS)
            and re.search(pattern, evidence, re.IGNORECASE)
        ]
        if signal_matches:
            break
    for target_path in signal_matches:
        matching_rows = [row for row in rows if row["path"] == target_path]
        if len(matching_rows) == 1:
            row = matching_rows[0]
            rubric_id = row.get("rubric_id")
            if isinstance(rubric_id, int) and rubric_id > 0:
                return {"status": "classified", "reason": "high_precision_product_signal", "path": row["path"], "rubric_id": rubric_id, "confidence": 0.97}

    vehicle_evidence = re.search(
        r"электродвигател|двигател.{0,24}(электромобил|двухколес|транспорт)|"
        r"мотор.{0,24}(авто|автомобил|электромобил|транспорт)|"
        r"запчаст.{0,24}(электромобил|авто|автомобил)|электромобил|"
        r"двухколесн.{0,16}(транспорт|средств)|geely|xingyue|xingrui|"
        r"电机|电动车|汽车|车载|新能源|充电枪",
        text,
        re.IGNORECASE,
    )
    if any(pattern.search(text) for pattern in FORBIDDEN):
        return {"status": "forbidden", "reason": "excluded_product_branch", "path": None, "rubric_id": None, "confidence": 0.0}

    if vehicle_evidence:
        vehicle_rows = [
            row for row in rows
            if re.search(r"транспорт|авто|автомоб|запчаст|汽车|车用|vehicle|car|交通", row["path"], re.IGNORECASE)
        ]
        preferred = [
            row for row in vehicle_rows
            if re.search(r"аксессуар.*авто|авто.*аксессуар", row["path"], re.IGNORECASE)
        ]
        if len(preferred) == 1:
            row = preferred[0]
            rubric_id = row.get("rubric_id")
            if isinstance(rubric_id, int) and rubric_id > 0:
                return {"status": "classified", "reason": "vehicle_fact_override", "path": row["path"], "rubric_id": rubric_id, "confidence": 0.99}
        if len(vehicle_rows) == 1:
            row = vehicle_rows[0]
            rubric_id = row.get("rubric_id")
            if isinstance(rubric_id, int) and rubric_id > 0:
                return {"status": "classified", "reason": "vehicle_fact_override", "path": row["path"], "rubric_id": rubric_id, "confidence": 0.99}

    title_tokens = meaningful_product_tokens(payload.get("title", ""))
    product_tokens = meaningful_product_tokens(product_text(payload))
    hint_tokens = meaningful_product_tokens(payload.get("category_hint", ""))
    scored = []
    for row in rows:
        path = row["path"]
        path_tokens = meaningful_product_tokens(path)
        if not path_tokens:
            continue
        title_hits = len(title_tokens & path_tokens)
        product_hits = len(product_tokens & path_tokens)
        hint_hits = len(hint_tokens & path_tokens)
        # Product evidence is dominant. The source taxonomy is only a weak prior,
        # so a marketplace hint cannot manufacture a category by itself.
        score = title_hits * 5.0 + product_hits * 1.4 + hint_hits * 0.25
        if vehicle_evidence and re.search(r"транспорт|авто|автомоб|запчаст|汽车|车用|vehicle|car|交通", path, re.IGNORECASE):
            score += 40.0
        if vehicle_evidence and re.search(r"плиты|печи|кухн", path, re.IGNORECASE):
            score -= 25.0
        leaf = meaningful_product_tokens(path.split(" / ")[-1])
        if leaf and leaf.issubset(title_tokens):
            score += 4.0
        scored.append((score, title_hits, product_hits, row))

    scored.sort(key=lambda item: (item[0], item[1], item[2]), reverse=True)
    # Ranked official paths let a downstream reranker (local LLM in the admin
    # editor) choose among plausible leaves when the lexical score is unsure.
    candidates = [item[3]["path"] for item in scored[:8] if item[0] > 0]
    if not scored:
        return {"candidates": candidates, "status": "unclassified", "reason": "insufficient_signal", "path": None, "rubric_id": None, "confidence": 0.0}

    best = scored[0]
    second = scored[1][0] if len(scored) > 1 else 0.0
    margin = best[0] - second
    confidence = min(0.99, max(0.0, 0.45 + min(best[0], 20.0) / 40.0 + min(margin, 10.0) / 20.0))

    # Semantic lexical fallback: when exact rules are silent, use the product
    # facts, inflection stems, aliases, and the leaf meaning together. This keeps
    # weak but meaningful titles categorizable while leaving empty/generic text
    # available for manual review.
    if best[2] >= 1 and best[0] >= 1.2 and margin >= 0.35:
        row = best[3]
        rubric_id = row.get("rubric_id")
        if isinstance(rubric_id, int) and rubric_id > 0:
            semantic_confidence = min(0.9, max(0.72, 0.72 + min(best[0], 10.0) / 50.0 + min(margin, 5.0) / 25.0))
            reason = "semantic_official_catalog_match" if best[0] < 5.0 else "weighted_official_path_match"
            return {"candidates": candidates, "status": "classified", "reason": reason, "path": row["path"], "rubric_id": rubric_id, "confidence": round(semantic_confidence, 4)}

    if best[0] < 5.0:
        return {"candidates": candidates, "status": "unclassified", "reason": "insufficient_product_semantics", "path": None, "rubric_id": None, "confidence": round(max(0.0, confidence), 4)}
    if best[1] == 0 or margin < 2.0 or confidence < 0.68:
        return {"candidates": candidates, "status": "ambiguous", "reason": "close_category_candidates", "path": None, "rubric_id": None, "confidence": round(confidence, 4)}

    row = best[3]
    rubric_id = row.get("rubric_id")
    if not isinstance(rubric_id, int) or rubric_id <= 0:
        return {"candidates": candidates, "status": "unclassified", "reason": "invalid_rubric_id", "path": None, "rubric_id": None, "confidence": 0.0}
    return {"candidates": candidates, "status": "classified", "reason": "weighted_official_path_match", "path": row["path"], "rubric_id": rubric_id, "confidence": round(confidence, 4)}


def main():
    try:
        payload = json.load(sys.stdin)
        result = classify(payload if isinstance(payload, dict) else {})
    except Exception as exc:
        result = {"status": "error", "reason": "invalid_input", "detail": str(exc)[:200]}
    sys.stdout.write(json.dumps(result, ensure_ascii=False, separators=(",", ":")))
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
