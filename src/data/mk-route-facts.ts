import type { Route } from "@/data/routes";

export interface RouteFacts {
  duration: string;
  distance: string;
  thingsToDo: Record<string, string>;
  eatAndRest: { name: string; description: string }[];
  routeDetails: Route["routeDetails"];
}

/** Macedonian route facts. English stays on the route record. */
export const mkRouteFacts: Record<string, RouteFacts> = {
  "eastern-waterfalls-loop": {
    duration: "4–5 часа",
    distance: "~85 км",
    thingsToDo: {
      "kolesino-waterfall": "Застани под водопадот од 15 м и почувствувај ја маглата",
      "smolare-waterfall": "Искачи се до видиковецот за највисокиот водопад во Македонија",
      "vodoca-monastery": "Запали свеќа и седни во илјадагодишната тишина",
    },
    eatAndRest: [
      { name: "Селско кафуле кај Колешино", description: "Краток одмор со домашни пити и силно кафе" },
      { name: "Пастрмка кај Смоларе", description: "Свежа речна пастрмка на отворен оган" },
      { name: "Манастирски конак", description: "Едноставно освежување во мирни градини" },
    ],
    routeDetails: {
      elevation: "400–1.200 м (искачување 800 м)",
      roadCondition: "Асфалт со чакал кај водопадите",
      bestSeason: "Април до октомври",
      fuelStops: "Наполни во Струмица пред тргнување",
    },
  },
  "western-lakes-tour": {
    duration: "5–6 часа",
    distance: "~120 км",
    thingsToDo: {
      "galicica-pass": "Погледни ги двете езера од кафулето на превојот",
      "trpejca-beach": "Јади свежа пастрмка со нозете во езерото",
      "sv-naum-monastery": "Вози се со чамец до тиркизните извори",
    },
    eatAndRest: [
      { name: "Крајезерска таверна во Трпејца", description: "Свеж летник со поглед на езерото — резервирај на лето" },
      { name: "Кафуле на превојот Галичица", description: "Кафе и печива со поглед на двете езера" },
      { name: "Ресторан Свети Наум", description: "Традиционална кујна во манастирските градини" },
    ],
    routeDetails: {
      elevation: "695–1.568 м (искачување 873 м)",
      roadCondition: "Асфалт со чакал на врвот",
      bestSeason: "Мај до септември",
      fuelStops: "Наполни во Охрид пред искачувањето",
    },
  },
  "central-canyon-ride": {
    duration: "6–7 часа",
    distance: "~140 км",
    thingsToDo: {
      "matka-canyon": "Вози се со чамец во пештерата Врело",
      "markos-towers": "Искачи се до тврдината и слушни ги преданијата за Крале Марко",
    },
    eatAndRest: [
      { name: "Ресторан со поглед на кањонот Матка", description: "Печена пастрмка и кафе над зелената вода" },
      { name: "Центар на Прилеп", description: "Локални пекари со свеж бурек и ајран" },
      { name: "Селска кафана кај Маркови Кули", description: "Традиционална кафана со ладни пијалаци по искачувањето" },
    ],
    routeDetails: {
      elevation: "300–850 м (искачување 550 м)",
      roadCondition: "Добар асфалт по целата рута",
      bestSeason: "Цела година (зими избегнувај го искачувањето до Маркови Кули)",
      fuelStops: "Повеќе пумпи покрај главниот пат",
    },
  },
  "northern-mountain-pass": {
    duration: "4–5 часа",
    distance: "~95 км",
    thingsToDo: {
      "mavrovo-lake-loop": "Застани пред потопената црква што излегува од водата",
      "bistra-mountain-pass": "Помини ги дивите свиоци каде орлите кружат под патот",
    },
    eatAndRest: [
      { name: "Планинска куќа на Маврово", description: "Одмор со чај и бавно печено јагне" },
      { name: "Крајезерски ресторан Маврово", description: "Свежа пастрмка со планински поглед" },
      { name: "Овчарска колиба на Бистра", description: "Сирење и леб со вистинско гостопримство" },
    ],
    routeDetails: {
      elevation: "1.200–1.800 м (искачување 600 м)",
      roadCondition: "Асфалт, тесен пат без банкини на врвот",
      bestSeason: "Јуни до септември (снегот го затвора превојот зиме)",
      fuelStops: "Последно гориво во Маврови Анови",
    },
  },
  "southern-winery-escape": {
    duration: "3–4 часа",
    distance: "~70 км",
    thingsToDo: {
      "demir-kapija-gorge": "Застани каде Вардар ја пробил планината",
      "popova-kula-winery": "Пробај вино на зајдисонце над лозјата",
    },
    eatAndRest: [
      { name: "Ресторан на винаријата Попова Кула", description: "Македонска кујна со наградени вина" },
      { name: "Пикник покрај реката кај Демир Капија", description: "Понеси своја храна и јади покрај брзата вода" },
      { name: "Локална кафана во Неготино", description: "Традиционално мезе и тиквешки вина" },
    ],
    routeDetails: {
      elevation: "150–450 м (благо искачување 300 м)",
      roadCondition: "Добар асфалт по целата рута",
      bestSeason: "Цела година (есен за бербата)",
      fuelStops: "Демир Капија и Неготино",
    },
  },
  "pelister-peaks-hike": {
    duration: "5–6 часа",
    distance: "~80 км",
    thingsToDo: {
      "pelister-viewpoint": "Гледај како светот се спушта од работ на Баба",
      "pelister-national-park": "Искачи се до ледничките Пелистерски Очи",
    },
    eatAndRest: [
      { name: "Планинска куќа Копанки", description: "Планинска чорба и топли легла на височина" },
      { name: "Стара чаршија во Битола", description: "Кафулиња од османлиско време со силно турско кафе" },
      { name: "Кафуле на влезот во паркот", description: "Лесно освежување пред или по искачувањето" },
    ],
    routeDetails: {
      elevation: "600–2.200 м (искачување 1.600 м до езерата)",
      roadCondition: "Асфалт до влезот на паркот, чакал на планинските патеки",
      bestSeason: "Јуни до октомври (снегот ги покрива врвовите зиме)",
      fuelStops: "Битола пред влезот во паркот",
    },
  },
  "prespa-hidden-shores": {
    duration: "4–5 часа",
    distance: "~65 км",
    thingsToDo: {
      "prespa-lake-shore": "Гледај ги пеликаните како кружат наутро",
      "golem-grad-island": "Оди меѓу римските урнатини што ги чуваат змиите",
    },
    eatAndRest: [
      { name: "Фарма со јаболка кај Стење", description: "Свеж сок од јаболка и домашно сирење" },
      { name: "Рибарска куќа во Коњско", description: "Едноставен печен крап покрај езерото" },
      { name: "Селска продавница во Ресен", description: "Набави залихи пред пустите брегови" },
    ],
    routeDetails: {
      elevation: "850–1.050 м (благо брановиден терен)",
      roadCondition: "Асфалт со погруби делови на крајезерските патишта",
      bestSeason: "Април до октомври (пеликаните се најдобри напролет)",
      fuelStops: "Само Ресен — наполни пред бреговите",
    },
  },
};

export function englishRouteFacts(route: Route): RouteFacts {
  return {
    duration: route.duration,
    distance: route.distance,
    thingsToDo: route.thingsToDo,
    eatAndRest: route.eatAndRest,
    routeDetails: route.routeDetails,
  };
}
