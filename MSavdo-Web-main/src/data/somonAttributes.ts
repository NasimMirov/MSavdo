// Generated from https://somon.tj/business-xml-guide/?rubric_id=<id>. Run npm run sync:somon-attributes to refresh.
export interface SomonFeatureOption { key: string; value: string; }
export interface SomonFeature { slug: string; name: string; required: boolean; options: SomonFeatureOption[]; }
export const SOMON_ATTRIBUTES: Record<string, { path: string; features: SomonFeature[] }> = {
 "137": {
  "path": "Животные и растения / Комнатные растения",
  "features": []
 },
 "139": {
  "path": "Животные и растения / Товары для животных",
  "features": []
 },
 "143": {
  "path": "Телефоны и связь / Ремонт и сервис телефонов",
  "features": []
 },
 "155": {
  "path": "Транспорт / Автосервис и ремонт",
  "features": [
   {
    "slug": "autoservice",
    "name": "Услуги",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Кузовной ремонт, покраска, ремонт бамперов"
     },
     {
      "key": "2",
      "value": "Полировка кузова, антикоррозия, предпродажная подготовка"
     },
     {
      "key": "3",
      "value": "Шиномонтаж, сход-развал"
     },
     {
      "key": "4",
      "value": "Техобслуживание, замена жидкостей"
     },
     {
      "key": "5",
      "value": "Автоэлектрика, диагностика и ремонт двигателя, КПП"
     },
     {
      "key": "6",
      "value": "Слесарные работы"
     },
     {
      "key": "7",
      "value": "Замена стёкол, тонировка, двойная тонировка"
     },
     {
      "key": "8",
      "value": "Установка автозвука, сигнализаций, света, доп. оборудования"
     },
     {
      "key": "9",
      "value": "Шумоизоляция, обшивка и декор салона"
     },
     {
      "key": "10",
      "value": "Автомойка"
     }
    ]
   }
  ]
 },
 "156": {
  "path": "Электроника и бытовая техника / Фото и видеокамеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip-tovara",
    "name": "Тип товара",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Пленочные фотоаппараты"
     },
     {
      "key": "2",
      "value": "Цифровые фотоаппараты"
     },
     {
      "key": "3",
      "value": "Видеокамеры"
     },
     {
      "key": "4",
      "value": "Объективы"
     },
     {
      "key": "5",
      "value": "Штативы / моноподы"
     },
     {
      "key": "6",
      "value": "Фотовспышки"
     },
     {
      "key": "7",
      "value": "Аксессуары для фото / видеокамер"
     },
     {
      "key": "8",
      "value": "Телескопы / бинокли"
     }
    ]
   },
   {
    "slug": "vendor",
    "name": "Марка фотоаппарата",
    "required": true,
    "options": [
     {
      "key": "4",
      "value": "BenQ"
     },
     {
      "key": "5",
      "value": "Canon"
     },
     {
      "key": "6",
      "value": "Casio"
     },
     {
      "key": "7",
      "value": "Fujifilm"
     },
     {
      "key": "8",
      "value": "GoPro"
     },
     {
      "key": "9",
      "value": "JVC"
     },
     {
      "key": "10",
      "value": "Kodak"
     },
     {
      "key": "11",
      "value": "Leica"
     },
     {
      "key": "12",
      "value": "Nikon"
     },
     {
      "key": "13",
      "value": "Olympus"
     },
     {
      "key": "14",
      "value": "Panasonic"
     },
     {
      "key": "15",
      "value": "Pentax"
     },
     {
      "key": "16",
      "value": "Philips"
     },
     {
      "key": "17",
      "value": "Polaroid"
     },
     {
      "key": "18",
      "value": "Praktica"
     },
     {
      "key": "19",
      "value": "Rollei"
     },
     {
      "key": "20",
      "value": "Samsung"
     },
     {
      "key": "21",
      "value": "Sigma"
     },
     {
      "key": "22",
      "value": "Sony"
     },
     {
      "key": "23",
      "value": "Toshiba"
     },
     {
      "key": "24",
      "value": "Vivikai"
     },
     {
      "key": "25",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "158": {
  "path": "Электроника и бытовая техника / Аудио и стерео / MP3-плееры",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "ACME"
     },
     {
      "key": "2",
      "value": "Akai"
     },
     {
      "key": "3",
      "value": "Apacer"
     },
     {
      "key": "49",
      "value": "Apple"
     },
     {
      "key": "4",
      "value": "Archos"
     },
     {
      "key": "5",
      "value": "Assistant"
     },
     {
      "key": "6",
      "value": "BBK"
     },
     {
      "key": "7",
      "value": "Canyon"
     },
     {
      "key": "8",
      "value": "Cowon"
     },
     {
      "key": "9",
      "value": "Creative"
     },
     {
      "key": "10",
      "value": "Daewoo"
     },
     {
      "key": "11",
      "value": "Dainet"
     },
     {
      "key": "12",
      "value": "DaZed"
     },
     {
      "key": "13",
      "value": "DITECH"
     },
     {
      "key": "14",
      "value": "Ergo"
     },
     {
      "key": "15",
      "value": "Erisson"
     },
     {
      "key": "16",
      "value": "Espada"
     },
     {
      "key": "17",
      "value": "Explay"
     },
     {
      "key": "18",
      "value": "FunTwist"
     },
     {
      "key": "19",
      "value": "Genius"
     },
     {
      "key": "20",
      "value": "GETHAP"
     },
     {
      "key": "21",
      "value": "GRAND"
     },
     {
      "key": "22",
      "value": "Intenso"
     },
     {
      "key": "23",
      "value": "Apple"
     },
     {
      "key": "24",
      "value": "iRiver"
     },
     {
      "key": "25",
      "value": "IVORY"
     },
     {
      "key": "26",
      "value": "Le-Mon"
     },
     {
      "key": "27",
      "value": "MobiBlu"
     },
     {
      "key": "28",
      "value": "Packard Bell"
     },
     {
      "key": "29",
      "value": "Philips"
     },
     {
      "key": "30",
      "value": "Qumo"
     },
     {
      "key": "31",
      "value": "Ritmix"
     },
     {
      "key": "32",
      "value": "RoverMedia"
     },
     {
      "key": "33",
      "value": "R-TOUCH"
     },
     {
      "key": "34",
      "value": "Samsung"
     },
     {
      "key": "35",
      "value": "Sandisk"
     },
     {
      "key": "39",
      "value": "Sweex"
     },
     {
      "key": "36",
      "value": "Seekwood"
     },
     {
      "key": "37",
      "value": "Sony"
     },
     {
      "key": "38",
      "value": "Soundbreeze"
     },
     {
      "key": "40",
      "value": "TakeMS"
     },
     {
      "key": "41",
      "value": "TEAC"
     },
     {
      "key": "42",
      "value": "TeXet"
     },
     {
      "key": "43",
      "value": "Transcend"
     },
     {
      "key": "44",
      "value": "Treelogic"
     },
     {
      "key": "45",
      "value": "WOKSTER"
     },
     {
      "key": "46",
      "value": "Zen"
     },
     {
      "key": "47",
      "value": "Zoom"
     },
     {
      "key": "48",
      "value": "Другая марка"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "159": {
  "path": "Электроника и бытовая техника / TV, DVD и видео / Телевизоры",
  "features": [
   {
    "slug": "diagonal-ekrana",
    "name": "Диагональ экрана",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "от 15\" до 19.9\""
     },
     {
      "key": "20",
      "value": "от 20\" до 24.9\""
     },
     {
      "key": "30",
      "value": "от 25\" до 29.9\""
     },
     {
      "key": "40",
      "value": "от 30\" до 34.9\""
     },
     {
      "key": "50",
      "value": "от 35\" до 39.9\""
     },
     {
      "key": "60",
      "value": "от 40\" до 44.9\""
     },
     {
      "key": "70",
      "value": "от 45\" до 49.9\""
     },
     {
      "key": "80",
      "value": "от 50\" до 54.9\""
     },
     {
      "key": "90",
      "value": "от 55\" до 59.9\""
     },
     {
      "key": "100",
      "value": "60\" и более"
     }
    ]
   },
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Acer"
     },
     {
      "key": "2",
      "value": "Akai"
     },
     {
      "key": "3",
      "value": "Akira"
     },
     {
      "key": "4",
      "value": "Aquavision"
     },
     {
      "key": "5",
      "value": "BBK"
     },
     {
      "key": "6",
      "value": "BEKO"
     },
     {
      "key": "7",
      "value": "BRAVIS"
     },
     {
      "key": "8",
      "value": "Bang & Olufsen"
     },
     {
      "key": "9",
      "value": "BenQ"
     },
     {
      "key": "10",
      "value": "Cameron"
     },
     {
      "key": "11",
      "value": "Conrac"
     },
     {
      "key": "12",
      "value": "Daewoo"
     },
     {
      "key": "13",
      "value": "Dex"
     },
     {
      "key": "14",
      "value": "Digital"
     },
     {
      "key": "15",
      "value": "Elenberg"
     },
     {
      "key": "16",
      "value": "Erisson"
     },
     {
      "key": "17",
      "value": "Fujitsu"
     },
     {
      "key": "18",
      "value": "General"
     },
     {
      "key": "19",
      "value": "Grundig"
     },
     {
      "key": "20",
      "value": "Hanns.G"
     },
     {
      "key": "21",
      "value": "Hantarex"
     },
     {
      "key": "22",
      "value": "Hitachi"
     },
     {
      "key": "23",
      "value": "Hyundai"
     },
     {
      "key": "24",
      "value": "Izumi"
     },
     {
      "key": "25",
      "value": "JVC"
     },
     {
      "key": "26",
      "value": "LG"
     },
     {
      "key": "27",
      "value": "Liberton"
     },
     {
      "key": "28",
      "value": "Loewe"
     },
     {
      "key": "29",
      "value": "Metz"
     },
     {
      "key": "30",
      "value": "Mitsubishi Electric"
     },
     {
      "key": "31",
      "value": "Mystery"
     },
     {
      "key": "32",
      "value": "NEC"
     },
     {
      "key": "33",
      "value": "Novex"
     },
     {
      "key": "34",
      "value": "Orion"
     },
     {
      "key": "35",
      "value": "Panasonic"
     },
     {
      "key": "36",
      "value": "Patriot"
     },
     {
      "key": "37",
      "value": "Philips"
     },
     {
      "key": "38",
      "value": "Pioneer"
     },
     {
      "key": "39",
      "value": "Polar"
     },
     {
      "key": "40",
      "value": "Prestigio"
     },
     {
      "key": "41",
      "value": "Prima"
     },
     {
      "key": "42",
      "value": "Rainford"
     },
     {
      "key": "43",
      "value": "Rolsen"
     },
     {
      "key": "44",
      "value": "Runco"
     },
     {
      "key": "45",
      "value": "SAGA"
     },
     {
      "key": "46",
      "value": "Samsung"
     },
     {
      "key": "47",
      "value": "Sansui"
     },
     {
      "key": "48",
      "value": "Sanyo"
     },
     {
      "key": "49",
      "value": "Saturn"
     },
     {
      "key": "50",
      "value": "Sharp"
     },
     {
      "key": "51",
      "value": "Shivaki"
     },
     {
      "key": "52",
      "value": "Sony"
     },
     {
      "key": "53",
      "value": "Supra"
     },
     {
      "key": "54",
      "value": "TCL"
     },
     {
      "key": "55",
      "value": "Techno"
     },
     {
      "key": "56",
      "value": "Thomson"
     },
     {
      "key": "57",
      "value": "Toshiba"
     },
     {
      "key": "58",
      "value": "Trony"
     },
     {
      "key": "59",
      "value": "VR"
     },
     {
      "key": "60",
      "value": "Vestel"
     },
     {
      "key": "61",
      "value": "WES"
     },
     {
      "key": "68",
      "value": "Xiaomi"
     },
     {
      "key": "62",
      "value": "Xoro"
     },
     {
      "key": "63",
      "value": "Витязь"
     },
     {
      "key": "64",
      "value": "Горизонт"
     },
     {
      "key": "65",
      "value": "Рубин"
     },
     {
      "key": "66",
      "value": "Электрон"
     },
     {
      "key": "67",
      "value": "Другая марка"
     }
    ]
   },
   {
    "slug": "smart-tv",
    "name": "Smart TV",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Есть Smart TV"
     },
     {
      "key": "20",
      "value": "Без Smart TV"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Жидкокристаллические"
     },
     {
      "key": "2",
      "value": "Плазменные"
     },
     {
      "key": "3",
      "value": "Прочие телевизоры"
     }
    ]
   }
  ]
 },
 "160": {
  "path": "Электроника и бытовая техника / TV, DVD и видео / HD-DVD медиаплееры",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Akai"
     },
     {
      "key": "2",
      "value": "Akira"
     },
     {
      "key": "3",
      "value": "BBK"
     },
     {
      "key": "4",
      "value": "Cambridge Audio"
     },
     {
      "key": "5",
      "value": "Daewoo"
     },
     {
      "key": "6",
      "value": "Denon"
     },
     {
      "key": "7",
      "value": "Dex"
     },
     {
      "key": "8",
      "value": "Digital"
     },
     {
      "key": "9",
      "value": "Eplutus"
     },
     {
      "key": "10",
      "value": "Ergo"
     },
     {
      "key": "11",
      "value": "Erisson"
     },
     {
      "key": "12",
      "value": "Gemix"
     },
     {
      "key": "13",
      "value": "General"
     },
     {
      "key": "14",
      "value": "Harman/Kardon"
     },
     {
      "key": "15",
      "value": "Hyundai"
     },
     {
      "key": "16",
      "value": "JVC"
     },
     {
      "key": "17",
      "value": "Kenwood"
     },
     {
      "key": "18",
      "value": "LG"
     },
     {
      "key": "19",
      "value": "Loeffen"
     },
     {
      "key": "20",
      "value": "Marantz"
     },
     {
      "key": "21",
      "value": "Meridian"
     },
     {
      "key": "22",
      "value": "Mustek"
     },
     {
      "key": "23",
      "value": "Mystery"
     },
     {
      "key": "24",
      "value": "NAD"
     },
     {
      "key": "25",
      "value": "Odeon"
     },
     {
      "key": "26",
      "value": "Panasonic"
     },
     {
      "key": "27",
      "value": "Phantom"
     },
     {
      "key": "28",
      "value": "Philips"
     },
     {
      "key": "29",
      "value": "Pioneer"
     },
     {
      "key": "30",
      "value": "Rolsen"
     },
     {
      "key": "31",
      "value": "Samsung"
     },
     {
      "key": "32",
      "value": "Sharp"
     },
     {
      "key": "33",
      "value": "Sherwood"
     },
     {
      "key": "34",
      "value": "Sony"
     },
     {
      "key": "35",
      "value": "Soupt"
     },
     {
      "key": "36",
      "value": "Subini"
     },
     {
      "key": "37",
      "value": "Supra"
     },
     {
      "key": "38",
      "value": "Sven"
     },
     {
      "key": "39",
      "value": "T+A"
     },
     {
      "key": "40",
      "value": "Toshiba"
     },
     {
      "key": "41",
      "value": "Vitek"
     },
     {
      "key": "42",
      "value": "VR"
     },
     {
      "key": "43",
      "value": "WOKSTER"
     },
     {
      "key": "44",
      "value": "Xoro"
     },
     {
      "key": "45",
      "value": "Yamaha"
     },
     {
      "key": "46",
      "value": "Витязь"
     },
     {
      "key": "47",
      "value": "Другая марка"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "161": {
  "path": "Электроника и бытовая техника / TV, DVD и видео / Домашние кинотеатры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "162": {
  "path": "Электроника и бытовая техника / Аудио и стерео / Музыкальные центры",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Bang & Olufsen"
     },
     {
      "key": "2",
      "value": "Daewoo"
     },
     {
      "key": "3",
      "value": "Denon"
     },
     {
      "key": "4",
      "value": "Grundig"
     },
     {
      "key": "5",
      "value": "Hyundai"
     },
     {
      "key": "6",
      "value": "Panasonic"
     },
     {
      "key": "7",
      "value": "Philips"
     },
     {
      "key": "8",
      "value": "JVC"
     },
     {
      "key": "9",
      "value": "Kenwood"
     },
     {
      "key": "10",
      "value": "LG"
     },
     {
      "key": "11",
      "value": "Mystery"
     },
     {
      "key": "12",
      "value": "Nakamichi"
     },
     {
      "key": "13",
      "value": "Onkyo"
     },
     {
      "key": "14",
      "value": "Panasonic"
     },
     {
      "key": "15",
      "value": "Philips"
     },
     {
      "key": "16",
      "value": "Samsung"
     },
     {
      "key": "17",
      "value": "Sanyo"
     },
     {
      "key": "18",
      "value": "Sharp"
     },
     {
      "key": "19",
      "value": "Sony"
     },
     {
      "key": "20",
      "value": "Supra"
     },
     {
      "key": "21",
      "value": "TEAC"
     },
     {
      "key": "22",
      "value": "Yamaha"
     },
     {
      "key": "23",
      "value": "Другая марка"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "163": {
  "path": "Компьютеры и оргтехника / Игровые приставки",
  "features": [
   {
    "slug": "model",
    "name": "Модель",
    "required": true,
    "options": []
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": false,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-pristavki",
    "name": "Тип приставки",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Nintendo DS"
     },
     {
      "key": "2",
      "value": "Nintendo Wii"
     },
     {
      "key": "3",
      "value": "Sony PlayStation"
     },
     {
      "key": "4",
      "value": "Sony PSP"
     },
     {
      "key": "5",
      "value": "XBOX"
     },
     {
      "key": "7",
      "value": "Аксессуары"
     },
     {
      "key": "6",
      "value": "Другая"
     }
    ]
   }
  ]
 },
 "165": {
  "path": "Электроника и бытовая техника / Аксессуары и комплектующие",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "167": {
  "path": "Электроника и бытовая техника / Другая техника",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "171": {
  "path": "Все для дома / Канцтовары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "176": {
  "path": "Хобби, музыка и спорт / Книги и журналы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "177": {
  "path": "Компьютеры и оргтехника / Программы и игры",
  "features": [
   {
    "slug": "nositel",
    "name": "Носитель",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Цифровая версия"
     },
     {
      "key": "20",
      "value": "Компакт-диск"
     },
     {
      "key": "25",
      "value": "Картридж"
     },
     {
      "key": "30",
      "value": "Другое"
     }
    ]
   },
   {
    "slug": "platforma",
    "name": "Платформа",
    "required": true,
    "options": [
     {
      "key": "7",
      "value": "IOS, Android, Windows Mobile"
     },
     {
      "key": "6",
      "value": "PC"
     },
     {
      "key": "3",
      "value": "Sony PlayStation"
     },
     {
      "key": "5",
      "value": "XBOX"
     },
     {
      "key": "4",
      "value": "Sony PSP"
     },
     {
      "key": "1",
      "value": "Nintendo DS"
     },
     {
      "key": "2",
      "value": "Nintendo Wii"
     },
     {
      "key": "10",
      "value": "Nintendo Switch"
     },
     {
      "key": "8",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": false,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "182": {
  "path": "Все для дома / Другие товары для дома",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "196": {
  "path": "Компьютеры и оргтехника / Мониторы и проекторы",
  "features": [
   {
    "slug": "diagonal",
    "name": "Диагональ экрана",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "До 17″"
     },
     {
      "key": "2",
      "value": "19″ — 20″"
     },
     {
      "key": "3",
      "value": "21″ — 23″"
     },
     {
      "key": "4",
      "value": "От 23″"
     }
    ]
   },
   {
    "slug": "marka-monitora",
    "name": "Марка монитора",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "AOC"
     },
     {
      "key": "2",
      "value": "ASUS"
     },
     {
      "key": "3",
      "value": "Acer"
     },
     {
      "key": "4",
      "value": "Apple"
     },
     {
      "key": "5",
      "value": "BenQ"
     },
     {
      "key": "6",
      "value": "DELL"
     },
     {
      "key": "7",
      "value": "Eizo"
     },
     {
      "key": "8",
      "value": "Envision"
     },
     {
      "key": "28",
      "value": "Epson"
     },
     {
      "key": "9",
      "value": "Fujitsu-Siemens"
     },
     {
      "key": "10",
      "value": "HP"
     },
     {
      "key": "11",
      "value": "Hanns.G"
     },
     {
      "key": "12",
      "value": "Hyundai"
     },
     {
      "key": "13",
      "value": "Iiyama"
     },
     {
      "key": "14",
      "value": "LG"
     },
     {
      "key": "15",
      "value": "Lenovo"
     },
     {
      "key": "16",
      "value": "MAG"
     },
     {
      "key": "17",
      "value": "NEC"
     },
     {
      "key": "18",
      "value": "Neovo"
     },
     {
      "key": "19",
      "value": "Philips"
     },
     {
      "key": "20",
      "value": "Prestigio"
     },
     {
      "key": "21",
      "value": "Proview"
     },
     {
      "key": "22",
      "value": "Samsung"
     },
     {
      "key": "23",
      "value": "Sony"
     },
     {
      "key": "24",
      "value": "Topview"
     },
     {
      "key": "25",
      "value": "Toshiba"
     },
     {
      "key": "26",
      "value": "Viewsonic"
     },
     {
      "key": "27",
      "value": "Другая марка"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "197": {
  "path": "Компьютеры и оргтехника / Принтеры и сканеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "203": {
  "path": "Компьютеры и оргтехника / Модемы и сетевое оборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Роутер"
     },
     {
      "key": "2",
      "value": "Модем 3G"
     },
     {
      "key": "3",
      "value": "Модем 4G"
     },
     {
      "key": "4",
      "value": "Адаптер"
     },
     {
      "key": "5",
      "value": "Коммутатор"
     }
    ]
   }
  ]
 },
 "214": {
  "path": "Компьютеры и оргтехника / Ремонт",
  "features": []
 },
 "215": {
  "path": "Компьютеры и оргтехника / Другая техника",
  "features": [
   {
    "slug": "sostoyanie-teh",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "226": {
  "path": "Компьютеры и оргтехника / Персональные компьютеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "227": {
  "path": "Компьютеры и оргтехника / Ноутбуки",
  "features": [
   {
    "slug": "diagonal-ekrana",
    "name": "Диагональ экрана",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "До 13″"
     },
     {
      "key": "2",
      "value": "13″ — 14″"
     },
     {
      "key": "3",
      "value": "15″ — 15,6″"
     },
     {
      "key": "4",
      "value": "16″ — 17″"
     },
     {
      "key": "5",
      "value": "От 18″"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "vendor",
    "name": "Марка ноутбука",
    "required": true,
    "options": [
     {
      "key": "2",
      "value": "ASUS"
     },
     {
      "key": "3",
      "value": "3Q"
     },
     {
      "key": "4",
      "value": "Acer"
     },
     {
      "key": "5",
      "value": "Apple"
     },
     {
      "key": "6",
      "value": "Compaq"
     },
     {
      "key": "7",
      "value": "DELL"
     },
     {
      "key": "24",
      "value": "DNS"
     },
     {
      "key": "8",
      "value": "eMachines"
     },
     {
      "key": "9",
      "value": "Expert line"
     },
     {
      "key": "10",
      "value": "Fujitsu"
     },
     {
      "key": "11",
      "value": "GIGABYTE"
     },
     {
      "key": "12",
      "value": "HP"
     },
     {
      "key": "13",
      "value": "iRu"
     },
     {
      "key": "14",
      "value": "Lenovo"
     },
     {
      "key": "15",
      "value": "LG"
     },
     {
      "key": "16",
      "value": "MSI"
     },
     {
      "key": "17",
      "value": "Packard Bell"
     },
     {
      "key": "18",
      "value": "Panasonic"
     },
     {
      "key": "23",
      "value": "Prestigio"
     },
     {
      "key": "19",
      "value": "Samsung"
     },
     {
      "key": "20",
      "value": "Sony"
     },
     {
      "key": "21",
      "value": "Toshiba"
     },
     {
      "key": "22",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "228": {
  "path": "Компьютеры и оргтехника / Планшеты и букридеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "vendor",
    "name": "Производитель",
    "required": true,
    "options": [
     {
      "key": "5",
      "value": "3Q"
     },
     {
      "key": "4",
      "value": "ASUS"
     },
     {
      "key": "6",
      "value": "Acer"
     },
     {
      "key": "7",
      "value": "Ainol"
     },
     {
      "key": "8",
      "value": "Amazon"
     },
     {
      "key": "9",
      "value": "Apache"
     },
     {
      "key": "10",
      "value": "Apple"
     },
     {
      "key": "11",
      "value": "Archos"
     },
     {
      "key": "12",
      "value": "Bliss"
     },
     {
      "key": "13",
      "value": "Bmorn"
     },
     {
      "key": "14",
      "value": "Cube"
     },
     {
      "key": "15",
      "value": "DELL"
     },
     {
      "key": "16",
      "value": "Digma"
     },
     {
      "key": "17",
      "value": "Explay"
     },
     {
      "key": "18",
      "value": "Fujitsu"
     },
     {
      "key": "19",
      "value": "Globex"
     },
     {
      "key": "20",
      "value": "GOCLEVER"
     },
     {
      "key": "21",
      "value": "HP"
     },
     {
      "key": "22",
      "value": "HTC"
     },
     {
      "key": "23",
      "value": "Huawei"
     },
     {
      "key": "24",
      "value": "Hyundai"
     },
     {
      "key": "25",
      "value": "IconBit"
     },
     {
      "key": "26",
      "value": "Impression"
     },
     {
      "key": "27",
      "value": "iRu"
     },
     {
      "key": "28",
      "value": "Lenovo"
     },
     {
      "key": "29",
      "value": "Mediox"
     },
     {
      "key": "30",
      "value": "Microsoft"
     },
     {
      "key": "31",
      "value": "Modecom"
     },
     {
      "key": "32",
      "value": "Motorola"
     },
     {
      "key": "33",
      "value": "MSI"
     },
     {
      "key": "34",
      "value": "Onda"
     },
     {
      "key": "35",
      "value": "Oysters"
     },
     {
      "key": "36",
      "value": "Perfeo"
     },
     {
      "key": "37",
      "value": "PiPO"
     },
     {
      "key": "38",
      "value": "Point of View"
     },
     {
      "key": "39",
      "value": "Prestigio"
     },
     {
      "key": "40",
      "value": "Qumo"
     },
     {
      "key": "41",
      "value": "Ritmix"
     },
     {
      "key": "42",
      "value": "RoverPad"
     },
     {
      "key": "43",
      "value": "Samsung"
     },
     {
      "key": "44",
      "value": "Sony"
     },
     {
      "key": "45",
      "value": "TeXet"
     },
     {
      "key": "46",
      "value": "Toshiba"
     },
     {
      "key": "47",
      "value": "Viewsonic"
     },
     {
      "key": "48",
      "value": "Wexler"
     },
     {
      "key": "60",
      "value": "Xiaomi"
     },
     {
      "key": "49",
      "value": "Yarvik"
     },
     {
      "key": "50",
      "value": "Zenithink"
     },
     {
      "key": "51",
      "value": "ZTE"
     },
     {
      "key": "52",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "261": {
  "path": "Все для дома / Хозяйственный инвентарь и бытовая химия",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-predmeta",
    "name": "Тип предмета",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Гладильные доски"
     },
     {
      "key": "20",
      "value": "Вешалки, сушилки для белья"
     },
     {
      "key": "30",
      "value": "Бытовая химия"
     },
     {
      "key": "40",
      "value": "Газовые баллоны"
     },
     {
      "key": "50",
      "value": "Фляги, канистры, ёмкости"
     },
     {
      "key": "60",
      "value": "Тазы, вёдра, швабры"
     },
     {
      "key": "70",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "263": {
  "path": "Все для дома / Сад и огород",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Аксессуары для полива"
     },
     {
      "key": "20",
      "value": "Вазы, горшки"
     },
     {
      "key": "30",
      "value": "Дрова"
     },
     {
      "key": "40",
      "value": "Мангалы, тандыры"
     },
     {
      "key": "50",
      "value": "Садовые зонты"
     },
     {
      "key": "60",
      "value": "Садовая техника, инструменты"
     },
     {
      "key": "70",
      "value": "Удобрение и грунты"
     },
     {
      "key": "80",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "266": {
  "path": "Электроника и бытовая техника / Климатическая техника / Кондиционеры и комплектующие",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Artel"
     },
     {
      "key": "20",
      "value": "AUX"
     },
     {
      "key": "30",
      "value": "Beko"
     },
     {
      "key": "40",
      "value": "Daewoo"
     },
     {
      "key": "50",
      "value": "Electrolux"
     },
     {
      "key": "60",
      "value": "Gree"
     },
     {
      "key": "70",
      "value": "Gorenje"
     },
     {
      "key": "80",
      "value": "Haier"
     },
     {
      "key": "90",
      "value": "Hisense"
     },
     {
      "key": "100",
      "value": "LG"
     },
     {
      "key": "110",
      "value": "LGA"
     },
     {
      "key": "120",
      "value": "Midea"
     },
     {
      "key": "130",
      "value": "Panasonic"
     },
     {
      "key": "140",
      "value": "Samsung"
     },
     {
      "key": "150",
      "value": "Sharp"
     },
     {
      "key": "160",
      "value": "Shivaki"
     },
     {
      "key": "170",
      "value": "TCL"
     },
     {
      "key": "180",
      "value": "Xiaomi"
     },
     {
      "key": "190",
      "value": "БК"
     },
     {
      "key": "200",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "moschnost",
    "name": "Мощность",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "7 куб"
     },
     {
      "key": "20",
      "value": "9 куб"
     },
     {
      "key": "30",
      "value": "12 куб"
     },
     {
      "key": "40",
      "value": "18 куб"
     },
     {
      "key": "50",
      "value": "24 куб"
     },
     {
      "key": "60",
      "value": "30 куб"
     },
     {
      "key": "70",
      "value": "36 куб"
     },
     {
      "key": "80",
      "value": "42 куб"
     },
     {
      "key": "90",
      "value": "48 куб"
     },
     {
      "key": "100",
      "value": "54 куб"
     },
     {
      "key": "110",
      "value": "56 куб"
     },
     {
      "key": "120",
      "value": "60 куб"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip-konditsionera",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Мобильный, напольный кондиционер"
     },
     {
      "key": "20",
      "value": "Настенный кондиционер"
     },
     {
      "key": "30",
      "value": "Потолочный кондиционер"
     }
    ]
   }
  ]
 },
 "268": {
  "path": "Телефоны и связь / Другая техника связи",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "271": {
  "path": "Хобби, музыка и спорт / Антиквариат и коллекции",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-tovara",
    "name": "Тип товара",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Антикварная мебель"
     },
     {
      "key": "2",
      "value": "Букинистика"
     },
     {
      "key": "3",
      "value": "Живопись"
     },
     {
      "key": "4",
      "value": "Предметы искусства"
     },
     {
      "key": "5",
      "value": "Коллекционирование"
     },
     {
      "key": "6",
      "value": "Поделки / рукоделие"
     }
    ]
   }
  ]
 },
 "274": {
  "path": "Одежда и личные вещи / Для свадьбы",
  "features": [
   {
    "slug": "razmer-odejdi",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Свадебные платья"
     },
     {
      "key": "20",
      "value": "Национальные платья"
     },
     {
      "key": "30",
      "value": "Аксессуары, головные уборы"
     },
     {
      "key": "40",
      "value": "Корзины, сундуки"
     },
     {
      "key": "50",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "275": {
  "path": "Одежда и личные вещи / Другие товары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "277": {
  "path": "Все для бизнеса / Сырьё и материалы для бизнеса",
  "features": []
 },
 "282": {
  "path": "Детский мир / Игрушки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Мягкие игрушки, куклы"
     },
     {
      "key": "20",
      "value": "Машинки, вертолеты, роботы"
     },
     {
      "key": "30",
      "value": "Развивающие игры и игрушки, конструкторы"
     },
     {
      "key": "40",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "283": {
  "path": "Детский мир / Товары для школьников",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Учебники, книги"
     },
     {
      "key": "20",
      "value": "Канцтовары"
     },
     {
      "key": "30",
      "value": "Сумки, рюкзаки"
     }
    ]
   }
  ]
 },
 "284": {
  "path": "Детский мир / Другие детские товары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "286": {
  "path": "Детский мир / Товары для мам",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "288": {
  "path": "Телефоны и связь / Стационарные телефоны",
  "features": [
   {
    "slug": "podkategorii",
    "name": "Тип телефона",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Проводные телефоны"
     },
     {
      "key": "2",
      "value": "Радиотелефоны"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "289": {
  "path": "Компьютеры и оргтехника / Серверы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "294": {
  "path": "Хобби, музыка и спорт / Велосипеды и принадлежности",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2383": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Струнные инструменты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2385": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Пианино, фортепиано и рояли",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2386": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Синтезаторы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2387": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Ударные инструменты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2388": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Духовые инструменты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2389": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Музыкальное оборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2390": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Баяны, гармони, аккордеоны",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2391": {
  "path": "Животные и растения / Сельхоз животные",
  "features": []
 },
 "2398": {
  "path": "Строительство, сырье и ремонт / Электроинструмент",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Дрели, перфораторы"
     },
     {
      "key": "20",
      "value": "Компрессоры"
     },
     {
      "key": "30",
      "value": "Лазерные дальномеры"
     },
     {
      "key": "40",
      "value": "Металлоискатели"
     },
     {
      "key": "50",
      "value": "Наборы инструментов"
     },
     {
      "key": "60",
      "value": "Сварочные аппараты"
     },
     {
      "key": "70",
      "value": "Угловые шлифмашины (болгарки)"
     },
     {
      "key": "80",
      "value": "Шлифовальные машины"
     },
     {
      "key": "90",
      "value": "Шуруповерты, гайковерты"
     },
     {
      "key": "100",
      "value": "Электролобзики"
     },
     {
      "key": "110",
      "value": "Электропилы"
     },
     {
      "key": "120",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2399": {
  "path": "Хобби, музыка и спорт / CD, DVD, пластинки и кассеты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2400": {
  "path": "Одежда и личные вещи / Аксессуары, шарфы, головные уборы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Барсетки, клатчи, сумочки"
     },
     {
      "key": "20",
      "value": "Головные уборы"
     },
     {
      "key": "30",
      "value": "Кошельки"
     },
     {
      "key": "40",
      "value": "Очки"
     },
     {
      "key": "50",
      "value": "Чемоданы, дорожные сумки"
     },
     {
      "key": "60",
      "value": "Шарфы, платки"
     },
     {
      "key": "100",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2404": {
  "path": "Одежда и личные вещи / Женская одежда / Для беременных и кормящих",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2405": {
  "path": "Электроника и бытовая техника / Для личного ухода",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tipe",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Бритвы, эпиляторы, машинки для стрижки"
     },
     {
      "key": "2",
      "value": "Фены, укладка волос"
     },
     {
      "key": "3",
      "value": "Весы"
     },
     {
      "key": "4",
      "value": "Прочая техника для индивидуального ухода"
     }
    ]
   }
  ]
 },
 "2406": {
  "path": "Все для бизнеса / Оборудование / Для магазина",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2407": {
  "path": "Все для бизнеса / Оборудование / Строительное оборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2408": {
  "path": "Все для бизнеса / Оборудование / Электрооборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2409": {
  "path": "Все для бизнеса / Оборудование / Промышленное оборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2410": {
  "path": "Все для бизнеса / Оборудование / Для кафе и ресторана",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2411": {
  "path": "Все для бизнеса / Оборудование / Для салона красоты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2412": {
  "path": "Все для бизнеса / Оборудование / Оборудование для пищевой промышленности",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2413": {
  "path": "Все для бизнеса / Оборудование / Другое оборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2414": {
  "path": "Все для бизнеса / Оборудование / Медицинское оборудование",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2425": {
  "path": "Транспорт / Прицепы и контейнеры",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Прицепы, контейнеры"
     },
     {
      "key": "20",
      "value": "Комплектующие, аксессуары"
     }
    ]
   }
  ]
 },
 "2426": {
  "path": "Электроника и бытовая техника / TV, DVD и видео / Антенны и комплектующие",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2427": {
  "path": "Электроника и бытовая техника / Аудио и стерео / Колонки и сабвуферы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2428": {
  "path": "Электроника и бытовая техника / Принадлежности и аппараты для здоровья",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2431": {
  "path": "Электроника и бытовая техника / TV, DVD и видео / Комплектующие",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2433": {
  "path": "Электроника и бытовая техника / Аудио и стерео / Усилители",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2774": {
  "path": "Транспорт / Коммерческий транспорт / Автобусы",
  "features": [
   {
    "slug": "god-vyipuska",
    "name": "Год выпуска",
    "required": true,
    "options": [
     {
      "key": "2026",
      "value": "2026"
     },
     {
      "key": "2025",
      "value": "2025"
     },
     {
      "key": "2024",
      "value": "2024"
     },
     {
      "key": "2023",
      "value": "2023"
     },
     {
      "key": "2022",
      "value": "2022"
     },
     {
      "key": "2021",
      "value": "2021"
     },
     {
      "key": "2020",
      "value": "2020"
     },
     {
      "key": "2019",
      "value": "2019"
     },
     {
      "key": "2018",
      "value": "2018"
     },
     {
      "key": "2017",
      "value": "2017"
     },
     {
      "key": "2016",
      "value": "2016"
     },
     {
      "key": "2015",
      "value": "2015"
     },
     {
      "key": "2014",
      "value": "2014"
     },
     {
      "key": "2013",
      "value": "2013"
     },
     {
      "key": "2012",
      "value": "2012"
     },
     {
      "key": "2011",
      "value": "2011"
     },
     {
      "key": "2010",
      "value": "2010"
     },
     {
      "key": "2009",
      "value": "2009"
     },
     {
      "key": "2008",
      "value": "2008"
     },
     {
      "key": "2007",
      "value": "2007"
     },
     {
      "key": "2006",
      "value": "2006"
     },
     {
      "key": "2005",
      "value": "2005"
     },
     {
      "key": "2004",
      "value": "2004"
     },
     {
      "key": "2003",
      "value": "2003"
     },
     {
      "key": "2002",
      "value": "2002"
     },
     {
      "key": "2001",
      "value": "2001"
     },
     {
      "key": "2000",
      "value": "2000"
     },
     {
      "key": "1999",
      "value": "1999"
     },
     {
      "key": "1998",
      "value": "1998"
     },
     {
      "key": "1997",
      "value": "1997"
     },
     {
      "key": "1996",
      "value": "1996"
     },
     {
      "key": "1995",
      "value": "1995"
     },
     {
      "key": "1994",
      "value": "1994"
     },
     {
      "key": "1993",
      "value": "1993"
     },
     {
      "key": "1992",
      "value": "1992"
     },
     {
      "key": "1991",
      "value": "1991"
     },
     {
      "key": "1990",
      "value": "1990"
     },
     {
      "key": "1989",
      "value": "1989"
     },
     {
      "key": "1988",
      "value": "1988"
     },
     {
      "key": "1987",
      "value": "1987"
     },
     {
      "key": "1986",
      "value": "1986"
     },
     {
      "key": "1985",
      "value": "1985"
     },
     {
      "key": "1984",
      "value": "1984"
     },
     {
      "key": "1983",
      "value": "1983"
     },
     {
      "key": "1982",
      "value": "1982"
     },
     {
      "key": "1981",
      "value": "1981"
     },
     {
      "key": "1980",
      "value": "1980"
     },
     {
      "key": "1979",
      "value": "1979"
     },
     {
      "key": "1978",
      "value": "1978"
     },
     {
      "key": "1977",
      "value": "1977"
     },
     {
      "key": "1976",
      "value": "1976"
     },
     {
      "key": "1975",
      "value": "1975"
     },
     {
      "key": "1974",
      "value": "1974"
     },
     {
      "key": "1973",
      "value": "1973"
     },
     {
      "key": "1972",
      "value": "1972"
     },
     {
      "key": "1971",
      "value": "1971"
     },
     {
      "key": "1970",
      "value": "1970"
     },
     {
      "key": "1969",
      "value": "1969"
     },
     {
      "key": "1968",
      "value": "1968"
     },
     {
      "key": "1967",
      "value": "1967"
     },
     {
      "key": "1966",
      "value": "1966"
     },
     {
      "key": "1965",
      "value": "1965"
     },
     {
      "key": "1964",
      "value": "1964"
     },
     {
      "key": "1963",
      "value": "1963"
     },
     {
      "key": "1962",
      "value": "1962"
     },
     {
      "key": "1961",
      "value": "1961"
     },
     {
      "key": "1960",
      "value": "1960"
     },
     {
      "key": "1959",
      "value": "1959"
     },
     {
      "key": "1958",
      "value": "1958"
     },
     {
      "key": "1957",
      "value": "1957"
     },
     {
      "key": "1956",
      "value": "1956"
     },
     {
      "key": "1955",
      "value": "1955"
     },
     {
      "key": "1954",
      "value": "1954"
     },
     {
      "key": "1953",
      "value": "1953"
     },
     {
      "key": "1952",
      "value": "1952"
     },
     {
      "key": "1951",
      "value": "1951"
     },
     {
      "key": "1950",
      "value": "1950"
     }
    ]
   },
   {
    "slug": "type",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Пассажирский"
     },
     {
      "key": "5",
      "value": "Танген"
     },
     {
      "key": "2",
      "value": "Микроавтобус"
     },
     {
      "key": "3",
      "value": "Дом на колесах"
     },
     {
      "key": "4",
      "value": "Спецмашина"
     }
    ]
   }
  ]
 },
 "2775": {
  "path": "Детский мир / Детские автокресла",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2777": {
  "path": "Детский мир / Товары для кормления",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2779": {
  "path": "Одежда и личные вещи / Часы и украшения / Мужские часы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Механические"
     },
     {
      "key": "20",
      "value": "Электрические"
     },
     {
      "key": "30",
      "value": "Другие"
     }
    ]
   }
  ]
 },
 "2781": {
  "path": "Одежда и личные вещи / Часы и украшения / Женские часы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Механические"
     },
     {
      "key": "20",
      "value": "Электрические"
     },
     {
      "key": "30",
      "value": "Другие"
     }
    ]
   }
  ]
 },
 "2785": {
  "path": "Одежда и личные вещи / Часы и украшения / Бижутерия",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2787": {
  "path": "Одежда и личные вещи / Часы и украшения / Другие аксессуары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2819": {
  "path": "Все для дома / Мебель / Мебель для ванной комнаты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2823": {
  "path": "Все для дома / Мебель / Мебель на заказ",
  "features": [
   {
    "slug": "mebel-dlya",
    "name": "Мебель для",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Кухни"
     },
     {
      "key": "2",
      "value": "Гостиной"
     },
     {
      "key": "3",
      "value": "Спальни"
     },
     {
      "key": "4",
      "value": "Прихожей"
     },
     {
      "key": "5",
      "value": "Офиса"
     },
     {
      "key": "6",
      "value": "Ванной"
     },
     {
      "key": "7",
      "value": "Детской"
     },
     {
      "key": "8",
      "value": "Сада и парка"
     },
     {
      "key": "9",
      "value": "Магазинов и ресторанов"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2827": {
  "path": "Одежда и личные вещи / Одежда на прокат",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Мужская одежда"
     },
     {
      "key": "20",
      "value": "Женская одежда"
     }
    ]
   }
  ]
 },
 "2858": {
  "path": "Телефоны и связь / Мобильные телефоны / Alcatel-Lucent",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2861": {
  "path": "Телефоны и связь / Мобильные телефоны / ASUS",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2862": {
  "path": "Телефоны и связь / Мобильные телефоны / Beeline smart",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2865": {
  "path": "Телефоны и связь / Мобильные телефоны / BlackBerry",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2868": {
  "path": "Телефоны и связь / Мобильные телефоны / Fly",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2871": {
  "path": "Телефоны и связь / Мобильные телефоны / Google",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2878": {
  "path": "Телефоны и связь / Мобильные телефоны / HTC",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2879": {
  "path": "Телефоны и связь / Мобильные телефоны / Huawei (Honor)",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2881": {
  "path": "Телефоны и связь / Мобильные телефоны / Lenovo",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "A1900"
     },
     {
      "key": "2",
      "value": "A2010"
     },
     {
      "key": "3",
      "value": "A208"
     },
     {
      "key": "4",
      "value": "A238t"
     },
     {
      "key": "5",
      "value": "A269i"
     },
     {
      "key": "6",
      "value": "A2800D"
     },
     {
      "key": "7",
      "value": "A300T"
     },
     {
      "key": "8",
      "value": "A316"
     },
     {
      "key": "9",
      "value": "A319"
     },
     {
      "key": "10",
      "value": "A320T"
     },
     {
      "key": "11",
      "value": "A328"
     },
     {
      "key": "12",
      "value": "A330E"
     },
     {
      "key": "13",
      "value": "A356"
     },
     {
      "key": "14",
      "value": "A3600D"
     },
     {
      "key": "15",
      "value": "A368t"
     },
     {
      "key": "16",
      "value": "Lenovo A369i"
     },
     {
      "key": "17",
      "value": "A376"
     },
     {
      "key": "18",
      "value": "A390"
     },
     {
      "key": "19",
      "value": "A396"
     },
     {
      "key": "20",
      "value": "A398T"
     },
     {
      "key": "21",
      "value": "A5000"
     },
     {
      "key": "22",
      "value": "A516"
     },
     {
      "key": "23",
      "value": "A526"
     },
     {
      "key": "24",
      "value": "A529"
     },
     {
      "key": "25",
      "value": "A536"
     },
     {
      "key": "26",
      "value": "A560"
     },
     {
      "key": "27",
      "value": "A590"
     },
     {
      "key": "28",
      "value": "A606"
     },
     {
      "key": "29",
      "value": "A630"
     },
     {
      "key": "30",
      "value": "A656"
     },
     {
      "key": "31",
      "value": "A660"
     },
     {
      "key": "32",
      "value": "A680"
     },
     {
      "key": "33",
      "value": "A690"
     },
     {
      "key": "34",
      "value": "A706"
     },
     {
      "key": "35",
      "value": "A760"
     },
     {
      "key": "36",
      "value": "A766"
     },
     {
      "key": "37",
      "value": "A789 Dual Sim"
     },
     {
      "key": "38",
      "value": "A798t"
     },
     {
      "key": "39",
      "value": "A8"
     },
     {
      "key": "40",
      "value": "A800"
     },
     {
      "key": "41",
      "value": "A816"
     },
     {
      "key": "42",
      "value": "A820"
     },
     {
      "key": "43",
      "value": "A830"
     },
     {
      "key": "44",
      "value": "A850"
     },
     {
      "key": "45",
      "value": "A850+"
     },
     {
      "key": "46",
      "value": "A858T"
     },
     {
      "key": "47",
      "value": "A859"
     },
     {
      "key": "48",
      "value": "A880"
     },
     {
      "key": "49",
      "value": "A889"
     },
     {
      "key": "50",
      "value": "A916"
     },
     {
      "key": "51",
      "value": "A936"
     },
     {
      "key": "52",
      "value": "IdeaPhone S890"
     },
     {
      "key": "53",
      "value": "K3"
     },
     {
      "key": "54",
      "value": "K900"
     },
     {
      "key": "55",
      "value": "P70"
     },
     {
      "key": "56",
      "value": "P770"
     },
     {
      "key": "57",
      "value": "P780"
     },
     {
      "key": "58",
      "value": "PHAB Plus"
     },
     {
      "key": "59",
      "value": "S580"
     },
     {
      "key": "60",
      "value": "S60"
     },
     {
      "key": "61",
      "value": "S650"
     },
     {
      "key": "62",
      "value": "S660"
     },
     {
      "key": "63",
      "value": "S696"
     },
     {
      "key": "64",
      "value": "S720"
     },
     {
      "key": "65",
      "value": "S720i"
     },
     {
      "key": "66",
      "value": "S750"
     },
     {
      "key": "67",
      "value": "S8"
     },
     {
      "key": "68",
      "value": "S810t"
     },
     {
      "key": "69",
      "value": "S820"
     },
     {
      "key": "70",
      "value": "S850"
     },
     {
      "key": "71",
      "value": "S856"
     },
     {
      "key": "72",
      "value": "S860"
     },
     {
      "key": "73",
      "value": "S870e"
     },
     {
      "key": "74",
      "value": "S90 Sisley"
     },
     {
      "key": "75",
      "value": "S920"
     },
     {
      "key": "76",
      "value": "S930"
     },
     {
      "key": "77",
      "value": "S939"
     },
     {
      "key": "78",
      "value": "Vibe P1"
     },
     {
      "key": "79",
      "value": "Vibe S1"
     },
     {
      "key": "80",
      "value": "Vibe Shot"
     },
     {
      "key": "81",
      "value": "Vibe X"
     },
     {
      "key": "82",
      "value": "Vibe X2"
     },
     {
      "key": "83",
      "value": "Vibe Z"
     },
     {
      "key": "84",
      "value": "Vibe Z2"
     },
     {
      "key": "85",
      "value": "Vibe Z2 Pro"
     },
     {
      "key": "86",
      "value": "ZUK Z1"
     }
    ]
   }
  ]
 },
 "2882": {
  "path": "Телефоны и связь / Мобильные телефоны / LG",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2883": {
  "path": "Телефоны и связь / Мобильные телефоны / Meizu",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2884": {
  "path": "Телефоны и связь / Мобильные телефоны / Microsoft",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2887": {
  "path": "Телефоны и связь / Мобильные телефоны / Motorola",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2889": {
  "path": "Телефоны и связь / Мобильные телефоны / Nokia",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "105"
     },
     {
      "key": "2",
      "value": "106"
     },
     {
      "key": "3",
      "value": "107 Dual SIM"
     },
     {
      "key": "4",
      "value": "108"
     },
     {
      "key": "5",
      "value": "108 Dual SIM"
     },
     {
      "key": "6",
      "value": "130"
     },
     {
      "key": "7",
      "value": "130 Dual SIM"
     },
     {
      "key": "8",
      "value": "207"
     },
     {
      "key": "9",
      "value": "208"
     },
     {
      "key": "10",
      "value": "208 Dual SIM"
     },
     {
      "key": "11",
      "value": "215"
     },
     {
      "key": "12",
      "value": "215 Dual SIM"
     },
     {
      "key": "13",
      "value": "220"
     },
     {
      "key": "14",
      "value": "220 Dual SIM"
     },
     {
      "key": "15",
      "value": "222"
     },
     {
      "key": "16",
      "value": "222 Dual SIM"
     },
     {
      "key": "17",
      "value": "225"
     },
     {
      "key": "18",
      "value": "225 Dual SIM"
     },
     {
      "key": "19",
      "value": "301"
     },
     {
      "key": "20",
      "value": "301 Dual SIM"
     },
     {
      "key": "21",
      "value": "515"
     },
     {
      "key": "22",
      "value": "515 Dual SIM"
     },
     {
      "key": "63",
      "value": "8800"
     },
     {
      "key": "23",
      "value": "Asha 210"
     },
     {
      "key": "24",
      "value": "Asha 210 Dual SIM"
     },
     {
      "key": "25",
      "value": "Asha 230"
     },
     {
      "key": "26",
      "value": "Asha 230 Dual SIM"
     },
     {
      "key": "27",
      "value": "Asha 310"
     },
     {
      "key": "28",
      "value": "Asha 500"
     },
     {
      "key": "29",
      "value": "Asha 500 Dual SIM"
     },
     {
      "key": "30",
      "value": "Asha 501"
     },
     {
      "key": "31",
      "value": "Asha 501 Dual SIM"
     },
     {
      "key": "32",
      "value": "Asha 502 Dual SIM"
     },
     {
      "key": "33",
      "value": "Asha 503"
     },
     {
      "key": "34",
      "value": "Asha 503 Dual SIM"
     },
     {
      "key": "35",
      "value": "Asha Charme 308"
     },
     {
      "key": "36",
      "value": "Asha Charme 309"
     },
     {
      "key": "37",
      "value": "Asha Charme 311"
     },
     {
      "key": "38",
      "value": "Lumia 1020"
     },
     {
      "key": "39",
      "value": "Lumia 1320"
     },
     {
      "key": "40",
      "value": "Lumia 1520"
     },
     {
      "key": "41",
      "value": "Lumia 520"
     },
     {
      "key": "42",
      "value": "Lumia 525"
     },
     {
      "key": "43",
      "value": "Lumia 530"
     },
     {
      "key": "44",
      "value": "Lumia 530 Dual SIM"
     },
     {
      "key": "45",
      "value": "Lumia 620"
     },
     {
      "key": "46",
      "value": "Lumia 625"
     },
     {
      "key": "47",
      "value": "Lumia 630"
     },
     {
      "key": "48",
      "value": "Lumia 630 Dual SIM"
     },
     {
      "key": "49",
      "value": "Lumia 635"
     },
     {
      "key": "50",
      "value": "Lumia 720"
     },
     {
      "key": "51",
      "value": "Lumia 730"
     },
     {
      "key": "52",
      "value": "Lumia 735"
     },
     {
      "key": "53",
      "value": "Lumia 820"
     },
     {
      "key": "54",
      "value": "Lumia 830"
     },
     {
      "key": "55",
      "value": "Lumia 920"
     },
     {
      "key": "56",
      "value": "Lumia 925"
     },
     {
      "key": "57",
      "value": "Lumia 930"
     },
     {
      "key": "58",
      "value": "Lumia Icon"
     },
     {
      "key": "59",
      "value": "X"
     },
     {
      "key": "60",
      "value": "X+"
     },
     {
      "key": "61",
      "value": "X2"
     },
     {
      "key": "62",
      "value": "XL"
     },
     {
      "key": "645",
      "value": "8"
     },
     {
      "key": "64",
      "value": "7.1"
     },
     {
      "key": "65",
      "value": "7 Plus"
     },
     {
      "key": "66",
      "value": "6.1"
     },
     {
      "key": "67",
      "value": "6"
     },
     {
      "key": "68",
      "value": "5.1 Plus"
     },
     {
      "key": "69",
      "value": "5.1"
     },
     {
      "key": "70",
      "value": "5"
     },
     {
      "key": "71",
      "value": "3.1 Plus"
     },
     {
      "key": "72",
      "value": "3.1"
     },
     {
      "key": "73",
      "value": "3"
     },
     {
      "key": "74",
      "value": "2.1"
     },
     {
      "key": "75",
      "value": "2"
     },
     {
      "key": "76",
      "value": "1"
     },
     {
      "key": "77",
      "value": "Другая"
     }
    ]
   }
  ]
 },
 "2894": {
  "path": "Телефоны и связь / Мобильные телефоны / Philips",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2898": {
  "path": "Телефоны и связь / Мобильные телефоны / Samsung",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Модель",
    "required": true,
    "options": [
     {
      "key": "3",
      "value": "Galaxy C5"
     },
     {
      "key": "2",
      "value": "Galaxy C7"
     },
     {
      "key": "299",
      "value": "Galaxy C8"
     },
     {
      "key": "1200",
      "value": "Galaxy C9 PRO"
     },
     {
      "key": "4",
      "value": "B105E"
     },
     {
      "key": "56",
      "value": "B310E"
     },
     {
      "key": "20",
      "value": "B350"
     },
     {
      "key": "25",
      "value": "B360"
     },
     {
      "key": "65",
      "value": "Galaxy S Duos 2"
     },
     {
      "key": "84",
      "value": "Galaxy S2 Plus"
     },
     {
      "key": "86",
      "value": "Galaxy S3"
     },
     {
      "key": "85",
      "value": "Galaxy S3 Mini"
     },
     {
      "key": "75",
      "value": "i9295 Galaxy S4 Active"
     },
     {
      "key": "76",
      "value": "i9195 Galaxy S4 Mini"
     },
     {
      "key": "77",
      "value": "i9190 Galaxy S4 Mini"
     },
     {
      "key": "80",
      "value": "i9500 Galaxy S4"
     },
     {
      "key": "74",
      "value": "Galaxy S4 zoom"
     },
     {
      "key": "55",
      "value": "Galaxy S5"
     },
     {
      "key": "45",
      "value": "Galaxy S5 mini"
     },
     {
      "key": "44",
      "value": "Galaxy S5 Mini Duos"
     },
     {
      "key": "50",
      "value": "Galaxy S5 Duos"
     },
     {
      "key": "28",
      "value": "Galaxy S6"
     },
     {
      "key": "24",
      "value": "Galaxy S6 Duos"
     },
     {
      "key": "27",
      "value": "Galaxy S6 edge"
     },
     {
      "key": "18",
      "value": "Galaxy S6 edge+"
     },
     {
      "key": "8",
      "value": "Galaxy S7"
     },
     {
      "key": "7",
      "value": "Galaxy S7 Duos"
     },
     {
      "key": "10",
      "value": "Galaxy S7 edge"
     },
     {
      "key": "9",
      "value": "Galaxy S7 edge Duos"
     },
     {
      "key": "87",
      "value": "Galaxy S8"
     },
     {
      "key": "520",
      "value": "Galaxy S8 plus"
     },
     {
      "key": "400",
      "value": "Galaxy S9"
     },
     {
      "key": "790",
      "value": "Galaxy S9 plus"
     },
     {
      "key": "950",
      "value": "Galaxy S10"
     },
     {
      "key": "545",
      "value": "Galaxy S10 lite"
     },
     {
      "key": "547",
      "value": "Galaxy S10E"
     },
     {
      "key": "970",
      "value": "Galaxy S10+"
     },
     {
      "key": "548",
      "value": "Galaxy S20"
     },
     {
      "key": "549",
      "value": "Galaxy S20+"
     },
     {
      "key": "747",
      "value": "Galaxy S20 Ultra"
     },
     {
      "key": "750",
      "value": "Galaxy S20 FE"
     },
     {
      "key": "751",
      "value": "Galaxy S21"
     },
     {
      "key": "753",
      "value": "Galaxy S21 Ultra 5G"
     },
     {
      "key": "752",
      "value": "Galaxy S21+"
     },
     {
      "key": "7801",
      "value": "Galaxy S21 FE"
     },
     {
      "key": "6543",
      "value": "Galaxy S22"
     },
     {
      "key": "7544",
      "value": "Galaxy S22+"
     },
     {
      "key": "6578",
      "value": "Galaxy S22 Ultra"
     },
     {
      "key": "132",
      "value": "Galaxy S23"
     },
     {
      "key": "143",
      "value": "Galaxy S23 Plus"
     },
     {
      "key": "332",
      "value": "Galaxy S23 Ultra"
     },
     {
      "key": "7802",
      "value": "Galaxy S23 FE"
     },
     {
      "key": "333",
      "value": "Galaxy S24"
     },
     {
      "key": "334",
      "value": "Galaxy S24 Plus"
     },
     {
      "key": "335",
      "value": "Galaxy S24 Ultra"
     },
     {
      "key": "7803",
      "value": "Galaxy S24 FE"
     },
     {
      "key": "2000",
      "value": "Galaxy S25"
     },
     {
      "key": "2001",
      "value": "Galaxy S25 Plus"
     },
     {
      "key": "2002",
      "value": "Galaxy S25 Ultra"
     },
     {
      "key": "7804",
      "value": "Galaxy S25 FE"
     },
     {
      "key": "2600",
      "value": "Galaxy S26"
     },
     {
      "key": "2650",
      "value": "Galaxy S26 Plus"
     },
     {
      "key": "2660",
      "value": "Galaxy S26 Ultra"
     },
     {
      "key": "1700",
      "value": "Galaxy Fold"
     },
     {
      "key": "7830",
      "value": "Galaxy Z Fold2"
     },
     {
      "key": "7831",
      "value": "Galaxy Z Fold3"
     },
     {
      "key": "7832",
      "value": "Galaxy Z Fold4"
     },
     {
      "key": "7833",
      "value": "Galaxy Z Fold5"
     },
     {
      "key": "7834",
      "value": "Galaxy Z Fold6"
     },
     {
      "key": "7835",
      "value": "Galaxy Z Fold7"
     },
     {
      "key": "7836",
      "value": "Galaxy Z Fold8"
     },
     {
      "key": "7837",
      "value": "Galaxy Z Fold8 Ultra"
     },
     {
      "key": "7838",
      "value": "Galaxy Z Flip"
     },
     {
      "key": "7839",
      "value": "Galaxy Z Flip3"
     },
     {
      "key": "7840",
      "value": "Galaxy Z Flip4"
     },
     {
      "key": "7841",
      "value": "Galaxy Z Flip5"
     },
     {
      "key": "7842",
      "value": "Galaxy Z Flip6"
     },
     {
      "key": "7843",
      "value": "Galaxy Z Flip7"
     },
     {
      "key": "7844",
      "value": "Galaxy Z Flip7 FE"
     },
     {
      "key": "7845",
      "value": "Galaxy Z Flip8"
     },
     {
      "key": "550",
      "value": "Galaxy A01"
     },
     {
      "key": "7805",
      "value": "Galaxy A02"
     },
     {
      "key": "7806",
      "value": "Galaxy A02s"
     },
     {
      "key": "7807",
      "value": "Galaxy A03"
     },
     {
      "key": "7808",
      "value": "Galaxy A03 Core"
     },
     {
      "key": "7809",
      "value": "Galaxy A03s"
     },
     {
      "key": "7810",
      "value": "Galaxy A04"
     },
     {
      "key": "7811",
      "value": "Galaxy A04s"
     },
     {
      "key": "900",
      "value": "Galaxy A05"
     },
     {
      "key": "7812",
      "value": "Galaxy A05s"
     },
     {
      "key": "1900",
      "value": "Galaxy A06"
     },
     {
      "key": "7813",
      "value": "Galaxy A07"
     },
     {
      "key": "7846",
      "value": "Galaxy A07s"
     },
     {
      "key": "7847",
      "value": "Galaxy A08"
     },
     {
      "key": "37",
      "value": "Galaxy A3"
     },
     {
      "key": "36",
      "value": "Galaxy A5"
     },
     {
      "key": "353",
      "value": "Galaxy A6"
     },
     {
      "key": "363",
      "value": "Galaxy A6 plus"
     },
     {
      "key": "32",
      "value": "Galaxy A7"
     },
     {
      "key": "21",
      "value": "Galaxy A8"
     },
     {
      "key": "1100",
      "value": "Galaxy A8 plus"
     },
     {
      "key": "13",
      "value": "Galaxy A9"
     },
     {
      "key": "5",
      "value": "Galaxy A9 Pro"
     },
     {
      "key": "1010",
      "value": "Galaxy A10"
     },
     {
      "key": "1020",
      "value": "Galaxy A10s"
     },
     {
      "key": "551",
      "value": "Galaxy A11"
     },
     {
      "key": "901",
      "value": "Galaxy A12"
     },
     {
      "key": "7814",
      "value": "Galaxy A13"
     },
     {
      "key": "7800",
      "value": "Galaxy A14"
     },
     {
      "key": "7815",
      "value": "Galaxy A15"
     },
     {
      "key": "2100",
      "value": "Galaxy A16"
     },
     {
      "key": "7816",
      "value": "Galaxy A17"
     },
     {
      "key": "7848",
      "value": "Galaxy A18"
     },
     {
      "key": "1040",
      "value": "Galaxy A20"
     },
     {
      "key": "1030",
      "value": "Galaxy A20s"
     },
     {
      "key": "552",
      "value": "Galaxy A21"
     },
     {
      "key": "929",
      "value": "Galaxy A21s"
     },
     {
      "key": "89",
      "value": "Galaxy A22"
     },
     {
      "key": "7600",
      "value": "Galaxy A23"
     },
     {
      "key": "7817",
      "value": "Galaxy A24"
     },
     {
      "key": "902",
      "value": "Galaxy A25"
     },
     {
      "key": "2200",
      "value": "Galaxy A26"
     },
     {
      "key": "7818",
      "value": "Galaxy A27"
     },
     {
      "key": "1300",
      "value": "Galaxy A30"
     },
     {
      "key": "7819",
      "value": "Galaxy A30s"
     },
     {
      "key": "553",
      "value": "Galaxy A31"
     },
     {
      "key": "96",
      "value": "Galaxy A32"
     },
     {
      "key": "7820",
      "value": "Galaxy A33"
     },
     {
      "key": "903",
      "value": "Galaxy A34"
     },
     {
      "key": "2500",
      "value": "Galaxy A35"
     },
     {
      "key": "2300",
      "value": "Galaxy A36"
     },
     {
      "key": "7700",
      "value": "Galaxy A37"
     },
     {
      "key": "1400",
      "value": "Galaxy A40"
     },
     {
      "key": "555",
      "value": "Galaxy A41"
     },
     {
      "key": "1500",
      "value": "Galaxy A50"
     },
     {
      "key": "556",
      "value": "Galaxy A51"
     },
     {
      "key": "500",
      "value": "Galaxy A52"
     },
     {
      "key": "501",
      "value": "Galaxy A53"
     },
     {
      "key": "502",
      "value": "Galaxy A54"
     },
     {
      "key": "503",
      "value": "Galaxy A55"
     },
     {
      "key": "2400",
      "value": "Galaxy A56"
     },
     {
      "key": "2670",
      "value": "Galaxy A57"
     },
     {
      "key": "1600",
      "value": "Galaxy A70"
     },
     {
      "key": "557",
      "value": "Galaxy A71"
     },
     {
      "key": "7821",
      "value": "Galaxy A72"
     },
     {
      "key": "101",
      "value": "Galaxy A73"
     },
     {
      "key": "1800",
      "value": "Galaxy A80"
     },
     {
      "key": "562",
      "value": "Galaxy M01"
     },
     {
      "key": "560",
      "value": "Galaxy M11"
     },
     {
      "key": "7822",
      "value": "Galaxy M12"
     },
     {
      "key": "7823",
      "value": "Galaxy M13"
     },
     {
      "key": "7824",
      "value": "Galaxy M16"
     },
     {
      "key": "7849",
      "value": "Galaxy M20"
     },
     {
      "key": "561",
      "value": "Galaxy M21"
     },
     {
      "key": "558",
      "value": "Galaxy M30s"
     },
     {
      "key": "559",
      "value": "Galaxy M31"
     },
     {
      "key": "7825",
      "value": "Galaxy M32"
     },
     {
      "key": "7826",
      "value": "Galaxy M33"
     },
     {
      "key": "7850",
      "value": "Galaxy M34"
     },
     {
      "key": "7827",
      "value": "Galaxy M35"
     },
     {
      "key": "7851",
      "value": "Galaxy M52"
     },
     {
      "key": "7828",
      "value": "Galaxy F13"
     },
     {
      "key": "7829",
      "value": "Galaxy F16"
     },
     {
      "key": "29",
      "value": "Galaxy J1"
     },
     {
      "key": "1000",
      "value": "Galaxy J1 Ace"
     },
     {
      "key": "6",
      "value": "Galaxy J1 mini"
     },
     {
      "key": "17",
      "value": "Galaxy J2"
     },
     {
      "key": "250",
      "value": "Galaxy J2 Prime"
     },
     {
      "key": "11",
      "value": "Galaxy J3"
     },
     {
      "key": "780",
      "value": "Galaxy J4"
     },
     {
      "key": "23",
      "value": "Galaxy J5"
     },
     {
      "key": "646",
      "value": "Galaxy J5 Prime"
     },
     {
      "key": "554",
      "value": "Galaxy J6"
     },
     {
      "key": "648",
      "value": "Galaxy J6 Plus"
     },
     {
      "key": "546",
      "value": "Galaxy J7"
     },
     {
      "key": "940",
      "value": "Galaxy J8"
     },
     {
      "key": "35",
      "value": "Galaxy E5"
     },
     {
      "key": "34",
      "value": "Galaxy E7"
     },
     {
      "key": "110",
      "value": "Galaxy Note 2"
     },
     {
      "key": "73",
      "value": "Galaxy Note 3"
     },
     {
      "key": "58",
      "value": "Galaxy Note 3 Neo"
     },
     {
      "key": "40",
      "value": "Galaxy Note 4"
     },
     {
      "key": "19",
      "value": "Galaxy Note 5"
     },
     {
      "key": "1",
      "value": "Galaxy Note 7"
     },
     {
      "key": "130",
      "value": "Galaxy Note 8"
     },
     {
      "key": "980",
      "value": "Galaxy Note 9"
     },
     {
      "key": "768",
      "value": "Galaxy Note 10"
     },
     {
      "key": "904",
      "value": "Galaxy Note 20"
     },
     {
      "key": "905",
      "value": "Galaxy Note 20 Ultra"
     },
     {
      "key": "41",
      "value": "Galaxy Note Edge"
     },
     {
      "key": "120",
      "value": "Galaxy Xcover 2"
     },
     {
      "key": "26",
      "value": "Galaxy Xcover 3 G388"
     },
     {
      "key": "51",
      "value": "Z"
     },
     {
      "key": "31",
      "value": "Z1"
     },
     {
      "key": "42",
      "value": "Galaxy Alpha"
     },
     {
      "key": "46",
      "value": "Galaxy Mega 2"
     },
     {
      "key": "300",
      "value": "Galaxy Mate 9"
     },
     {
      "key": "47",
      "value": "Galaxy Star 2"
     },
     {
      "key": "48",
      "value": "Galaxy Ace 4 Lite"
     },
     {
      "key": "49",
      "value": "Galaxy Ace 4 Duos"
     },
     {
      "key": "52",
      "value": "Galaxy K zoom"
     },
     {
      "key": "53",
      "value": "Galaxy Core 2 Duos"
     },
     {
      "key": "38",
      "value": "Galaxy Core Prime"
     },
     {
      "key": "63",
      "value": "Galaxy Core Advance"
     },
     {
      "key": "60",
      "value": "Galaxy Core LaFleur"
     },
     {
      "key": "57",
      "value": "Galaxy Core LTE"
     },
     {
      "key": "54",
      "value": "Galaxy Ace Style"
     },
     {
      "key": "59",
      "value": "Galaxy Fame Lite LaFleur"
     },
     {
      "key": "61",
      "value": "Galaxy Trend LaFleur"
     },
     {
      "key": "64",
      "value": "Galaxy Grand 2"
     },
     {
      "key": "39",
      "value": "Galaxy Grand Prime"
     },
     {
      "key": "33",
      "value": "Galaxy Grand Max"
     },
     {
      "key": "30",
      "value": "Galaxy Grand Neo Plus"
     },
     {
      "key": "88",
      "value": "Galaxy win duos"
     },
     {
      "key": "62",
      "value": "Galaxy Grand Neo"
     },
     {
      "key": "66",
      "value": "C3590"
     },
     {
      "key": "72",
      "value": "C3592"
     },
     {
      "key": "67",
      "value": "Galaxy Trend Lite S7390"
     },
     {
      "key": "68",
      "value": "Galaxy Round"
     },
     {
      "key": "69",
      "value": "Galaxy Golden"
     },
     {
      "key": "43",
      "value": "Galaxy Star Advance"
     },
     {
      "key": "70",
      "value": "Galaxy Star Pro S7262"
     },
     {
      "key": "71",
      "value": "Galaxy Star Pro S7260"
     },
     {
      "key": "83",
      "value": "Galaxy Style Duos"
     },
     {
      "key": "78",
      "value": "Galaxy Pocket Neo"
     },
     {
      "key": "79",
      "value": "Galaxy Y Plus S5303"
     },
     {
      "key": "81",
      "value": "Galaxy Young Duos"
     },
     {
      "key": "82",
      "value": "Galaxy Young"
     },
     {
      "key": "100",
      "value": "S7562"
     },
     {
      "key": "343",
      "value": "Другие"
     }
    ]
   }
  ]
 },
 "2899": {
  "path": "Телефоны и связь / Мобильные телефоны / Sharp",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2900": {
  "path": "Телефоны и связь / Мобильные телефоны / Siemens",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2901": {
  "path": "Телефоны и связь / Мобильные телефоны / Sony",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Xperia acro S"
     },
     {
      "key": "2",
      "value": "Xperia C"
     },
     {
      "key": "3",
      "value": "Xperia C3"
     },
     {
      "key": "4",
      "value": "Xperia C3 Dual"
     },
     {
      "key": "5",
      "value": "Xperia C4"
     },
     {
      "key": "6",
      "value": "Xperia C5 Ultra Dual"
     },
     {
      "key": "7",
      "value": "Xperia E"
     },
     {
      "key": "8",
      "value": "Xperia E dual"
     },
     {
      "key": "9",
      "value": "Xperia E1"
     },
     {
      "key": "10",
      "value": "Xperia E1 Dual"
     },
     {
      "key": "11",
      "value": "Xperia E3"
     },
     {
      "key": "12",
      "value": "Xperia E3 Dual"
     },
     {
      "key": "13",
      "value": "Xperia E4"
     },
     {
      "key": "14",
      "value": "Xperia E4 Dual"
     },
     {
      "key": "15",
      "value": "Xperia go"
     },
     {
      "key": "16",
      "value": "Xperia ion"
     },
     {
      "key": "17",
      "value": "Xperia J"
     },
     {
      "key": "18",
      "value": "Xperia L"
     },
     {
      "key": "19",
      "value": "Xperia M"
     },
     {
      "key": "20",
      "value": "Xperia M Dual"
     },
     {
      "key": "21",
      "value": "Xperia M2"
     },
     {
      "key": "22",
      "value": "Xperia M2 Dual"
     },
     {
      "key": "23",
      "value": "Xperia M4 Aqua"
     },
     {
      "key": "24",
      "value": "Xperia M4 Aqua Dual"
     },
     {
      "key": "25",
      "value": "Xperia M5 Dual"
     },
     {
      "key": "26",
      "value": "Xperia miro"
     },
     {
      "key": "27",
      "value": "Xperia Neo L"
     },
     {
      "key": "28",
      "value": "Xperia P"
     },
     {
      "key": "29",
      "value": "Xperia S"
     },
     {
      "key": "30",
      "value": "Xperia SL"
     },
     {
      "key": "31",
      "value": "Xperia sola"
     },
     {
      "key": "32",
      "value": "Xperia SP"
     },
     {
      "key": "33",
      "value": "Xperia T"
     },
     {
      "key": "34",
      "value": "Xperia T2 Ultra"
     },
     {
      "key": "35",
      "value": "Xperia T2 Ultra Dual"
     },
     {
      "key": "39",
      "value": "Xperia T3"
     },
     {
      "key": "40",
      "value": "Xperia tipo"
     },
     {
      "key": "41",
      "value": "Xperia tipo dual"
     },
     {
      "key": "42",
      "value": "Xperia TL"
     },
     {
      "key": "43",
      "value": "Xperia TX"
     },
     {
      "key": "44",
      "value": "Xperia U"
     },
     {
      "key": "45",
      "value": "Xperia V"
     },
     {
      "key": "46",
      "value": "Xperia Z"
     },
     {
      "key": "47",
      "value": "Xperia Z Ultra"
     },
     {
      "key": "48",
      "value": "Xperia Z1"
     },
     {
      "key": "49",
      "value": "Xperia Z1 Compact"
     },
     {
      "key": "50",
      "value": "Xperia Z2"
     },
     {
      "key": "51",
      "value": "Xperia Z3"
     },
     {
      "key": "52",
      "value": "Xperia Z3 Compact"
     },
     {
      "key": "53",
      "value": "Xperia Z3 Dual"
     },
     {
      "key": "54",
      "value": "Xperia Z3+"
     },
     {
      "key": "55",
      "value": "Xperia Z4"
     },
     {
      "key": "56",
      "value": "Xperia Z5"
     },
     {
      "key": "57",
      "value": "Xperia Z5 Compact"
     },
     {
      "key": "58",
      "value": "Xperia Z5 Premium"
     },
     {
      "key": "59",
      "value": "Xperia ZL"
     },
     {
      "key": "60",
      "value": "Xperia ZR"
     }
    ]
   }
  ]
 },
 "2902": {
  "path": "Телефоны и связь / Мобильные телефоны / Sony Ericsson",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2903": {
  "path": "Телефоны и связь / Мобильные телефоны / Toshiba",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2906": {
  "path": "Телефоны и связь / Мобильные телефоны / Vertu",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2910": {
  "path": "Телефоны и связь / Мобильные телефоны / ZTE",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2911": {
  "path": "Телефоны и связь / Мобильные телефоны / Другая марка",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2919": {
  "path": "Все для дома / Товары для праздников / Украшения, елки, гирлянды",
  "features": []
 },
 "2923": {
  "path": "Все для дома / Товары для праздников / Подарки",
  "features": []
 },
 "2925": {
  "path": "Транспорт / Другой транспорт / Инвалидные коляски",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2933": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Системный блок",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2935": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Модули памяти",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2937": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Видеокарты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2939": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Звуковые карты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2941": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Материнские платы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2943": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Оптические приводы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2945": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Жесткие диски, SSD накопители",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip-nakopitelya",
    "name": "Тип накопителя",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Жесткий диск"
     },
     {
      "key": "20",
      "value": "SSD накопитель"
     }
    ]
   }
  ]
 },
 "2947": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Корпуса",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2949": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Процессоры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2951": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / ТВ-тюнеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2953": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Блоки питания",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2955": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Прочие комплектующие",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2957": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Аксессуары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "2961": {
  "path": "Одежда и личные вещи / Обувь / Мужская обувь",
  "features": [
   {
    "slug": "razmer-obuvi",
    "name": "Размер обуви",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "32"
     },
     {
      "key": "2",
      "value": "33"
     },
     {
      "key": "3",
      "value": "34"
     },
     {
      "key": "4",
      "value": "35"
     },
     {
      "key": "5",
      "value": "36"
     },
     {
      "key": "6",
      "value": "37"
     },
     {
      "key": "7",
      "value": "38"
     },
     {
      "key": "8",
      "value": "39"
     },
     {
      "key": "9",
      "value": "40"
     },
     {
      "key": "10",
      "value": "41"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "12",
      "value": "43"
     },
     {
      "key": "13",
      "value": "44"
     },
     {
      "key": "14",
      "value": "45"
     },
     {
      "key": "15",
      "value": "46"
     },
     {
      "key": "16",
      "value": "47"
     },
     {
      "key": "17",
      "value": "48"
     },
     {
      "key": "18",
      "value": "49"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Босоножки"
     },
     {
      "key": "20",
      "value": "Ботинки"
     },
     {
      "key": "30",
      "value": "Галоши"
     },
     {
      "key": "40",
      "value": "Кеды, кроссовки"
     },
     {
      "key": "50",
      "value": "Мокасины"
     },
     {
      "key": "60",
      "value": "Сандалии"
     },
     {
      "key": "70",
      "value": "Сапоги"
     },
     {
      "key": "80",
      "value": "Тапочки"
     },
     {
      "key": "90",
      "value": "Туфли"
     },
     {
      "key": "100",
      "value": "Шлепанцы"
     },
     {
      "key": "110",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2963": {
  "path": "Одежда и личные вещи / Обувь / Женская обувь",
  "features": [
   {
    "slug": "razmer-obuvi",
    "name": "Размер обуви",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "32"
     },
     {
      "key": "2",
      "value": "33"
     },
     {
      "key": "3",
      "value": "34"
     },
     {
      "key": "4",
      "value": "35"
     },
     {
      "key": "5",
      "value": "36"
     },
     {
      "key": "6",
      "value": "37"
     },
     {
      "key": "7",
      "value": "38"
     },
     {
      "key": "8",
      "value": "39"
     },
     {
      "key": "9",
      "value": "40"
     },
     {
      "key": "10",
      "value": "41"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "12",
      "value": "43"
     },
     {
      "key": "13",
      "value": "44"
     },
     {
      "key": "14",
      "value": "45"
     },
     {
      "key": "15",
      "value": "46"
     },
     {
      "key": "16",
      "value": "47"
     },
     {
      "key": "17",
      "value": "48"
     },
     {
      "key": "18",
      "value": "49"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Балетки"
     },
     {
      "key": "20",
      "value": "Босоножки"
     },
     {
      "key": "30",
      "value": "Ботинки, полуботинки"
     },
     {
      "key": "40",
      "value": "Галоши"
     },
     {
      "key": "50",
      "value": "Кеды, кроссовки"
     },
     {
      "key": "60",
      "value": "Мокасины"
     },
     {
      "key": "70",
      "value": "Сапоги, полусапожки"
     },
     {
      "key": "80",
      "value": "Сандалии"
     },
     {
      "key": "90",
      "value": "Тапочки"
     },
     {
      "key": "100",
      "value": "Туфли"
     },
     {
      "key": "110",
      "value": "Шлепанцы"
     },
     {
      "key": "120",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2965": {
  "path": "Одежда и личные вещи / Женская одежда / Верхняя одежда",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2967": {
  "path": "Одежда и личные вещи / Женская одежда / Юбки",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2969": {
  "path": "Одежда и личные вещи / Женская одежда / Брюки",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2971": {
  "path": "Одежда и личные вещи / Женская одежда / Платья",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid-platya",
    "name": "Вид платья",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Вечернее"
     },
     {
      "key": "2",
      "value": "Повседневное"
     },
     {
      "key": "3",
      "value": "Коктейльное"
     }
    ]
   }
  ]
 },
 "2973": {
  "path": "Одежда и личные вещи / Женская одежда / Кофты",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2975": {
  "path": "Одежда и личные вещи / Женская одежда / Блузки",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2977": {
  "path": "Одежда и личные вещи / Женская одежда / Нижнее белье",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2979": {
  "path": "Одежда и личные вещи / Парфюмерия и косметика / Женская парфюмерия",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2981": {
  "path": "Одежда и личные вещи / Парфюмерия и косметика / Косметика для ухода за кожей и волосами",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "2983": {
  "path": "Все для бизнеса / Оборудование / Терминалы / кассовые аппараты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "2985": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Сантехника",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Душевые кабины"
     },
     {
      "key": "20",
      "value": "Раковины"
     },
     {
      "key": "30",
      "value": "Смесители, краны, вентили"
     },
     {
      "key": "40",
      "value": "Трубы пластиковые"
     },
     {
      "key": "50",
      "value": "Туалеты, биде"
     },
     {
      "key": "60",
      "value": "Ванны"
     },
     {
      "key": "70",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2987": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Вентиляция",
  "features": []
 },
 "2989": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Отопление",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Котлы отопительные"
     },
     {
      "key": "20",
      "value": "Радиаторы отопления"
     },
     {
      "key": "30",
      "value": "Теплый пол"
     },
     {
      "key": "40",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2991": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Электрика",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Автоматы"
     },
     {
      "key": "20",
      "value": "Выключатели"
     },
     {
      "key": "90",
      "value": "Лампочки, LED ленты"
     },
     {
      "key": "40",
      "value": "Кабеля"
     },
     {
      "key": "30",
      "value": "Розетки"
     },
     {
      "key": "50",
      "value": "Солнечные панели"
     },
     {
      "key": "60",
      "value": "Электрические щиты"
     },
     {
      "key": "70",
      "value": "Фонари, прожекторы"
     },
     {
      "key": "80",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2993": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Пиломатериалы",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Доски, брусья"
     },
     {
      "key": "20",
      "value": "ДСП плиты"
     },
     {
      "key": "30",
      "value": "МДФ плиты"
     },
     {
      "key": "40",
      "value": "OSB плиты"
     },
     {
      "key": "50",
      "value": "Поддоны"
     },
     {
      "key": "60",
      "value": "Фанера"
     },
     {
      "key": "70",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2995": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Отделочные и облицовочные материалы",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Брусчатка"
     },
     {
      "key": "20",
      "value": "Декоративные камни"
     },
     {
      "key": "30",
      "value": "Декоративные наличники"
     },
     {
      "key": "40",
      "value": "Керамические плиты"
     },
     {
      "key": "50",
      "value": "Ламинат"
     },
     {
      "key": "60",
      "value": "Обои"
     },
     {
      "key": "70",
      "value": "Паркет"
     },
     {
      "key": "80",
      "value": "Теплоизоляционные материалы"
     },
     {
      "key": "90",
      "value": "Черепица, металлочерепица"
     },
     {
      "key": "100",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2997": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Окна, двери, балконы и лестницы",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Балясины"
     },
     {
      "key": "20",
      "value": "Двери"
     },
     {
      "key": "30",
      "value": "Ворота"
     },
     {
      "key": "40",
      "value": "Москитные сетки"
     },
     {
      "key": "50",
      "value": "Окна"
     },
     {
      "key": "60",
      "value": "Перила"
     },
     {
      "key": "70",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "2999": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Лакокрасочные материалы",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Краски"
     },
     {
      "key": "20",
      "value": "Лаки"
     },
     {
      "key": "30",
      "value": "Грунтовка"
     },
     {
      "key": "40",
      "value": "Шпаклевка, штукатурка"
     },
     {
      "key": "50",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3001": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Металлопрокат, арматура",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Арматура"
     },
     {
      "key": "20",
      "value": "Листовой метал"
     },
     {
      "key": "30",
      "value": "Металопрофили, уголки"
     },
     {
      "key": "40",
      "value": "Сетка металлическая"
     },
     {
      "key": "50",
      "value": "Тросы, проволока"
     },
     {
      "key": "60",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3003": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Элементы крепежа",
  "features": []
 },
 "3005": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Кирпич, бетон, пеноблоки, газоблоки",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Бетон"
     },
     {
      "key": "20",
      "value": "Газоблоки"
     },
     {
      "key": "30",
      "value": "Железобетонные конструкции"
     },
     {
      "key": "40",
      "value": "Кирпичи"
     },
     {
      "key": "50",
      "value": "Плиты перекрытия"
     },
     {
      "key": "60",
      "value": "Цемент"
     },
     {
      "key": "70",
      "value": "Цементные блоки"
     },
     {
      "key": "80",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3007": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Прочие стройматериалы",
  "features": []
 },
 "3009": {
  "path": "Строительство, сырье и ремонт / Строительные и отделочные материалы / Стекло и зеркала",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Стекла"
     },
     {
      "key": "20",
      "value": "Зеркала"
     }
    ]
   }
  ]
 },
 "3043": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Пылесосы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3045": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Утюги",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3047": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Стиральные машины",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3049": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Швейные машины и оверлоки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3051": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Вязальные машины",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3053": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Фильтры для воды",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3055": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Прочая техника для дома",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3057": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Микроволновые печи",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3059": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Холодильники",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3061": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Плиты / печи",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3063": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Электрочайники",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3065": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Кофеварки / кофемолки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3067": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Кухонные комбайны, измельчители, соковыжималки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3069": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Пароварки / мультиварки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3071": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Хлебопечки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3073": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Посудомоечные машины",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3075": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Вытяжки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3077": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Прочая техника для кухни",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3079": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Внешние аккумуляторы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3081": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Зарядные устройства",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Проводные"
     },
     {
      "key": "20",
      "value": "Беспроводные"
     }
    ]
   }
  ]
 },
 "3083": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Гарнитуры и наушники",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-podklyucheniya",
    "name": "Тип подключения",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Беспроводное"
     },
     {
      "key": "15",
      "value": "Проводное"
     },
     {
      "key": "20",
      "value": "Беспроводное и проводное"
     }
    ]
   }
  ]
 },
 "3085": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Корпуса / панели",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3087": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Смарт часы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3089": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Флешки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3091": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Чехлы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3093": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Data-кабели",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3095": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Аксессуары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3109": {
  "path": "Детский мир / Детская одежда / Для мальчиков",
  "features": [
   {
    "slug": "razmer",
    "name": "Возраст",
    "required": true,
    "options": [
     {
      "key": "15",
      "value": "3 — 6 месяцев"
     },
     {
      "key": "25",
      "value": "6 — 9 месяцев"
     },
     {
      "key": "35",
      "value": "9 месяцев — 1 год"
     },
     {
      "key": "60",
      "value": "1 — 2 года"
     },
     {
      "key": "80",
      "value": "2 — 3 года"
     },
     {
      "key": "90",
      "value": "4 года"
     },
     {
      "key": "100",
      "value": "5 лет"
     },
     {
      "key": "150",
      "value": "6 лет"
     },
     {
      "key": "151",
      "value": "7 лет"
     },
     {
      "key": "152",
      "value": "8 лет"
     },
     {
      "key": "153",
      "value": "9 — 10 лет"
     },
     {
      "key": "154",
      "value": "10 — 12 лет"
     },
     {
      "key": "155",
      "value": "12 — 14 лет"
     },
     {
      "key": "156",
      "value": "14 — 16 лет"
     },
     {
      "key": "157",
      "value": "16 — 18 лет"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tipodejdi",
    "name": "Тип одежды",
    "required": true,
    "options": [
     {
      "key": "2",
      "value": "Для мальчиков"
     },
     {
      "key": "3",
      "value": "Для девочек"
     },
     {
      "key": "4",
      "value": "Для новорожденных"
     }
    ]
   },
   {
    "slug": "vid-odezhdyi",
    "name": "Вид одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Боди, слипы"
     },
     {
      "key": "20",
      "value": "Верхняя одежда, комбинезоны"
     },
     {
      "key": "30",
      "value": "Головные уборы"
     },
     {
      "key": "40",
      "value": "Нижнее белье, пижамы"
     },
     {
      "key": "50",
      "value": "Комплекты одежды"
     },
     {
      "key": "60",
      "value": "Костюмы, школьные формы"
     },
     {
      "key": "70",
      "value": "Свитеры, толстовки"
     },
     {
      "key": "80",
      "value": "Спортивная одежда"
     },
     {
      "key": "90",
      "value": "Футболки"
     },
     {
      "key": "100",
      "value": "Штаны, шорты"
     },
     {
      "key": "110",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3111": {
  "path": "Детский мир / Детская одежда / Для девочек",
  "features": [
   {
    "slug": "age-girl",
    "name": "Возраст",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "3 — 6 месяцев"
     },
     {
      "key": "20",
      "value": "6 — 9 месяцев"
     },
     {
      "key": "30",
      "value": "9 месяцев — 1 год"
     },
     {
      "key": "40",
      "value": "1 — 2 года"
     },
     {
      "key": "50",
      "value": "2 — 3 года"
     },
     {
      "key": "60",
      "value": "4 года"
     },
     {
      "key": "70",
      "value": "5 лет"
     },
     {
      "key": "80",
      "value": "6 лет"
     },
     {
      "key": "90",
      "value": "7 лет"
     },
     {
      "key": "100",
      "value": "8 лет"
     },
     {
      "key": "110",
      "value": "9 — 10 лет"
     },
     {
      "key": "120",
      "value": "10 — 12 лет"
     },
     {
      "key": "130",
      "value": "12 — 14 лет"
     },
     {
      "key": "140",
      "value": "14 — 16 лет"
     },
     {
      "key": "150",
      "value": "16 — 18 лет"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tipodejdi",
    "name": "Тип одежды",
    "required": true,
    "options": [
     {
      "key": "2",
      "value": "Для мальчиков"
     },
     {
      "key": "3",
      "value": "Для девочек"
     },
     {
      "key": "4",
      "value": "Для новорожденных"
     }
    ]
   },
   {
    "slug": "vid-odezhdyi",
    "name": "Вид одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Боди, слипы"
     },
     {
      "key": "15",
      "value": "Блузки, рубашки"
     },
     {
      "key": "20",
      "value": "Верхняя одежда, комбинезоны"
     },
     {
      "key": "30",
      "value": "Головные уборы"
     },
     {
      "key": "40",
      "value": "Нижнее белье, пижамы"
     },
     {
      "key": "50",
      "value": "Комплекты одежды"
     },
     {
      "key": "60",
      "value": "Костюмы, школьные формы"
     },
     {
      "key": "70",
      "value": "Платья, юбки, сарафаны"
     },
     {
      "key": "80",
      "value": "Спортивная одежда"
     },
     {
      "key": "90",
      "value": "Футболки"
     },
     {
      "key": "100",
      "value": "Штаны, шорты"
     },
     {
      "key": "110",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3113": {
  "path": "Детский мир / Детская одежда / Для новорожденных",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tipodejdi",
    "name": "Тип одежды",
    "required": true,
    "options": [
     {
      "key": "2",
      "value": "Для мальчиков"
     },
     {
      "key": "3",
      "value": "Для девочек"
     },
     {
      "key": "4",
      "value": "Для новорожденных"
     }
    ]
   },
   {
    "slug": "vozrast",
    "name": "Возраст",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "0 — 1 месяцев"
     },
     {
      "key": "20",
      "value": "1 — 3 месяцев"
     }
    ]
   }
  ]
 },
 "3115": {
  "path": "Транспорт / Запчасти и принадлежности / Автозапчасти",
  "features": [
   {
    "slug": "marka-avtomobilya",
    "name": "Марка автомобиля",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Audi"
     },
     {
      "key": "2",
      "value": "BMW"
     },
     {
      "key": "23",
      "value": "BYD"
     },
     {
      "key": "10",
      "value": "Chevrolet"
     },
     {
      "key": "3",
      "value": "Daewoo"
     },
     {
      "key": "12",
      "value": "Honda"
     },
     {
      "key": "4",
      "value": "Hyundai"
     },
     {
      "key": "13",
      "value": "Kia"
     },
     {
      "key": "14",
      "value": "Land Rover"
     },
     {
      "key": "9",
      "value": "Lexus"
     },
     {
      "key": "6",
      "value": "Mercedes-Benz"
     },
     {
      "key": "17",
      "value": "Nissan"
     },
     {
      "key": "5",
      "value": "Opel"
     },
     {
      "key": "30",
      "value": "Tesla"
     },
     {
      "key": "8",
      "value": "Toyota"
     },
     {
      "key": "19",
      "value": "Volkswagen"
     },
     {
      "key": "7",
      "value": "ВАЗ"
     },
     {
      "key": "11",
      "value": "Ford"
     },
     {
      "key": "15",
      "value": "Mazda"
     },
     {
      "key": "16",
      "value": "Mitsubishi"
     },
     {
      "key": "18",
      "value": "Ssang Yong"
     },
     {
      "key": "20",
      "value": "ГАЗ"
     },
     {
      "key": "21",
      "value": "УАЗ"
     },
     {
      "key": "22",
      "value": "Другие марки"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-zapchasti",
    "name": "Тип запчасти",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Автосвет, фары"
     },
     {
      "key": "2",
      "value": "Аккумуляторы"
     },
     {
      "key": "3",
      "value": "Двигатель"
     },
     {
      "key": "4",
      "value": "Запчасти для ТО"
     },
     {
      "key": "5",
      "value": "Кузов"
     },
     {
      "key": "6",
      "value": "Подвеска"
     },
     {
      "key": "7",
      "value": "Рулевое управление"
     },
     {
      "key": "8",
      "value": "Салон, интерьер"
     },
     {
      "key": "9",
      "value": "Система охлаждения"
     },
     {
      "key": "10",
      "value": "Стекла, зеркала"
     },
     {
      "key": "11",
      "value": "Топливная и выхлопная системы"
     },
     {
      "key": "12",
      "value": "Тормозная система"
     },
     {
      "key": "13",
      "value": "Коробка передач, привод"
     },
     {
      "key": "14",
      "value": "Электрика"
     }
    ]
   }
  ]
 },
 "3117": {
  "path": "Транспорт / Запчасти и принадлежности / Аксессуары для авто",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-aksessuara",
    "name": "Тип аксессуара",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Аксессуары интерьера"
     },
     {
      "key": "20",
      "value": "Аксессуары экстерьера"
     },
     {
      "key": "30",
      "value": "Авто-зарядки для телефонов, кабеля"
     },
     {
      "key": "40",
      "value": "Диагностическое оборудование"
     },
     {
      "key": "50",
      "value": "Домкраты"
     },
     {
      "key": "60",
      "value": "Канистры \\ емкости"
     },
     {
      "key": "70",
      "value": "Ключи, корпуса от ключей, брелоки"
     },
     {
      "key": "80",
      "value": "Наборы инструментов"
     },
     {
      "key": "90",
      "value": "Насосы, компрессоры"
     },
     {
      "key": "100",
      "value": "Пуско-зарядные устройства"
     },
     {
      "key": "110",
      "value": "Тросы, лебедки"
     },
     {
      "key": "120",
      "value": "Уход за авто"
     },
     {
      "key": "130",
      "value": "Щетки стеклоочистителя"
     }
    ]
   }
  ]
 },
 "3119": {
  "path": "Транспорт / Запчасти и принадлежности / Мотоаксессуары",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3121": {
  "path": "Транспорт / Запчасти и принадлежности / Мотозапчасти",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3123": {
  "path": "Транспорт / Запчасти и принадлежности / Шины и диски",
  "features": [
   {
    "slug": "kolichestvo",
    "name": "Количество",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "1"
     },
     {
      "key": "2",
      "value": "2"
     },
     {
      "key": "3",
      "value": "3"
     },
     {
      "key": "4",
      "value": "4 и более"
     }
    ]
   },
   {
    "slug": "kolichestvo-otverstij",
    "name": "Количество отверстий",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "3"
     },
     {
      "key": "20",
      "value": "4"
     },
     {
      "key": "30",
      "value": "5"
     },
     {
      "key": "40",
      "value": "6"
     },
     {
      "key": "50",
      "value": "8"
     },
     {
      "key": "60",
      "value": "9"
     },
     {
      "key": "70",
      "value": "10"
     }
    ]
   },
   {
    "slug": "komplekt",
    "name": "Комплект",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Только покрышка"
     },
     {
      "key": "2",
      "value": "Только диск"
     },
     {
      "key": "3",
      "value": "Диск + покрышка"
     }
    ]
   },
   {
    "slug": "profil",
    "name": "Профиль",
    "required": false,
    "options": [
     {
      "key": "20",
      "value": "90"
     },
     {
      "key": "1",
      "value": "85"
     },
     {
      "key": "2",
      "value": "80"
     },
     {
      "key": "3",
      "value": "75"
     },
     {
      "key": "4",
      "value": "70"
     },
     {
      "key": "5",
      "value": "65"
     },
     {
      "key": "6",
      "value": "60"
     },
     {
      "key": "7",
      "value": "55"
     },
     {
      "key": "8",
      "value": "50"
     },
     {
      "key": "9",
      "value": "45"
     },
     {
      "key": "10",
      "value": "40"
     },
     {
      "key": "11",
      "value": "35"
     }
    ]
   },
   {
    "slug": "radius",
    "name": "Радиус",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "R12"
     },
     {
      "key": "2",
      "value": "R13"
     },
     {
      "key": "3",
      "value": "R14"
     },
     {
      "key": "4",
      "value": "R15"
     },
     {
      "key": "5",
      "value": "R16"
     },
     {
      "key": "6",
      "value": "R17"
     },
     {
      "key": "7",
      "value": "R18"
     },
     {
      "key": "8",
      "value": "R19"
     },
     {
      "key": "9",
      "value": "R20"
     },
     {
      "key": "10",
      "value": "R21"
     },
     {
      "key": "11",
      "value": "R22"
     }
    ]
   },
   {
    "slug": "sezonnost",
    "name": "Сезонность",
    "required": false,
    "options": [
     {
      "key": "1",
      "value": "Летняя"
     },
     {
      "key": "2",
      "value": "Зимняя"
     },
     {
      "key": "3",
      "value": "Всесезонная"
     }
    ]
   },
   {
    "slug": "shirina-pokryishki",
    "name": "Ширина покрышки",
    "required": false,
    "options": [
     {
      "key": "1",
      "value": "175"
     },
     {
      "key": "2",
      "value": "185"
     },
     {
      "key": "3",
      "value": "195"
     },
     {
      "key": "4",
      "value": "205"
     },
     {
      "key": "5",
      "value": "215"
     },
     {
      "key": "6",
      "value": "225"
     },
     {
      "key": "7",
      "value": "235"
     },
     {
      "key": "8",
      "value": "245"
     },
     {
      "key": "9",
      "value": "255"
     },
     {
      "key": "10",
      "value": "265"
     },
     {
      "key": "11",
      "value": "275"
     },
     {
      "key": "12",
      "value": "285"
     },
     {
      "key": "13",
      "value": "295"
     },
     {
      "key": "14",
      "value": "305"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3125": {
  "path": "Транспорт / Запчасти и принадлежности / Автозвук, видео",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3127": {
  "path": "Транспорт / Запчасти и принадлежности / GPS-навигаторы, регистраторы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3129": {
  "path": "Транспорт / Запчасти и принадлежности / Запчасти для спец и сельхозтехники",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip-zapchasti",
    "name": "Тип запчасти",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Автосвет, фары"
     },
     {
      "key": "20",
      "value": "Аккумуляторы"
     },
     {
      "key": "30",
      "value": "Двигатель"
     },
     {
      "key": "40",
      "value": "Запчасти для ТО"
     },
     {
      "key": "50",
      "value": "Кузов"
     },
     {
      "key": "60",
      "value": "Подвеска"
     },
     {
      "key": "70",
      "value": "Рулевое управление"
     },
     {
      "key": "80",
      "value": "Салон, интерьер"
     },
     {
      "key": "90",
      "value": "Система охлаждения"
     },
     {
      "key": "100",
      "value": "Стекла, зеркала"
     },
     {
      "key": "110",
      "value": "Топливная и выхлопная системы"
     },
     {
      "key": "120",
      "value": "Тормозная система"
     },
     {
      "key": "130",
      "value": "Коробка передач, привод"
     },
     {
      "key": "150",
      "value": "Шины и диски"
     },
     {
      "key": "140",
      "value": "Электрика"
     },
     {
      "key": "160",
      "value": "Доп. оборудование"
     }
    ]
   }
  ]
 },
 "3131": {
  "path": "Транспорт / Запчасти и принадлежности / Транспорт на запчасти",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3135": {
  "path": "Одежда и личные вещи / Женская одежда / Костюм",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3137": {
  "path": "Транспорт / Другой транспорт / Гироскутеры и электросамокаты",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Гироскутеры"
     },
     {
      "key": "20",
      "value": "Электросамокаты"
     },
     {
      "key": "30",
      "value": "Аксессуары и комплектующие"
     }
    ]
   }
  ]
 },
 "3139": {
  "path": "Транспорт / Другой транспорт / Водный транспорт",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Гидроциклы"
     },
     {
      "key": "20",
      "value": "Катамараны"
     },
     {
      "key": "30",
      "value": "Лодки"
     },
     {
      "key": "40",
      "value": "Комплектующие и аксессуары"
     }
    ]
   }
  ]
 },
 "3141": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Водные виды спорта",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3143": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Гантели / штанги / гири",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3145": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Единоборства / бокс",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3147": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Игры с ракеткой",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3149": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Коньки / ролики / самокаты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3151": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Лыжи / сноуборды / скейтборды",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3153": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Настольные игры / бильярд",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3155": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Товары для фитнеса",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3157": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Тренажеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3159": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Туризм / охота / рыбалка",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3161": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Футбол / волейбол / баскетбол",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3163": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Прочие товары для спорта",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3165": {
  "path": "Все для бизнеса / Оборудование / Бочки / цистерны / емкости",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "3167": {
  "path": "Все для бизнеса / Оборудование / Оборудование для автосервиса и автомоек",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "3181": {
  "path": "Одежда и личные вещи / Женская одежда / Одежда для дома",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3183": {
  "path": "Одежда и личные вещи / Женская одежда / Одежда для спорта",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3185": {
  "path": "Одежда и личные вещи / Мужская одежда / Костюмы",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3187": {
  "path": "Одежда и личные вещи / Мужская одежда / Брюки",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3189": {
  "path": "Одежда и личные вещи / Мужская одежда / Шорты",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3191": {
  "path": "Одежда и личные вещи / Мужская одежда / Рубашки",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3193": {
  "path": "Одежда и личные вещи / Мужская одежда / Футболки",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3195": {
  "path": "Одежда и личные вещи / Мужская одежда / Нижнее белье",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3197": {
  "path": "Одежда и личные вещи / Мужская одежда / Спортивная одежда",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3199": {
  "path": "Одежда и личные вещи / Мужская одежда / Верхняя одежда",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3202": {
  "path": "Одежда и личные вещи / Мужская одежда / Другое",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3204": {
  "path": "Одежда и личные вещи / Женская одежда / Национальные платья",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3206": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Мыши, клавиатуры, манипуляторы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Мыши"
     },
     {
      "key": "20",
      "value": "Клавиатуры"
     },
     {
      "key": "30",
      "value": "Игровые манипуляторы"
     },
     {
      "key": "40",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3208": {
  "path": "Телефоны и связь / Мобильные телефоны / Micromax",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3210": {
  "path": "Детский мир / Детские часы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3221": {
  "path": "Все для бизнеса / Оборудование / Оборудование для полиграфий",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "3226": {
  "path": "Хобби, музыка и спорт / Спорт и инвентарь / Спиннеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3227": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 5",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3228": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 4",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3229": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 6",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3230": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 7",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3231": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 5s",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3232": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 4s",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3233": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 6s",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3234": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 6 plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3235": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 7 plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3236": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 5C",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3237": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone SE",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3238": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 3GS",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3239": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 6S plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3240": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 3G",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3242": {
  "path": "Телефоны и связь / Мобильные телефоны / Oukitel",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3245": {
  "path": "Телефоны и связь / Мобильные телефоны / Blackview",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3246": {
  "path": "Телефоны и связь / Мобильные телефоны / OnePlus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3248": {
  "path": "Телефоны и связь / Мобильные телефоны / Doogee",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3251": {
  "path": "Телефоны и связь / Мобильные телефоны / Oppo",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3253": {
  "path": "Телефоны и связь / Мобильные телефоны / DEXP",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3257": {
  "path": "Телефоны и связь / Мобильные телефоны / Prestigio",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3258": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 8",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     },
     {
      "key": "30",
      "value": "Gold"
     }
    ]
   }
  ]
 },
 "3259": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 8 plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     },
     {
      "key": "30",
      "value": "Gold"
     },
     {
      "key": "40",
      "value": "Product Red"
     }
    ]
   }
  ]
 },
 "3260": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone X",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     }
    ]
   }
  ]
 },
 "3261": {
  "path": "Компьютеры и оргтехника / Комплектующие и аксессуары / Источники бесперебойного питания (ИБП)",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3262": {
  "path": "Электроника и бытовая техника / Электронные компоненты и радиодетали",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3270": {
  "path": "Хобби, музыка и спорт / Музыкальные инструменты / Запчасти и аксессуары для муз. инструментов",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3273": {
  "path": "Электроника и бытовая техника / Техника для дома и кухни / Водонагреватели",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3274": {
  "path": "Электроника и бытовая техника / Системы видеонаблюдения, охраны, &#34;Умный дом&#34;",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Камеры, системы видеонаблюдения"
     },
     {
      "key": "20",
      "value": "Системы безопасности"
     },
     {
      "key": "30",
      "value": "Умный дом"
     },
     {
      "key": "40",
      "value": "Аксессуары и комплектующие"
     }
    ]
   }
  ]
 },
 "3275": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Защитные плёнки и стёкла",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3277": {
  "path": "Все для дома / Сейфы",
  "features": []
 },
 "3279": {
  "path": "Одежда и личные вещи / Потери и находки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3281": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone Xs",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     },
     {
      "key": "30",
      "value": "Gold"
     }
    ]
   }
  ]
 },
 "3282": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone Xr",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Product Red"
     },
     {
      "key": "20",
      "value": "Yellow"
     },
     {
      "key": "30",
      "value": "White"
     },
     {
      "key": "40",
      "value": "Coral"
     },
     {
      "key": "50",
      "value": "Black"
     },
     {
      "key": "60",
      "value": "Blue"
     }
    ]
   }
  ]
 },
 "3283": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone Xs Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     },
     {
      "key": "30",
      "value": "Gold"
     }
    ]
   }
  ]
 },
 "3284": {
  "path": "Транспорт / Коммерческий транспорт / Сельхозтехника",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Комбайн"
     },
     {
      "key": "20",
      "value": "Трактор"
     },
     {
      "key": "30",
      "value": "Мотоблок"
     },
     {
      "key": "40",
      "value": "Подборщик"
     },
     {
      "key": "50",
      "value": "Измельчитель, культиватор"
     }
    ]
   }
  ]
 },
 "3285": {
  "path": "Транспорт / Коммерческий транспорт / Строительная и спецтехника",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Коммунальная техника"
     },
     {
      "key": "20",
      "value": "Погрузчик"
     },
     {
      "key": "30",
      "value": "Бульдозер"
     },
     {
      "key": "40",
      "value": "Экскаватор"
     },
     {
      "key": "50",
      "value": "Кран"
     }
    ]
   }
  ]
 },
 "3286": {
  "path": "Транспорт / Коммерческий транспорт / Грузовики",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Автовоз"
     },
     {
      "key": "20",
      "value": "Автоцистерна"
     },
     {
      "key": "30",
      "value": "Бортовой грузовик"
     },
     {
      "key": "40",
      "value": "Контейнеровоз"
     },
     {
      "key": "50",
      "value": "Самосвал"
     },
     {
      "key": "60",
      "value": "Седельный тягач"
     },
     {
      "key": "70",
      "value": "Цементовоз"
     }
    ]
   },
   {
    "slug": "year",
    "name": "Год выпуска",
    "required": true,
    "options": [
     {
      "key": "2026",
      "value": "2026"
     },
     {
      "key": "2025",
      "value": "2025"
     },
     {
      "key": "2024",
      "value": "2024"
     },
     {
      "key": "2023",
      "value": "2023"
     },
     {
      "key": "2022",
      "value": "2022"
     },
     {
      "key": "2021",
      "value": "2021"
     },
     {
      "key": "2020",
      "value": "2020"
     },
     {
      "key": "2019",
      "value": "2019"
     },
     {
      "key": "2018",
      "value": "2018"
     },
     {
      "key": "2017",
      "value": "2017"
     },
     {
      "key": "2016",
      "value": "2016"
     },
     {
      "key": "2015",
      "value": "2015"
     },
     {
      "key": "2014",
      "value": "2014"
     },
     {
      "key": "2013",
      "value": "2013"
     },
     {
      "key": "2012",
      "value": "2012"
     },
     {
      "key": "2011",
      "value": "2011"
     },
     {
      "key": "2010",
      "value": "2010"
     },
     {
      "key": "2009",
      "value": "2009"
     },
     {
      "key": "2008",
      "value": "2008"
     },
     {
      "key": "2007",
      "value": "2007"
     },
     {
      "key": "2006",
      "value": "2006"
     },
     {
      "key": "2005",
      "value": "2005"
     },
     {
      "key": "2004",
      "value": "2004"
     },
     {
      "key": "2003",
      "value": "2003"
     },
     {
      "key": "2002",
      "value": "2002"
     },
     {
      "key": "2001",
      "value": "2001"
     },
     {
      "key": "2000",
      "value": "2000"
     },
     {
      "key": "1999",
      "value": "1999"
     },
     {
      "key": "1998",
      "value": "1998"
     },
     {
      "key": "1997",
      "value": "1997"
     },
     {
      "key": "1996",
      "value": "1996"
     },
     {
      "key": "1995",
      "value": "1995"
     },
     {
      "key": "1994",
      "value": "1994"
     },
     {
      "key": "1993",
      "value": "1993"
     },
     {
      "key": "1992",
      "value": "1992"
     },
     {
      "key": "1991",
      "value": "1991"
     },
     {
      "key": "1990",
      "value": "1990"
     },
     {
      "key": "1989",
      "value": "1989"
     },
     {
      "key": "1988",
      "value": "1988"
     },
     {
      "key": "1987",
      "value": "1987"
     },
     {
      "key": "1986",
      "value": "1986"
     },
     {
      "key": "1985",
      "value": "1985"
     },
     {
      "key": "1984",
      "value": "1984"
     },
     {
      "key": "1983",
      "value": "1983"
     },
     {
      "key": "1982",
      "value": "1982"
     },
     {
      "key": "1981",
      "value": "1981"
     },
     {
      "key": "1980",
      "value": "1980"
     },
     {
      "key": "1979",
      "value": "1979"
     },
     {
      "key": "1978",
      "value": "1978"
     },
     {
      "key": "1977",
      "value": "1977"
     },
     {
      "key": "1976",
      "value": "1976"
     },
     {
      "key": "1975",
      "value": "1975"
     },
     {
      "key": "1974",
      "value": "1974"
     },
     {
      "key": "1973",
      "value": "1973"
     },
     {
      "key": "1972",
      "value": "1972"
     },
     {
      "key": "1971",
      "value": "1971"
     },
     {
      "key": "1970",
      "value": "1970"
     },
     {
      "key": "1969",
      "value": "1969"
     },
     {
      "key": "1968",
      "value": "1968"
     },
     {
      "key": "1967",
      "value": "1967"
     },
     {
      "key": "1966",
      "value": "1966"
     },
     {
      "key": "1965",
      "value": "1965"
     },
     {
      "key": "1964",
      "value": "1964"
     },
     {
      "key": "1963",
      "value": "1963"
     },
     {
      "key": "1962",
      "value": "1962"
     },
     {
      "key": "1961",
      "value": "1961"
     },
     {
      "key": "1960",
      "value": "1960"
     },
     {
      "key": "1959",
      "value": "1959"
     },
     {
      "key": "1958",
      "value": "1958"
     },
     {
      "key": "1957",
      "value": "1957"
     },
     {
      "key": "1956",
      "value": "1956"
     },
     {
      "key": "1955",
      "value": "1955"
     },
     {
      "key": "1954",
      "value": "1954"
     },
     {
      "key": "1953",
      "value": "1953"
     },
     {
      "key": "1952",
      "value": "1952"
     },
     {
      "key": "1951",
      "value": "1951"
     },
     {
      "key": "1950",
      "value": "1950"
     }
    ]
   }
  ]
 },
 "3287": {
  "path": "Все для дома / Товары для праздников / Костюмы",
  "features": []
 },
 "3294": {
  "path": "Одежда и личные вещи / Мужская одежда / Одежда для дома",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3295": {
  "path": "Телефоны и связь / Запчасти и инструменты для телефонов",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": false,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Запчасти"
     },
     {
      "key": "20",
      "value": "Инструменты"
     }
    ]
   }
  ]
 },
 "3300": {
  "path": "Одежда и личные вещи / Парфюмерия и косметика / Декоративная косметика",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3302": {
  "path": "Одежда и личные вещи / Парфюмерия и косметика / Мужская парфюмерия",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3303": {
  "path": "Одежда и личные вещи / Парфюмерия и косметика / Средства личной гигиены",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3308": {
  "path": "Детский мир / Товары для детского купания",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Бассейны детские"
     },
     {
      "key": "20",
      "value": "Горки, сиденья для ванн"
     },
     {
      "key": "30",
      "value": "Детские ванночки"
     },
     {
      "key": "40",
      "value": "Игрушки для ванной"
     },
     {
      "key": "50",
      "value": "Круги, рукава, жилеты для купания"
     },
     {
      "key": "60",
      "value": "Наборы для купания"
     },
     {
      "key": "70",
      "value": "Полотенца, губки, мочалки"
     },
     {
      "key": "80",
      "value": "Шампуни, гели, пасты"
     }
    ]
   }
  ]
 },
 "3309": {
  "path": "Детский мир / Детская обувь / Для мальчиков",
  "features": [
   {
    "slug": "razmer",
    "name": "Размер",
    "required": true,
    "options": [
     {
      "key": "14",
      "value": "14"
     },
     {
      "key": "15",
      "value": "15"
     },
     {
      "key": "16",
      "value": "16"
     },
     {
      "key": "17",
      "value": "17"
     },
     {
      "key": "18",
      "value": "18"
     },
     {
      "key": "19",
      "value": "19"
     },
     {
      "key": "20",
      "value": "20"
     },
     {
      "key": "21",
      "value": "21"
     },
     {
      "key": "22",
      "value": "22"
     },
     {
      "key": "23",
      "value": "23"
     },
     {
      "key": "24",
      "value": "24"
     },
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "39",
      "value": "39"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "41",
      "value": "41"
     },
     {
      "key": "42",
      "value": "42"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid-obuvi",
    "name": "Вид обуви",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Летняя"
     },
     {
      "key": "20",
      "value": "Зимняя"
     },
     {
      "key": "30",
      "value": "Демисезонная"
     }
    ]
   }
  ]
 },
 "3310": {
  "path": "Детский мир / Детская обувь / Для девочек",
  "features": [
   {
    "slug": "razmer",
    "name": "Размер",
    "required": true,
    "options": [
     {
      "key": "14",
      "value": "14"
     },
     {
      "key": "15",
      "value": "15"
     },
     {
      "key": "16",
      "value": "16"
     },
     {
      "key": "17",
      "value": "17"
     },
     {
      "key": "18",
      "value": "18"
     },
     {
      "key": "19",
      "value": "19"
     },
     {
      "key": "20",
      "value": "20"
     },
     {
      "key": "21",
      "value": "21"
     },
     {
      "key": "22",
      "value": "22"
     },
     {
      "key": "23",
      "value": "23"
     },
     {
      "key": "24",
      "value": "24"
     },
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "39",
      "value": "39"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "41",
      "value": "41"
     },
     {
      "key": "42",
      "value": "42"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid-obuvi",
    "name": "Вид обуви",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Летняя"
     },
     {
      "key": "20",
      "value": "Зимняя"
     },
     {
      "key": "30",
      "value": "Демисезонная"
     }
    ]
   }
  ]
 },
 "3311": {
  "path": "Детский мир / Постельные принадлежности",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3350": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 11",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Purple"
     },
     {
      "key": "20",
      "value": "Green"
     },
     {
      "key": "30",
      "value": "White"
     },
     {
      "key": "40",
      "value": "Black"
     },
     {
      "key": "50",
      "value": "Yellow"
     },
     {
      "key": "60",
      "value": "Product Red"
     }
    ]
   }
  ]
 },
 "3351": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 11 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     },
     {
      "key": "30",
      "value": "Gold"
     },
     {
      "key": "40",
      "value": "Midnight Green"
     }
    ]
   }
  ]
 },
 "3353": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 11 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Space Grey"
     },
     {
      "key": "30",
      "value": "Gold"
     },
     {
      "key": "40",
      "value": "Midnight Green"
     }
    ]
   }
  ]
 },
 "3359": {
  "path": "Строительство, сырье и ремонт / Ручной инструмент",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Ключи гаечные, разводные"
     },
     {
      "key": "20",
      "value": "Ломики"
     },
     {
      "key": "30",
      "value": "Молотки, киянки"
     },
     {
      "key": "40",
      "value": "Наборы инструментов"
     },
     {
      "key": "50",
      "value": "Ножницы по металлу"
     },
     {
      "key": "60",
      "value": "Отвертки"
     },
     {
      "key": "70",
      "value": "Пассатижи, плоскогубцы, кусачки"
     },
     {
      "key": "80",
      "value": "Рубанки"
     },
     {
      "key": "90",
      "value": "Рулетки"
     },
     {
      "key": "100",
      "value": "Тиски"
     },
     {
      "key": "110",
      "value": "Уровни"
     },
     {
      "key": "120",
      "value": "Шпатели"
     },
     {
      "key": "130",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3362": {
  "path": "Одежда и личные вещи / Мужская одежда / Кофты",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3365": {
  "path": "Одежда и личные вещи / Женская одежда / Футболки",
  "features": [
   {
    "slug": "razmer-odejdy",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "25",
      "value": "25"
     },
     {
      "key": "26",
      "value": "26"
     },
     {
      "key": "27",
      "value": "27"
     },
     {
      "key": "28",
      "value": "28"
     },
     {
      "key": "29",
      "value": "29"
     },
     {
      "key": "30",
      "value": "30"
     },
     {
      "key": "31",
      "value": "31"
     },
     {
      "key": "32",
      "value": "32"
     },
     {
      "key": "33",
      "value": "33"
     },
     {
      "key": "34",
      "value": "34"
     },
     {
      "key": "35",
      "value": "35"
     },
     {
      "key": "36",
      "value": "36"
     },
     {
      "key": "37",
      "value": "37"
     },
     {
      "key": "38",
      "value": "38"
     },
     {
      "key": "40",
      "value": "40"
     },
     {
      "key": "11",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54"
     },
     {
      "key": "7",
      "value": "56"
     },
     {
      "key": "8",
      "value": "58"
     },
     {
      "key": "9",
      "value": "60"
     },
     {
      "key": "41",
      "value": "XXS"
     },
     {
      "key": "42",
      "value": "XS"
     },
     {
      "key": "43",
      "value": "S"
     },
     {
      "key": "44",
      "value": "M"
     },
     {
      "key": "45",
      "value": "L"
     },
     {
      "key": "46",
      "value": "XL"
     },
     {
      "key": "47",
      "value": "XXL"
     },
     {
      "key": "48",
      "value": "XXXL"
     },
     {
      "key": "60",
      "value": "XXXXL"
     },
     {
      "key": "70",
      "value": "XXXXXL"
     },
     {
      "key": "49",
      "value": "BXL"
     },
     {
      "key": "50",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3372": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 12",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "White"
     },
     {
      "key": "30",
      "value": "Blue"
     },
     {
      "key": "40",
      "value": "Green"
     },
     {
      "key": "50",
      "value": "Product Red"
     },
     {
      "key": "60",
      "value": "Purple"
     }
    ]
   }
  ]
 },
 "3373": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 12 mini",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "White"
     },
     {
      "key": "30",
      "value": "Blue"
     },
     {
      "key": "40",
      "value": "Green"
     },
     {
      "key": "50",
      "value": "Product Red"
     },
     {
      "key": "60",
      "value": "Purple"
     }
    ]
   }
  ]
 },
 "3374": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 12 pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Gold"
     },
     {
      "key": "20",
      "value": "Pacific Blue"
     },
     {
      "key": "30",
      "value": "Silver"
     },
     {
      "key": "40",
      "value": "Graphite"
     }
    ]
   }
  ]
 },
 "3375": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 12 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Gold"
     },
     {
      "key": "20",
      "value": "Pacific Blue"
     },
     {
      "key": "30",
      "value": "Silver"
     },
     {
      "key": "40",
      "value": "Graphite"
     }
    ]
   }
  ]
 },
 "3376": {
  "path": "Транспорт / Запчасти и принадлежности / Гос. номера",
  "features": [
   {
    "slug": "nomer",
    "name": "Номер",
    "required": true,
    "options": []
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3379": {
  "path": "Животные и растения / Садовые растения",
  "features": []
 },
 "3380": {
  "path": "Все для дома / Мебель / Матрасы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3382": {
  "path": "Электроника и бытовая техника / Климатическая техника / Обогреватели, радиаторы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3383": {
  "path": "Электроника и бытовая техника / Климатическая техника / Вентиляторы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3384": {
  "path": "Электроника и бытовая техника / Климатическая техника / Очистители, увлажнители воздуха",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3385": {
  "path": "Транспорт / Запчасти и принадлежности / Автомасла и автохимия",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3386": {
  "path": "Все для бизнеса / Бизнес на продажу / Автосервисы, автомойки, шиномонтаж",
  "features": []
 },
 "3387": {
  "path": "Все для бизнеса / Бизнес на продажу / Интернет, продажа доменов, сайтов",
  "features": []
 },
 "3388": {
  "path": "Все для бизнеса / Бизнес на продажу / Кафе, рестораны, общепит",
  "features": []
 },
 "3389": {
  "path": "Все для бизнеса / Бизнес на продажу / Производство, фабрики",
  "features": []
 },
 "3390": {
  "path": "Все для бизнеса / Бизнес на продажу / Торговля, магазины",
  "features": []
 },
 "3392": {
  "path": "Все для бизнеса / Бизнес на продажу / Другое",
  "features": []
 },
 "3412": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 13",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Pink"
     },
     {
      "key": "20",
      "value": "Blue"
     },
     {
      "key": "30",
      "value": "Midnight"
     },
     {
      "key": "40",
      "value": "Starlight"
     },
     {
      "key": "50",
      "value": "Product Red"
     },
     {
      "key": "60",
      "value": "Green"
     }
    ]
   }
  ]
 },
 "3413": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 13 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Graphite"
     },
     {
      "key": "20",
      "value": "Gold"
     },
     {
      "key": "30",
      "value": "Sierra Blue"
     },
     {
      "key": "40",
      "value": "Silver"
     },
     {
      "key": "50",
      "value": "Alpine Green"
     }
    ]
   }
  ]
 },
 "3414": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 13 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Graphite"
     },
     {
      "key": "20",
      "value": "Gold"
     },
     {
      "key": "30",
      "value": "Sierra Blue"
     },
     {
      "key": "40",
      "value": "Silver"
     },
     {
      "key": "50",
      "value": "Alpine Green"
     }
    ]
   }
  ]
 },
 "3415": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 13 mini",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Pink"
     },
     {
      "key": "20",
      "value": "Blue"
     },
     {
      "key": "30",
      "value": "Midnight"
     },
     {
      "key": "40",
      "value": "Starlight"
     },
     {
      "key": "50",
      "value": "Product Red"
     },
     {
      "key": "60",
      "value": "Green"
     }
    ]
   }
  ]
 },
 "3434": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 14",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Purple"
     },
     {
      "key": "20",
      "value": "Midnight"
     },
     {
      "key": "30",
      "value": "Starlight"
     },
     {
      "key": "40",
      "value": "Blue"
     },
     {
      "key": "50",
      "value": "Product Red"
     }
    ]
   }
  ]
 },
 "3435": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 14 Plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Purple"
     },
     {
      "key": "20",
      "value": "Midnight"
     },
     {
      "key": "30",
      "value": "Starlight"
     },
     {
      "key": "40",
      "value": "Blue"
     },
     {
      "key": "50",
      "value": "Product Red"
     }
    ]
   }
  ]
 },
 "3436": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 14 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Deep Purple"
     },
     {
      "key": "20",
      "value": "Gold"
     },
     {
      "key": "30",
      "value": "Silver"
     },
     {
      "key": "40",
      "value": "Space Black"
     }
    ]
   }
  ]
 },
 "3437": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 14 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Deep Purple"
     },
     {
      "key": "20",
      "value": "Gold"
     },
     {
      "key": "30",
      "value": "Silver"
     },
     {
      "key": "40",
      "value": "Space Black"
     }
    ]
   }
  ]
 },
 "3441": {
  "path": "Все для дома / Мебель / Мебель для спальни / Cпальные гарнитуры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3442": {
  "path": "Все для дома / Мебель / Мебель для спальни / Кровати",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3443": {
  "path": "Все для дома / Мебель / Мебель для спальни / Шкафы, шифоньеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3444": {
  "path": "Все для дома / Мебель / Мебель для спальни / Трюмо, тумбочки, зеркала",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3445": {
  "path": "Все для дома / Мебель / Мебель для спальни / Cундуки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3446": {
  "path": "Все для дома / Мебель / Мебель для спальни / Другое",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3447": {
  "path": "Все для дома / Текстиль и интерьер / Светильники",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Люстры"
     },
     {
      "key": "20",
      "value": "Напольные лампы, светильники"
     },
     {
      "key": "30",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3448": {
  "path": "Все для дома / Текстиль и интерьер / Текстиль",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Скатерти, дастарханы"
     },
     {
      "key": "20",
      "value": "Постельные принадлежности"
     },
     {
      "key": "30",
      "value": "Курпачи"
     },
     {
      "key": "40",
      "value": "Ковры"
     },
     {
      "key": "50",
      "value": "Полотенца, банные наборы"
     },
     {
      "key": "60",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3449": {
  "path": "Все для дома / Текстиль и интерьер / Декор окон",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Шторы, занавески"
     },
     {
      "key": "20",
      "value": "Жалюзи"
     },
     {
      "key": "30",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3450": {
  "path": "Все для дома / Текстиль и интерьер / Интерьер",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Вазы"
     },
     {
      "key": "20",
      "value": "Картины, постеры"
     },
     {
      "key": "30",
      "value": "Статуэтки, фигурки, сувениры"
     },
     {
      "key": "40",
      "value": "Фотоальбомы, рамки"
     },
     {
      "key": "50",
      "value": "Часы"
     },
     {
      "key": "60",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3451": {
  "path": "Все для дома / Текстиль и интерьер / Жалюзи, декор окон на заказ",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Шторы, занавески"
     },
     {
      "key": "20",
      "value": "Жалюзи"
     },
     {
      "key": "30",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3452": {
  "path": "Все для дома / Мебель / Мебель для гостиной / Диваны и кресла",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3453": {
  "path": "Все для дома / Мебель / Мебель для гостиной / Столы, стулья",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3454": {
  "path": "Все для дома / Мебель / Мебель для гостиной / Шкафы, тумбочки, стенки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3455": {
  "path": "Все для дома / Мебель / Мебель для гостиной / Подставки для телевизоров",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3511": {
  "path": "Телефоны и связь / Мобильные телефоны / Realme",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3512": {
  "path": "Телефоны и связь / Мобильные телефоны / Inoi",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3513": {
  "path": "Телефоны и связь / Мобильные телефоны / Vivo",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3514": {
  "path": "Телефоны и связь / Мобильные телефоны / Tecno",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3515": {
  "path": "Телефоны и связь / Мобильные телефоны / BQ",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3531": {
  "path": "Все для бизнеса / Бизнес на продажу / Развлекательные аттракционы",
  "features": []
 },
 "3532": {
  "path": "Все для бизнеса / Бизнес на продажу / Фермы, сады",
  "features": []
 },
 "3538": {
  "path": "Все для бизнеса / Оборудование / Оборудование для развлекательных аттракционов и парков",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новое"
     }
    ]
   }
  ]
 },
 "3559": {
  "path": "Транспорт / Коммерческий транспорт / Легкий коммерческий транспорт",
  "features": [
   {
    "slug": "god-vyipuska",
    "name": "Год выпуска",
    "required": true,
    "options": [
     {
      "key": "2026",
      "value": "2026"
     },
     {
      "key": "2025",
      "value": "2025"
     },
     {
      "key": "2024",
      "value": "2024"
     },
     {
      "key": "2023",
      "value": "2023"
     },
     {
      "key": "2022",
      "value": "2022"
     },
     {
      "key": "2021",
      "value": "2021"
     },
     {
      "key": "2020",
      "value": "2020"
     },
     {
      "key": "2019",
      "value": "2019"
     },
     {
      "key": "2018",
      "value": "2018"
     },
     {
      "key": "2017",
      "value": "2017"
     },
     {
      "key": "2016",
      "value": "2016"
     },
     {
      "key": "2015",
      "value": "2015"
     },
     {
      "key": "2014",
      "value": "2014"
     },
     {
      "key": "2013",
      "value": "2013"
     },
     {
      "key": "2012",
      "value": "2012"
     },
     {
      "key": "2011",
      "value": "2011"
     },
     {
      "key": "2010",
      "value": "2010"
     },
     {
      "key": "2009",
      "value": "2009"
     },
     {
      "key": "2008",
      "value": "2008"
     },
     {
      "key": "2007",
      "value": "2007"
     },
     {
      "key": "2006",
      "value": "2006"
     },
     {
      "key": "2005",
      "value": "2005"
     },
     {
      "key": "2004",
      "value": "2004"
     },
     {
      "key": "2003",
      "value": "2003"
     },
     {
      "key": "2002",
      "value": "2002"
     },
     {
      "key": "2001",
      "value": "2001"
     },
     {
      "key": "2000",
      "value": "2000"
     },
     {
      "key": "1999",
      "value": "1999"
     },
     {
      "key": "1998",
      "value": "1998"
     },
     {
      "key": "1997",
      "value": "1997"
     },
     {
      "key": "1996",
      "value": "1996"
     },
     {
      "key": "1995",
      "value": "1995"
     },
     {
      "key": "1994",
      "value": "1994"
     },
     {
      "key": "1993",
      "value": "1993"
     },
     {
      "key": "1992",
      "value": "1992"
     },
     {
      "key": "1991",
      "value": "1991"
     },
     {
      "key": "1990",
      "value": "1990"
     },
     {
      "key": "1989",
      "value": "1989"
     },
     {
      "key": "1988",
      "value": "1988"
     },
     {
      "key": "1987",
      "value": "1987"
     },
     {
      "key": "1986",
      "value": "1986"
     },
     {
      "key": "1985",
      "value": "1985"
     },
     {
      "key": "1984",
      "value": "1984"
     },
     {
      "key": "1983",
      "value": "1983"
     },
     {
      "key": "1982",
      "value": "1982"
     },
     {
      "key": "1981",
      "value": "1981"
     },
     {
      "key": "1980",
      "value": "1980"
     },
     {
      "key": "1979",
      "value": "1979"
     },
     {
      "key": "1978",
      "value": "1978"
     },
     {
      "key": "1977",
      "value": "1977"
     },
     {
      "key": "1976",
      "value": "1976"
     },
     {
      "key": "1975",
      "value": "1975"
     },
     {
      "key": "1974",
      "value": "1974"
     },
     {
      "key": "1973",
      "value": "1973"
     },
     {
      "key": "1972",
      "value": "1972"
     },
     {
      "key": "1971",
      "value": "1971"
     },
     {
      "key": "1970",
      "value": "1970"
     },
     {
      "key": "1969",
      "value": "1969"
     },
     {
      "key": "1968",
      "value": "1968"
     },
     {
      "key": "1967",
      "value": "1967"
     },
     {
      "key": "1966",
      "value": "1966"
     },
     {
      "key": "1965",
      "value": "1965"
     },
     {
      "key": "1964",
      "value": "1964"
     },
     {
      "key": "1963",
      "value": "1963"
     },
     {
      "key": "1962",
      "value": "1962"
     },
     {
      "key": "1961",
      "value": "1961"
     },
     {
      "key": "1960",
      "value": "1960"
     },
     {
      "key": "1959",
      "value": "1959"
     },
     {
      "key": "1958",
      "value": "1958"
     },
     {
      "key": "1957",
      "value": "1957"
     },
     {
      "key": "1956",
      "value": "1956"
     },
     {
      "key": "1955",
      "value": "1955"
     },
     {
      "key": "1954",
      "value": "1954"
     },
     {
      "key": "1953",
      "value": "1953"
     },
     {
      "key": "1952",
      "value": "1952"
     },
     {
      "key": "1951",
      "value": "1951"
     },
     {
      "key": "1950",
      "value": "1950"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Бортовой автомобиль"
     },
     {
      "key": "20",
      "value": "Фургон"
     },
     {
      "key": "30",
      "value": "Минивэн"
     }
    ]
   }
  ]
 },
 "3710": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 15",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "Blue"
     },
     {
      "key": "30",
      "value": "Green"
     },
     {
      "key": "40",
      "value": "Pink"
     },
     {
      "key": "50",
      "value": "Yellow"
     }
    ]
   }
  ]
 },
 "3711": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 15 Plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "Blue"
     },
     {
      "key": "30",
      "value": "Green"
     },
     {
      "key": "40",
      "value": "Pink"
     },
     {
      "key": "50",
      "value": "Yellow"
     }
    ]
   }
  ]
 },
 "3712": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 15 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Black Titanium"
     },
     {
      "key": "20",
      "value": "Blue Titanium"
     },
     {
      "key": "30",
      "value": "Natural Titanium"
     },
     {
      "key": "40",
      "value": "White Titanium"
     }
    ]
   }
  ]
 },
 "3713": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 15 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": false,
    "options": [
     {
      "key": "10",
      "value": "Black Titanium"
     },
     {
      "key": "20",
      "value": "Blue Titanium"
     },
     {
      "key": "30",
      "value": "Natural Titanium"
     },
     {
      "key": "40",
      "value": "White Titanium"
     }
    ]
   }
  ]
 },
 "3714": {
  "path": "Транспорт / Мото транспорт / Мотоциклы",
  "features": [
   {
    "slug": "god-vyipuska",
    "name": "Год выпуска",
    "required": true,
    "options": [
     {
      "key": "2026",
      "value": "2026"
     },
     {
      "key": "2025",
      "value": "2025"
     },
     {
      "key": "2024",
      "value": "2024"
     },
     {
      "key": "2023",
      "value": "2023"
     },
     {
      "key": "2022",
      "value": "2022"
     },
     {
      "key": "2021",
      "value": "2021"
     },
     {
      "key": "2020",
      "value": "2020"
     },
     {
      "key": "2019",
      "value": "2019"
     },
     {
      "key": "2018",
      "value": "2018"
     },
     {
      "key": "2017",
      "value": "2017"
     },
     {
      "key": "2016",
      "value": "2016"
     },
     {
      "key": "2015",
      "value": "2015"
     },
     {
      "key": "2014",
      "value": "2014"
     },
     {
      "key": "2013",
      "value": "2013"
     },
     {
      "key": "2012",
      "value": "2012"
     },
     {
      "key": "2011",
      "value": "2011"
     },
     {
      "key": "2010",
      "value": "2010"
     },
     {
      "key": "2009",
      "value": "2009"
     },
     {
      "key": "2008",
      "value": "2008"
     },
     {
      "key": "2007",
      "value": "2007"
     },
     {
      "key": "2006",
      "value": "2006"
     },
     {
      "key": "2005",
      "value": "2005"
     },
     {
      "key": "2004",
      "value": "2004"
     },
     {
      "key": "2003",
      "value": "2003"
     },
     {
      "key": "2002",
      "value": "2002"
     },
     {
      "key": "2001",
      "value": "2001"
     },
     {
      "key": "2000",
      "value": "2000"
     },
     {
      "key": "1995",
      "value": "1995"
     },
     {
      "key": "1990",
      "value": "1990"
     },
     {
      "key": "1980",
      "value": "1980"
     },
     {
      "key": "1950",
      "value": "1950"
     }
    ]
   },
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "BMW"
     },
     {
      "key": "130",
      "value": "Ducati"
     },
     {
      "key": "20",
      "value": "Harley Davidson"
     },
     {
      "key": "30",
      "value": "Honda"
     },
     {
      "key": "40",
      "value": "Jonway"
     },
     {
      "key": "50",
      "value": "Kawasaki"
     },
     {
      "key": "60",
      "value": "Suzuki"
     },
     {
      "key": "70",
      "value": "Yamaha"
     },
     {
      "key": "80",
      "value": "Восход"
     },
     {
      "key": "90",
      "value": "ИЖ"
     },
     {
      "key": "100",
      "value": "Урал"
     },
     {
      "key": "110",
      "value": "Ява"
     },
     {
      "key": "120",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "obem-dvigatelya-sm-kub",
    "name": "Объем (куб. см.)",
    "required": false,
    "options": [
     {
      "key": "50",
      "value": "50 см³"
     },
     {
      "key": "100",
      "value": "100 см³"
     },
     {
      "key": "150",
      "value": "150 см³"
     },
     {
      "key": "250",
      "value": "250 см³"
     },
     {
      "key": "500",
      "value": "500 см³"
     },
     {
      "key": "750",
      "value": "750 см³"
     },
     {
      "key": "1000",
      "value": "1000 см³"
     },
     {
      "key": "1300",
      "value": "1000-1300 см³"
     },
     {
      "key": "1350",
      "value": ">1300 см³"
     },
     {
      "key": "1400",
      "value": "Электрический"
     }
    ]
   },
   {
    "slug": "probeg",
    "name": "Пробег",
    "required": false,
    "options": [
     {
      "key": "1000",
      "value": "1 000 км."
     },
     {
      "key": "2500",
      "value": "2 500 км."
     },
     {
      "key": "5000",
      "value": "5 000 км."
     },
     {
      "key": "7500",
      "value": "7 500 км."
     },
     {
      "key": "10000",
      "value": "10 000 км."
     },
     {
      "key": "15000",
      "value": "15 000 км."
     },
     {
      "key": "20000",
      "value": "20 000 км."
     },
     {
      "key": "30000",
      "value": "30 000 км."
     }
    ]
   }
  ]
 },
 "3715": {
  "path": "Транспорт / Мото транспорт / Мопеды, скутеры",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "BMW"
     },
     {
      "key": "130",
      "value": "Ducati"
     },
     {
      "key": "20",
      "value": "Harley Davidson"
     },
     {
      "key": "30",
      "value": "Honda"
     },
     {
      "key": "40",
      "value": "Jonway"
     },
     {
      "key": "50",
      "value": "Kawasaki"
     },
     {
      "key": "60",
      "value": "Suzuki"
     },
     {
      "key": "70",
      "value": "Yamaha"
     },
     {
      "key": "80",
      "value": "Восход"
     },
     {
      "key": "90",
      "value": "ИЖ"
     },
     {
      "key": "100",
      "value": "Урал"
     },
     {
      "key": "110",
      "value": "Ява"
     },
     {
      "key": "120",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "obem-dvigatelya-sm-kub",
    "name": "Объем (куб. см.)",
    "required": false,
    "options": [
     {
      "key": "50",
      "value": "50 см³"
     },
     {
      "key": "100",
      "value": "100 см³"
     },
     {
      "key": "150",
      "value": "150 см³"
     },
     {
      "key": "250",
      "value": "250 см³"
     },
     {
      "key": "500",
      "value": "500 см³"
     },
     {
      "key": "750",
      "value": "750 см³"
     },
     {
      "key": "1000",
      "value": "1000 см³"
     },
     {
      "key": "1300",
      "value": "1000-1300 см³"
     },
     {
      "key": "1350",
      "value": ">1300 см³"
     },
     {
      "key": "1400",
      "value": "Электрический"
     }
    ]
   },
   {
    "slug": "probeg",
    "name": "Пробег",
    "required": false,
    "options": [
     {
      "key": "1000",
      "value": "1 000 км."
     },
     {
      "key": "2500",
      "value": "2 500 км."
     },
     {
      "key": "5000",
      "value": "5 000 км."
     },
     {
      "key": "7500",
      "value": "7 500 км."
     },
     {
      "key": "10000",
      "value": "10 000 км."
     },
     {
      "key": "15000",
      "value": "15 000 км."
     },
     {
      "key": "20000",
      "value": "20 000 км."
     },
     {
      "key": "30000",
      "value": "30 000 км."
     }
    ]
   },
   {
    "slug": "vid-topliva",
    "name": "Вид топлива",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Бензин"
     },
     {
      "key": "20",
      "value": "Электричество"
     }
    ]
   }
  ]
 },
 "3716": {
  "path": "Транспорт / Мото транспорт / Квадроциклы",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "BMW"
     },
     {
      "key": "130",
      "value": "Ducati"
     },
     {
      "key": "20",
      "value": "Harley Davidson"
     },
     {
      "key": "30",
      "value": "Honda"
     },
     {
      "key": "40",
      "value": "Jonway"
     },
     {
      "key": "50",
      "value": "Kawasaki"
     },
     {
      "key": "60",
      "value": "Suzuki"
     },
     {
      "key": "70",
      "value": "Yamaha"
     },
     {
      "key": "80",
      "value": "Восход"
     },
     {
      "key": "90",
      "value": "ИЖ"
     },
     {
      "key": "100",
      "value": "Урал"
     },
     {
      "key": "110",
      "value": "Ява"
     },
     {
      "key": "120",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "obem-dvigatelya-sm-kub",
    "name": "Объем (куб. см.)",
    "required": false,
    "options": [
     {
      "key": "50",
      "value": "50 см³"
     },
     {
      "key": "100",
      "value": "100 см³"
     },
     {
      "key": "150",
      "value": "150 см³"
     },
     {
      "key": "250",
      "value": "250 см³"
     },
     {
      "key": "500",
      "value": "500 см³"
     },
     {
      "key": "750",
      "value": "750 см³"
     },
     {
      "key": "1000",
      "value": "1000 см³"
     },
     {
      "key": "1300",
      "value": "1000-1300 см³"
     },
     {
      "key": "1350",
      "value": ">1300 см³"
     },
     {
      "key": "1400",
      "value": "Электрический"
     }
    ]
   },
   {
    "slug": "probeg",
    "name": "Пробег",
    "required": false,
    "options": [
     {
      "key": "1000",
      "value": "1 000 км."
     },
     {
      "key": "2500",
      "value": "2 500 км."
     },
     {
      "key": "5000",
      "value": "5 000 км."
     },
     {
      "key": "7500",
      "value": "7 500 км."
     },
     {
      "key": "10000",
      "value": "10 000 км."
     },
     {
      "key": "15000",
      "value": "15 000 км."
     },
     {
      "key": "20000",
      "value": "20 000 км."
     },
     {
      "key": "30000",
      "value": "30 000 км."
     }
    ]
   }
  ]
 },
 "3717": {
  "path": "Транспорт / Мото транспорт / Грузовой мототранспорт",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "BMW"
     },
     {
      "key": "130",
      "value": "Ducati"
     },
     {
      "key": "20",
      "value": "Harley Davidson"
     },
     {
      "key": "30",
      "value": "Honda"
     },
     {
      "key": "40",
      "value": "Jonway"
     },
     {
      "key": "50",
      "value": "Kawasaki"
     },
     {
      "key": "60",
      "value": "Suzuki"
     },
     {
      "key": "70",
      "value": "Yamaha"
     },
     {
      "key": "80",
      "value": "Восход"
     },
     {
      "key": "90",
      "value": "ИЖ"
     },
     {
      "key": "100",
      "value": "Урал"
     },
     {
      "key": "110",
      "value": "Ява"
     },
     {
      "key": "120",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "obem-dvigatelya-sm-kub",
    "name": "Объем (куб. см.)",
    "required": false,
    "options": [
     {
      "key": "50",
      "value": "50 см³"
     },
     {
      "key": "100",
      "value": "100 см³"
     },
     {
      "key": "150",
      "value": "150 см³"
     },
     {
      "key": "250",
      "value": "250 см³"
     },
     {
      "key": "500",
      "value": "500 см³"
     },
     {
      "key": "750",
      "value": "750 см³"
     },
     {
      "key": "1000",
      "value": "1000 см³"
     },
     {
      "key": "1300",
      "value": "1000-1300 см³"
     },
     {
      "key": "1350",
      "value": ">1300 см³"
     },
     {
      "key": "1400",
      "value": "Электрический"
     }
    ]
   },
   {
    "slug": "probeg",
    "name": "Пробег",
    "required": false,
    "options": [
     {
      "key": "1000",
      "value": "1 000 км."
     },
     {
      "key": "2500",
      "value": "2 500 км."
     },
     {
      "key": "5000",
      "value": "5 000 км."
     },
     {
      "key": "7500",
      "value": "7 500 км."
     },
     {
      "key": "10000",
      "value": "10 000 км."
     },
     {
      "key": "15000",
      "value": "15 000 км."
     },
     {
      "key": "20000",
      "value": "20 000 км."
     },
     {
      "key": "30000",
      "value": "30 000 км."
     }
    ]
   }
  ]
 },
 "3718": {
  "path": "Транспорт / Мото транспорт / Другой мототранспорт",
  "features": [
   {
    "slug": "marka",
    "name": "Марка",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "BMW"
     },
     {
      "key": "130",
      "value": "Ducati"
     },
     {
      "key": "20",
      "value": "Harley Davidson"
     },
     {
      "key": "30",
      "value": "Honda"
     },
     {
      "key": "40",
      "value": "Jonway"
     },
     {
      "key": "50",
      "value": "Kawasaki"
     },
     {
      "key": "60",
      "value": "Suzuki"
     },
     {
      "key": "70",
      "value": "Yamaha"
     },
     {
      "key": "80",
      "value": "Восход"
     },
     {
      "key": "90",
      "value": "ИЖ"
     },
     {
      "key": "100",
      "value": "Урал"
     },
     {
      "key": "110",
      "value": "Ява"
     },
     {
      "key": "120",
      "value": "Другая"
     }
    ]
   },
   {
    "slug": "obem-dvigatelya-sm-kub",
    "name": "Объем (куб. см.)",
    "required": false,
    "options": [
     {
      "key": "50",
      "value": "50 см³"
     },
     {
      "key": "100",
      "value": "100 см³"
     },
     {
      "key": "150",
      "value": "150 см³"
     },
     {
      "key": "250",
      "value": "250 см³"
     },
     {
      "key": "500",
      "value": "500 см³"
     },
     {
      "key": "750",
      "value": "750 см³"
     },
     {
      "key": "1000",
      "value": "1000 см³"
     },
     {
      "key": "1300",
      "value": "1000-1300 см³"
     },
     {
      "key": "1350",
      "value": ">1300 см³"
     },
     {
      "key": "1400",
      "value": "Электрический"
     }
    ]
   },
   {
    "slug": "probeg",
    "name": "Пробег",
    "required": false,
    "options": [
     {
      "key": "1000",
      "value": "1 000 км."
     },
     {
      "key": "2500",
      "value": "2 500 км."
     },
     {
      "key": "5000",
      "value": "5 000 км."
     },
     {
      "key": "7500",
      "value": "7 500 км."
     },
     {
      "key": "10000",
      "value": "10 000 км."
     },
     {
      "key": "15000",
      "value": "15 000 км."
     },
     {
      "key": "20000",
      "value": "20 000 км."
     },
     {
      "key": "30000",
      "value": "30 000 км."
     }
    ]
   }
  ]
 },
 "3786": {
  "path": "Телефоны и связь / Мобильные телефоны / Infinix",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3787": {
  "path": "Телефоны и связь / Мобильные телефоны / Itel",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3793": {
  "path": "Все для дома / Мебель / Мебель для гостиной / Хонтахта",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3800": {
  "path": "Детский мир / Детская одежда / Коконы, переноски",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tipodejdi",
    "name": "Тип одежды",
    "required": true,
    "options": [
     {
      "key": "2",
      "value": "Для мальчиков"
     },
     {
      "key": "3",
      "value": "Для девочек"
     },
     {
      "key": "4",
      "value": "Для новорожденных"
     }
    ]
   }
  ]
 },
 "3801": {
  "path": "Детский мир / Детская мебель / Детский гарнитур",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3802": {
  "path": "Детский мир / Детская мебель / Кровати",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Детский манеж"
     },
     {
      "key": "20",
      "value": "Детская односпальная кровать"
     },
     {
      "key": "30",
      "value": "Детская двухъярусная кровать"
     },
     {
      "key": "40",
      "value": "Детская трехъярусная кровать"
     }
    ]
   }
  ]
 },
 "3803": {
  "path": "Детский мир / Детская мебель / Колыбели",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Колыбель"
     },
     {
      "key": "20",
      "value": "Электроколыбель"
     },
     {
      "key": "30",
      "value": "Национальная колыбель"
     }
    ]
   }
  ]
 },
 "3804": {
  "path": "Детский мир / Детская мебель / Шкафы, комоды, полки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Детский шифоньер"
     },
     {
      "key": "20",
      "value": "Детский комод"
     },
     {
      "key": "30",
      "value": "Детская полка"
     }
    ]
   }
  ]
 },
 "3805": {
  "path": "Детский мир / Детская мебель / Стулья для кормления",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3806": {
  "path": "Детский мир / Детская мебель / Парты, стулья",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3807": {
  "path": "Детский мир / Детская мебель / Шезлонги",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Шезлонг"
     },
     {
      "key": "20",
      "value": "Электрический шезлонг"
     }
    ]
   }
  ]
 },
 "3808": {
  "path": "Детский мир / Детские коляски, качели / Качели",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3809": {
  "path": "Детский мир / Детские коляски, качели / Коляски",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "2 в 1"
     },
     {
      "key": "20",
      "value": "3 в 1"
     },
     {
      "key": "30",
      "value": "Для двойни и тройни"
     },
     {
      "key": "40",
      "value": "Трость"
     },
     {
      "key": "50",
      "value": "Другие виды"
     },
     {
      "key": "60",
      "value": "Аксессуары"
     }
    ]
   }
  ]
 },
 "3810": {
  "path": "Детский мир / Детский транспорт / Детские велосипеды",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Двухколесные"
     },
     {
      "key": "20",
      "value": "Трехколесные"
     }
    ]
   }
  ]
 },
 "3811": {
  "path": "Детский мир / Детский транспорт / Детские машины",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Электромашины"
     },
     {
      "key": "20",
      "value": "Машины"
     }
    ]
   }
  ]
 },
 "3812": {
  "path": "Детский мир / Детский транспорт / Детские мотоциклы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3813": {
  "path": "Детский мир / Детский транспорт / Детские ролики, самокаты",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "vid",
    "name": "Вид",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Ролики"
     },
     {
      "key": "20",
      "value": "Самокаты, электросамокаты"
     }
    ]
   }
  ]
 },
 "3814": {
  "path": "Детский мир / Детский транспорт / Детские ходунки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3815": {
  "path": "Детский мир / Детский транспорт / Велоколяски",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3836": {
  "path": "Телефоны и связь / Мобильные телефоны / Nothing Phone",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3837": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Аксессуары для съемки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3838": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Геймпады, триггеры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3839": {
  "path": "Телефоны и связь / Аксессуары для телефонов / Держатели для телефонов",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3840": {
  "path": "Телефоны и связь / Мобильные телефоны / Xiaomi / Black Shark",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3841": {
  "path": "Телефоны и связь / Мобильные телефоны / Xiaomi / Mi",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3842": {
  "path": "Телефоны и связь / Мобильные телефоны / Xiaomi / POCO",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3843": {
  "path": "Телефоны и связь / Мобильные телефоны / Xiaomi / Qin",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3844": {
  "path": "Телефоны и связь / Мобильные телефоны / Xiaomi / Redmi",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3845": {
  "path": "Телефоны и связь / Мобильные телефоны / Xiaomi / Другое",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3854": {
  "path": "Все для дома / Мебель / Мебель для прихожей / Мягкая мебель для прихожей",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3855": {
  "path": "Все для дома / Мебель / Мебель для прихожей / Подставки, полки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3856": {
  "path": "Все для дома / Мебель / Мебель для прихожей / Шкафы, прихожие",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3857": {
  "path": "Все для дома / Мебель / Мебель для кухни / Кухонные гарнитуры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3858": {
  "path": "Все для дома / Мебель / Мебель для кухни / Мягкая мебель",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3859": {
  "path": "Все для дома / Мебель / Мебель для кухни / Столы, стулья",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3860": {
  "path": "Все для дома / Мебель / Мебель для кухни / Шкафы, тумбочки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3861": {
  "path": "Все для дома / Мебель / Офисная мебель / Кресла",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3862": {
  "path": "Все для дома / Мебель / Офисная мебель / Столы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3863": {
  "path": "Все для дома / Мебель / Офисная мебель / Шкафы, полки, тумбы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3864": {
  "path": "Все для дома / Мебель / Офисная мебель / Другое",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3865": {
  "path": "Все для дома / Мебель / Для сада и парка / Качели",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3866": {
  "path": "Все для дома / Мебель / Для сада и парка / Столы, стулья, скамейки",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3867": {
  "path": "Все для дома / Мебель / Для сада и парка / Тапчаны",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3868": {
  "path": "Все для дома / Мебель / Для сада и парка / Другое",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3879": {
  "path": "Все для дома / Посуда и кухонная утварь / Cервировка стола",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "60",
      "value": "Вазы для фруктов и конфет, менажницы"
     },
     {
      "key": "10",
      "value": "Косушки, тарелки"
     },
     {
      "key": "20",
      "value": "Чайники, пиалы, бокалы"
     },
     {
      "key": "30",
      "value": "Кувшины, графины"
     },
     {
      "key": "40",
      "value": "Наборы посуды"
     },
     {
      "key": "50",
      "value": "Столовые приборы"
     },
     {
      "key": "70",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3880": {
  "path": "Все для дома / Посуда и кухонная утварь / Приготовление пищи",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Грили, барбекю, товары для пикника"
     },
     {
      "key": "20",
      "value": "Казаны, сковородки, кастрюли"
     },
     {
      "key": "30",
      "value": "Кухонные приборы"
     },
     {
      "key": "40",
      "value": "Посуда и формы для выпечки"
     },
     {
      "key": "50",
      "value": "Разделочные доски"
     },
     {
      "key": "60",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3881": {
  "path": "Все для дома / Посуда и кухонная утварь / Хранение продуктов",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Банки, бидоны, бутылки"
     },
     {
      "key": "20",
      "value": "Контейнеры, ланч боксы"
     },
     {
      "key": "30",
      "value": "Другое"
     }
    ]
   }
  ]
 },
 "3882": {
  "path": "Все для дома / Посуда и кухонная утварь / Другое",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3883": {
  "path": "Одежда и личные вещи / Мужская одежда / Cпец. одежда",
  "features": [
   {
    "slug": "razmer-odejdy-muj",
    "name": "Размер одежды",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "28"
     },
     {
      "key": "11",
      "value": "29"
     },
     {
      "key": "12",
      "value": "30"
     },
     {
      "key": "13",
      "value": "31"
     },
     {
      "key": "14",
      "value": "32"
     },
     {
      "key": "15",
      "value": "33"
     },
     {
      "key": "16",
      "value": "34"
     },
     {
      "key": "17",
      "value": "35"
     },
     {
      "key": "18",
      "value": "36"
     },
     {
      "key": "19",
      "value": "37"
     },
     {
      "key": "20",
      "value": "38"
     },
     {
      "key": "21",
      "value": "39"
     },
     {
      "key": "22",
      "value": "40"
     },
     {
      "key": "23",
      "value": "41"
     },
     {
      "key": "24",
      "value": "42"
     },
     {
      "key": "1",
      "value": "44"
     },
     {
      "key": "2",
      "value": "46"
     },
     {
      "key": "3",
      "value": "48"
     },
     {
      "key": "4",
      "value": "50"
     },
     {
      "key": "5",
      "value": "52"
     },
     {
      "key": "6",
      "value": "54-56"
     },
     {
      "key": "7",
      "value": "58-60"
     },
     {
      "key": "25",
      "value": "XS"
     },
     {
      "key": "26",
      "value": "S"
     },
     {
      "key": "27",
      "value": "M"
     },
     {
      "key": "28",
      "value": "L"
     },
     {
      "key": "29",
      "value": "XL"
     },
     {
      "key": "30",
      "value": "XXL"
     },
     {
      "key": "31",
      "value": "XXXL"
     },
     {
      "key": "40",
      "value": "XXXXL"
     },
     {
      "key": "50",
      "value": "XXXXXL"
     },
     {
      "key": "32",
      "value": "Стандартный"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3884": {
  "path": "Одежда и личные вещи / Часы и украшения / Ювелирные изделия / Золото",
  "features": [
   {
    "slug": "material",
    "name": "Материал",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Золото"
     },
     {
      "key": "20",
      "value": "Серебро"
     },
     {
      "key": "30",
      "value": "Платина"
     },
     {
      "key": "40",
      "value": "Керамика"
     },
     {
      "key": "50",
      "value": "Ювелирная сталь"
     },
     {
      "key": "60",
      "value": "Прочее"
     }
    ]
   },
   {
    "slug": "proba",
    "name": "Проба",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "375"
     },
     {
      "key": "20",
      "value": "500"
     },
     {
      "key": "30",
      "value": "585"
     },
     {
      "key": "40",
      "value": "750"
     },
     {
      "key": "50",
      "value": "958"
     },
     {
      "key": "60",
      "value": "999"
     },
     {
      "key": "70",
      "value": "999,9"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3885": {
  "path": "Одежда и личные вещи / Часы и украшения / Ювелирные изделия / Серебро",
  "features": [
   {
    "slug": "material",
    "name": "Материал",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Золото"
     },
     {
      "key": "20",
      "value": "Серебро"
     },
     {
      "key": "30",
      "value": "Платина"
     },
     {
      "key": "40",
      "value": "Керамика"
     },
     {
      "key": "50",
      "value": "Ювелирная сталь"
     },
     {
      "key": "60",
      "value": "Прочее"
     }
    ]
   },
   {
    "slug": "proba",
    "name": "Проба",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "800"
     },
     {
      "key": "20",
      "value": "830"
     },
     {
      "key": "30",
      "value": "875"
     },
     {
      "key": "40",
      "value": "925"
     },
     {
      "key": "50",
      "value": "999"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3886": {
  "path": "Одежда и личные вещи / Часы и украшения / Ювелирные изделия / Платина",
  "features": [
   {
    "slug": "material",
    "name": "Материал",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Золото"
     },
     {
      "key": "20",
      "value": "Серебро"
     },
     {
      "key": "30",
      "value": "Платина"
     },
     {
      "key": "40",
      "value": "Керамика"
     },
     {
      "key": "50",
      "value": "Ювелирная сталь"
     },
     {
      "key": "60",
      "value": "Прочее"
     }
    ]
   },
   {
    "slug": "proba",
    "name": "Проба",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "850"
     },
     {
      "key": "20",
      "value": "900"
     },
     {
      "key": "30",
      "value": "950"
     },
     {
      "key": "40",
      "value": "990"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3887": {
  "path": "Одежда и личные вещи / Часы и украшения / Ювелирные изделия / Керамика",
  "features": [
   {
    "slug": "material",
    "name": "Материал",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Золото"
     },
     {
      "key": "20",
      "value": "Серебро"
     },
     {
      "key": "30",
      "value": "Платина"
     },
     {
      "key": "40",
      "value": "Керамика"
     },
     {
      "key": "50",
      "value": "Ювелирная сталь"
     },
     {
      "key": "60",
      "value": "Прочее"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3888": {
  "path": "Одежда и личные вещи / Часы и украшения / Ювелирные изделия / Ювелирная сталь",
  "features": [
   {
    "slug": "material",
    "name": "Материал",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Золото"
     },
     {
      "key": "20",
      "value": "Серебро"
     },
     {
      "key": "30",
      "value": "Платина"
     },
     {
      "key": "40",
      "value": "Керамика"
     },
     {
      "key": "50",
      "value": "Ювелирная сталь"
     },
     {
      "key": "60",
      "value": "Прочее"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3889": {
  "path": "Одежда и личные вещи / Часы и украшения / Ювелирные изделия / Прочее",
  "features": [
   {
    "slug": "material",
    "name": "Материал",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Золото"
     },
     {
      "key": "20",
      "value": "Серебро"
     },
     {
      "key": "30",
      "value": "Платина"
     },
     {
      "key": "40",
      "value": "Керамика"
     },
     {
      "key": "50",
      "value": "Ювелирная сталь"
     },
     {
      "key": "60",
      "value": "Прочее"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3914": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 16",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Teal"
     },
     {
      "key": "20",
      "value": "Pink"
     },
     {
      "key": "30",
      "value": "Black"
     },
     {
      "key": "40",
      "value": "White"
     },
     {
      "key": "50",
      "value": "Ultramarine"
     }
    ]
   }
  ]
 },
 "3915": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 16 Plus",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Teal"
     },
     {
      "key": "20",
      "value": "Pink"
     },
     {
      "key": "30",
      "value": "Black"
     },
     {
      "key": "40",
      "value": "White"
     },
     {
      "key": "50",
      "value": "Ultramarine"
     }
    ]
   }
  ]
 },
 "3916": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 16 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Black Titanium"
     },
     {
      "key": "20",
      "value": "White Titanium"
     },
     {
      "key": "30",
      "value": "Desert Titanium"
     },
     {
      "key": "40",
      "value": "Natural Titanium"
     }
    ]
   }
  ]
 },
 "3917": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 16 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Black Titanium"
     },
     {
      "key": "20",
      "value": "White Titanium"
     },
     {
      "key": "30",
      "value": "Desert Titanium"
     },
     {
      "key": "40",
      "value": "Natural Titanium"
     }
    ]
   }
  ]
 },
 "3927": {
  "path": "Все для дома / Мебель / Мебель для гостиной / Столы и стулья для молитвы",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3928": {
  "path": "Все для дома / Текстиль и интерьер / Курпа, лула, курпача",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Курпа"
     },
     {
      "key": "20",
      "value": "Курпача"
     },
     {
      "key": "30",
      "value": "Подушки"
     },
     {
      "key": "40",
      "value": "Материалы для пошива"
     }
    ]
   }
  ]
 },
 "3929": {
  "path": "Все для дома / Текстиль и интерьер / Ковры",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/У"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3930": {
  "path": "Одежда и личные вещи / Чемоданы, сумки, клатчи",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   },
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Чемоданы"
     },
     {
      "key": "20",
      "value": "Сумки"
     },
     {
      "key": "30",
      "value": "Клатчи, сумочки"
     },
     {
      "key": "40",
      "value": "Кошельки"
     }
    ]
   }
  ]
 },
 "3931": {
  "path": "Одежда и личные вещи / Ткани и материалы для пошива одежды",
  "features": [
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     }
    ]
   }
  ]
 },
 "3932": {
  "path": "Животные и растения / Пчёлы и инвентарь для пчеловодства",
  "features": [
   {
    "slug": "tip",
    "name": "Тип",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Пчелы, пчелиные пакеты"
     },
     {
      "key": "20",
      "value": "Ульи и комплектующие"
     },
     {
      "key": "30",
      "value": "Инвентарь для разведения пчёл, вагоны для пчел"
     }
    ]
   }
  ]
 },
 "3960": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 16e",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "3964": {
  "path": "Телефоны и связь / Мобильные телефоны / Novey",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "4086": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 17 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Cosmic Orange"
     },
     {
      "key": "30",
      "value": "Deep Blue"
     }
    ]
   }
  ]
 },
 "4087": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 17 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Silver"
     },
     {
      "key": "20",
      "value": "Cosmic Orange"
     },
     {
      "key": "30",
      "value": "Deep Blue"
     }
    ]
   }
  ]
 },
 "4088": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 17",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "White"
     },
     {
      "key": "30",
      "value": "Mist Blue"
     },
     {
      "key": "40",
      "value": "Sage"
     },
     {
      "key": "50",
      "value": "Lavender"
     }
    ]
   }
  ]
 },
 "4089": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone Air",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Space Black"
     },
     {
      "key": "20",
      "value": "Cloud White"
     },
     {
      "key": "30",
      "value": "Light Gold"
     },
     {
      "key": "40",
      "value": "Sky Blue"
     }
    ]
   }
  ]
 },
 "4182": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 18",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   }
  ]
 },
 "4183": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 18 Pro",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "Silver"
     },
     {
      "key": "30",
      "value": "Glacier"
     },
     {
      "key": "40",
      "value": "Burgundy"
     }
    ]
   }
  ]
 },
 "4184": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone 18 Pro Max",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Black"
     },
     {
      "key": "20",
      "value": "Silver"
     },
     {
      "key": "30",
      "value": "Glacier"
     },
     {
      "key": "40",
      "value": "Burgundy"
     }
    ]
   }
  ]
 },
 "4190": {
  "path": "Телефоны и связь / Мобильные телефоны / Apple / iPhone Duo",
  "features": [
   {
    "slug": "obem-pamyati",
    "name": "Встроенная память",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "4 gb"
     },
     {
      "key": "20",
      "value": "8 gb"
     },
     {
      "key": "30",
      "value": "16 gb"
     },
     {
      "key": "40",
      "value": "32 gb"
     },
     {
      "key": "50",
      "value": "64 gb"
     },
     {
      "key": "60",
      "value": "128 gb"
     },
     {
      "key": "70",
      "value": "256 gb"
     },
     {
      "key": "80",
      "value": "512 gb"
     },
     {
      "key": "90",
      "value": "1 tb"
     },
     {
      "key": "100",
      "value": "1.5 tb"
     },
     {
      "key": "110",
      "value": "2 tb"
     },
     {
      "key": "120",
      "value": "Нет встроенной памяти"
     }
    ]
   },
   {
    "slug": "sostoyanie",
    "name": "Состояние",
    "required": true,
    "options": [
     {
      "key": "1",
      "value": "Б/у"
     },
     {
      "key": "2",
      "value": "Новый"
     },
     {
      "key": "3",
      "value": "На запчасти"
     }
    ]
   },
   {
    "slug": "tsvet",
    "name": "Цвет",
    "required": true,
    "options": [
     {
      "key": "10",
      "value": "Night Sky"
     },
     {
      "key": "20",
      "value": "Star White"
     }
    ]
   }
  ]
 }
};
