import importlib.util
import pathlib
import unittest

SCRIPT = pathlib.Path(__file__).with_name("somon_classifier.py")
SPEC = importlib.util.spec_from_file_location("somon_classifier", SCRIPT)
CLASSIFIER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CLASSIFIER)

CATEGORIES = [
    {"rubric_id": 171, "path": "Все для дома / Канцтовары"},
    {"rubric_id": 197, "path": "Компьютеры и оргтехника / Принтеры и сканеры"},
    {"rubric_id": 2961, "path": "Одежда и личные вещи / Обувь / Мужская обувь"},
    {"rubric_id": 2963, "path": "Одежда и личные вещи / Обувь / Женская обувь"},
    {"rubric_id": 3117, "path": "Транспорт / Запчасти и принадлежности / Аксессуары для авто"},
    {"rubric_id": 3093, "path": "Телефоны и связь / Аксессуары для телефонов / Data-кабели"},
    {"rubric_id": 3043, "path": "Электроника и бытовая техника / Техника для дома и кухни / Пылесосы"},
    {"rubric_id": 3501, "path": "Одежда и личные вещи / Чемоданы, сумки, клатчи"},
    {"rubric_id": 3502, "path": "Все для дома / Посуда и кухонная утварь / Приготовление пищи"},
]


class SomonClassifierTests(unittest.TestCase):
    def classify(self, title, description="", category_hint="", specifications=None, categories=None):
        return CLASSIFIER.classify({
            "title": title,
            "description": description,
            "category_hint": category_hint,
            "specifications": specifications or [],
            "categories": categories or CATEGORIES,
        })

    def test_office_paper_ignores_source_hint_about_printer(self):
        result = self.classify("A4复印纸 70g 500张", category_hint="Принтеры и сканеры")
        self.assertEqual(result["path"], CATEGORIES[0]["path"])

    def test_ink_belongs_to_printer_supplies_not_stationery(self):
        result = self.classify("适用爱普生004墨水瓶 打印机连供墨水")
        self.assertEqual(result["path"], CATEGORIES[1]["path"])

    def test_shoes_use_product_type_signal(self):
        result = self.classify("男士透气防滑劳保皮鞋工作鞋")
        self.assertEqual(result["path"], CATEGORIES[2]["path"])

    def test_ev_charger_is_vehicle_accessory(self):
        result = self.classify("Портативное зарядное устройство для электромобиля")
        self.assertEqual(result["path"], CATEGORIES[4]["path"])

    def test_source_category_cannot_override_ev_fact(self):
        result = self.classify(
            "Портативное зарядное устройство для электромобиля",
            category_hint="Зарядные устройства",
        )
        self.assertEqual(result["path"], CATEGORIES[4]["path"])

    def test_mobile_data_cable_is_not_vehicle_related(self):
        result = self.classify("Кабель USB Type-C для зарядки телефона")
        self.assertEqual(result["path"], CATEGORIES[5]["path"])

    def test_semantic_fallback_classifies_a_meaningful_weak_title(self):
        result = self.classify("Рюкзак городской водонепроницаемый")
        self.assertEqual(result["status"], "classified")
        self.assertEqual(result["reason"], "high_precision_product_signal")

    def test_cookware_uses_preparation_leaf(self):
        result = self.classify("Набор кастрюль для кухни")
        self.assertEqual(result["path"], "Все для дома / Посуда и кухонная утварь / Приготовление пищи")

    def test_thermal_label_printer_is_printer_not_laptop(self):
        result = self.classify("Термопринтер для печати этикеток Bluetooth 80 мм")
        self.assertEqual(result["path"], CATEGORIES[1]["path"])

    def test_obd_cable_is_not_phone_data_cable(self):
        result = self.classify(
            "Кабель OBD2 USB для диагностики автомобиля",
            description="Работает с приложением на смартфоне",
            categories=CATEGORIES + [{"rubric_id": 155, "path": "Транспорт / Автосервис и ремонт"}],
        )
        self.assertEqual(result["path"], "Транспорт / Автосервис и ремонт")

    def test_launch_scanner_is_vehicle_diagnostics(self):
        result = self.classify(
            "LAUNCH X431 PRO автосканер",
            categories=CATEGORIES + [{"rubric_id": 155, "path": "Транспорт / Автосервис и ремонт"}],
        )
        self.assertEqual(result["path"], "Транспорт / Автосервис и ремонт")

    def test_tesla_charging_cable_is_vehicle_accessory(self):
        result = self.classify("Зарядный кабель Type 2 для Tesla 16A")
        self.assertEqual(result["path"], CATEGORIES[4]["path"])

    def test_phone_charger_description_with_auto_word_stays_phone_related(self):
        result = self.classify("Кабель USB Type-C", description="Автоматическое отключение при полной зарядке")
        self.assertEqual(result["path"], CATEGORIES[5]["path"])

    def test_women_shoe_plural_genitive_form(self):
        result = self.classify("Новая модель женских туфель на толстом каблуке")
        self.assertEqual(result["path"], CATEGORIES[3]["path"])

    def test_title_signal_beats_noisy_description(self):
        result = self.classify("Мужские кроссовки", description="Сканер штрихкодов на складе, OBD, принтер этикеток")
        self.assertEqual(result["path"], CATEGORIES[2]["path"])

    def test_generic_text_stays_for_manual_review(self):
        result = self.classify("Комплект новый товар")
        self.assertIn(result["status"], {"unclassified", "ambiguous"})


if __name__ == "__main__":
    unittest.main()
