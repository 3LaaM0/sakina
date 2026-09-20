export interface ZakatInputs {
  cashOnHand: number;
  bankBalance: number;
  gold24kGrams: number;
  gold21kGrams: number;
  gold18kGrams: number;
  silverGrams: number;
  tradeGoodsValue: number;
  debtsOwedToYou: number;
  immediateDebtsYouOwe: number;
  pricePerGram24kGold: number;
  pricePerGramSilver: number;
  currencySymbol: string;
}

export interface ZakatCalculationResult {
  pureGoldGramsTotal: number;
  goldTotalValue: number;
  silverTotalValue: number;
  cashTotalValue: number;
  tradeGoodsTotalValue: number;
  grossZakatablePool: number;
  deductibleDebts: number;
  netZakatablePool: number;
  goldNisabValue: number;
  silverNisabValue: number;
  isNisabReached: boolean;
  zakatDueAmount: number;
  zakatRatePercentage: number;
  statusMessageAr: string;
}

export const calculateZakat = (inputs: ZakatInputs): ZakatCalculationResult => {
  // Convert all gold karats to equivalent 24k pure gold grams
  const pure24From24 = inputs.gold24kGrams;
  const pure24From21 = inputs.gold21kGrams * (21 / 24);
  const pure24From18 = inputs.gold18kGrams * (18 / 24);
  const pureGoldGramsTotal = pure24From24 + pure24From21 + pure24From18;

  const goldTotalValue = pureGoldGramsTotal * inputs.pricePerGram24kGold;
  const silverTotalValue = inputs.silverGrams * inputs.pricePerGramSilver;
  const cashTotalValue = inputs.cashOnHand + inputs.bankBalance + inputs.debtsOwedToYou;
  const tradeGoodsTotalValue = inputs.tradeGoodsValue;

  const grossZakatablePool =
    goldTotalValue + silverTotalValue + cashTotalValue + tradeGoodsTotalValue;
  const deductibleDebts = inputs.immediateDebtsYouOwe;
  const netZakatablePool = Math.max(0, grossZakatablePool - deductibleDebts);

  // Nisab: 85g 24k gold, 595g silver
  const goldNisabValue = 85 * inputs.pricePerGram24kGold;
  const silverNisabValue = 595 * inputs.pricePerGramSilver;

  // By majority consensus, the gold standard or whichever is safer for the poor is used
  const isNisabReached = netZakatablePool >= goldNisabValue;

  const zakatRatePercentage = 2.5; // 2.5% = 1/40 (ربع العشر)
  const zakatDueAmount = isNisabReached ? Math.round(netZakatablePool * 0.025 * 100) / 100 : 0;

  let statusMessageAr = '';
  if (isNisabReached) {
    statusMessageAr = 'بلغ مالك النصاب الشرعي، والزكاة واجبة بعد تمام الحول (مرور عام هجري كامل).';
  } else {
    const remainingToNisab = Math.max(0, Math.round(goldNisabValue - netZakatablePool));
    statusMessageAr = `لم يبلغ المال النصاب الشرعي بعد (نصاب الذهب 85 غراماً). تبقى ${remainingToNisab.toLocaleString('ar-EG')} ${inputs.currencySymbol} لبلوغ النصاب.`;
  }

  return {
    pureGoldGramsTotal: Math.round(pureGoldGramsTotal * 100) / 100,
    goldTotalValue: Math.round(goldTotalValue),
    silverTotalValue: Math.round(silverTotalValue),
    cashTotalValue: Math.round(cashTotalValue),
    tradeGoodsTotalValue: Math.round(tradeGoodsTotalValue),
    grossZakatablePool: Math.round(grossZakatablePool),
    deductibleDebts: Math.round(deductibleDebts),
    netZakatablePool: Math.round(netZakatablePool),
    goldNisabValue: Math.round(goldNisabValue),
    silverNisabValue: Math.round(silverNisabValue),
    isNisabReached,
    zakatDueAmount,
    zakatRatePercentage,
    statusMessageAr,
  };
};
