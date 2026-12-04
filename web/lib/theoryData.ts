// Copied from model/results/*.csv and the outputs of model/miskas.ipynb (cells 14, 23, 28).
// Update these after retraining.

export type Scores = { rmse: number; mae: number; mape: number; r2: number };

export const TREE_SEARCH = [
  {
    params: "2 / 2 / 1",
    trainMape: 51.43,
    rmse: 1059192,
    mae: 498309,
    mape: 51.66,
    r2: 0.46,
  },
  {
    params: "3 / 2 / 1",
    trainMape: 44.08,
    rmse: 1011398,
    mae: 444678,
    mape: 44.12,
    r2: 0.5,
  },
  {
    params: "5 / 2 / 1",
    trainMape: 29.79,
    rmse: 956349,
    mae: 426162,
    mape: 39.1,
    r2: 0.56,
  },
  {
    params: "5 / 30 / 2",
    trainMape: 34.72,
    rmse: 878118,
    mae: 410694,
    mape: 38.23,
    r2: 0.63,
    best: true,
  },
  {
    params: "7 / 30 / 3",
    trainMape: 30.53,
    rmse: 898005,
    mae: 412301,
    mape: 37.27,
    r2: 0.61,
  },
];

export const FOREST_SEARCH = [
  {
    params: "15 / 9 / 5",
    rmse: 848178,
    mae: 351835,
    mape: 29.7,
    r2: 0.65,
    best: true,
  },
  { params: "15 / 9 / 2", rmse: 852092, mae: 347985, mape: 29.2, r2: 0.65 },
  { params: "10 / 9 / 5", rmse: 857503, mae: 359531, mape: 30.55, r2: 0.64 },
  { params: "5 / 9 / 5", rmse: 859512, mae: 373178, mape: 32.54, r2: 0.64 },
  { params: "10 / 9 / 2", rmse: 862952, mae: 353189, mape: 30.13, r2: 0.64 },
];

export const TREE_VS_FOREST: ({ set: string; model: string } & Scores)[] = [
  {
    set: "Apmokymo",
    model: "Sprendimų medis",
    rmse: 1249076,
    mae: 399211,
    mape: 34.72,
    r2: 0.51,
  },
  {
    set: "Apmokymo",
    model: "Atsitiktinis miškas",
    rmse: 1114314,
    mae: 305663,
    mape: 23.26,
    r2: 0.61,
  },
  {
    set: "Validavimo",
    model: "Sprendimų medis",
    rmse: 878118,
    mae: 410694,
    mape: 38.23,
    r2: 0.63,
  },
  {
    set: "Validavimo",
    model: "Atsitiktinis miškas",
    rmse: 848178,
    mae: 351835,
    mape: 29.7,
    r2: 0.65,
  },
  {
    set: "Testavimo",
    model: "Sprendimų medis",
    rmse: 971850,
    mae: 409140,
    mape: 38.65,
    r2: 0.63,
  },
  {
    set: "Testavimo",
    model: "Atsitiktinis miškas",
    rmse: 966812,
    mae: 350642,
    mape: 29.18,
    r2: 0.63,
  },
];

export const PHOTO_RESULTS: ({
  set: string;
  model: string;
  count: number;
} & Scores)[] = [
  {
    set: "Validavimo",
    model: "Miškas",
    count: 1031,
    rmse: 848178,
    mae: 351835,
    mape: 29.7,
    r2: 0.65,
  },
  {
    set: "Validavimo",
    model: "Miškas + nuotraukos",
    count: 1031,
    rmse: 726777,
    mae: 308316,
    mape: 26.56,
    r2: 0.74,
  },
  {
    set: "Validavimo",
    model: "Medis + nuotraukos",
    count: 1031,
    rmse: 878362,
    mae: 413037,
    mape: 40.62,
    r2: 0.63,
  },
  {
    set: "Validavimo",
    model: "Miškas (tik su nuotraukomis)",
    count: 980,
    rmse: 854979,
    mae: 354271,
    mape: 29.93,
    r2: 0.65,
  },
  {
    set: "Validavimo",
    model: "Miškas + nuotraukos (tik su nuotraukomis)",
    count: 980,
    rmse: 727899,
    mae: 308487,
    mape: 26.63,
    r2: 0.75,
  },
  {
    set: "Testavimo",
    model: "Miškas",
    count: 1030,
    rmse: 966812,
    mae: 350642,
    mape: 29.18,
    r2: 0.63,
  },
  {
    set: "Testavimo",
    model: "Miškas + nuotraukos",
    count: 1030,
    rmse: 814898,
    mae: 310395,
    mape: 26.44,
    r2: 0.74,
  },
  {
    set: "Testavimo",
    model: "Medis + nuotraukos",
    count: 1030,
    rmse: 994992,
    mae: 411391,
    mape: 39.1,
    r2: 0.61,
  },
  {
    set: "Testavimo",
    model: "Miškas (tik su nuotraukomis)",
    count: 989,
    rmse: 946595,
    mae: 348767,
    mape: 29.34,
    r2: 0.63,
  },
  {
    set: "Testavimo",
    model: "Miškas + nuotraukos (tik su nuotraukomis)",
    count: 989,
    rmse: 783681,
    mae: 306852,
    mape: 26.49,
    r2: 0.75,
  },
];

// Last cell of model/miskas.ipynb.
export const EXAMPLE_NAMES = [
  "Kotedžas, Calahonda",
  "Vila, San Pedro de Alcántara",
  "Butas, Kaunas",
];

export const EXAMPLE_ROWS: {
  label: string;
  values: string[];
  best?: boolean;
}[] = [
  { label: "Miegamieji / vonios", values: ["3 / 4", "5 / 3", "1 / 1"] },
  {
    label: "Vidaus / lauko plotas, m²",
    values: ["213 / –", "335 / 2080", "60 / –"],
  },
  { label: "Nuotraukų", values: ["30", "24", "23"] },
  {
    label: "Tikra (prašoma) kaina, €",
    values: ["367 000", "1 950 000", "224 000"],
  },
  { label: "Miškas, €", values: ["437 939", "1 102 188", "181 645"] },
  { label: "Miško paklaida, %", values: ["+19,3", "−43,5", "−18,9"] },
  { label: "Nuotraukų pataisa, %", values: ["−17,4", "−4,4", "−2,6"] },
  {
    label: "Miškas + nuotraukos, €",
    values: ["361 885", "1 053 780", "176 862"],
    best: true,
  },
  { label: "Galutinė paklaida, %", values: ["−1,4", "−46,0", "−21,0"] },
];

export const TEST_COMPARISON = [
  { model: "Sprendimų medis", mape: 38.65, r2: 0.63 },
  { model: "Atsitiktinis miškas", mape: 29.18, r2: 0.63 },
  { model: "Miškas + nuotraukos", mape: 26.44, r2: 0.74 },
];

export const PHOTO_PROMPTS = [
  {
    name: "Prabanga",
    positive: "modern luxury interior",
    negative: "old shabby interior",
    weight: 0.0232,
  },
  {
    name: "Baseinas",
    positive: "swimming pool",
    negative: "room without a pool",
    weight: 0.0006,
  },
  {
    name: "Vaizdas į jūrą",
    positive: "sea view",
    negative: "view of a street",
    weight: 0.003,
  },
  {
    name: "Naujas pastatas",
    positive: "newly built property",
    negative: "property needing renovation",
    weight: -0.0061,
  },
  {
    name: "Erdvumas",
    positive: "spacious bright room",
    negative: "small dark room",
    weight: 0.0056,
  },
];
