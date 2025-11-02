
export const TAX_DEADLINES = {
  Q1: { month: 3, day: 20, label: '1T' }, // April 20
  Q2: { month: 6, day: 20, label: '2T' }, // July 20
  Q3: { month: 9, day: 20, label: '3T' }, // October 20
  Q4: { month: 0, day: 30, label: '4T' }, // January 30 (of next year)
};

export const IRPF_RATES = {
  GENERAL: 0.15,
  ARTIST_REDUCED: 0.07,
  QUARTERLY_ADVANCE: 0.20,
};

export const IVA_RATES = {
  GENERAL: 0.21,
  REDUCED: 0.10,
  SUPER_REDUCED: 0.04,
  EXEMPT: 0.00,
};

export const ARTIST_INCOME_LIMIT = 15000;
export const IRPF_DEDUCTION_LIMIT = 8000;
export const IRPF_QUARTERLY_DEDUCTION = 100;

export const RETA_BRACKETS_2025 = [
    { min: 0, max: 670, fee: 200, label: 'Hasta 670 €' },
    { min: 670.01, max: 900, fee: 220, label: 'Entre 670 € y 900 €' },
    { min: 900.01, max: 1125.90, fee: 260, label: 'Entre 900 € y 1.125,90 €' },
    { min: 1125.91, max: 1300, fee: 280, label: 'Entre 1.125,90 € y 1.300 €' },
    { min: 1300.01, max: 1500, fee: 291, label: 'Entre 1.300 € y 1.500 €' },
    { min: 1500.01, max: 1700, fee: 310, label: 'Entre 1.500 € y 1.700 €' },
    { min: 1700.01, max: 6000, fee: 350, label: 'Más de 1.700 € (ejemplo)' }, // Simplified upper bracket
];
