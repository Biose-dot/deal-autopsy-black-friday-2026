// Verdicts — the autopsy scale. One module, one job: turn a deal's verdict
// into its badge class, its rank for sorting, and its plain-language meaning.

export const VERDICTS = ["TRUE LOW", "STRONG PRICE", "ROUTINE SALE", "INFLATED ANCHOR"];

export const VERDICT_RANK = {
  "TRUE LOW": 0,
  "STRONG PRICE": 1,
  "ROUTINE SALE": 2,
  "INFLATED ANCHOR": 3,
};

export const VERDICT_CLASS = {
  "TRUE LOW": "v-true",
  "STRONG PRICE": "v-strong",
  "ROUTINE SALE": "v-routine",
  "INFLATED ANCHOR": "v-inflated",
};

export const VERDICT_MEANING = {
  "TRUE LOW": "Lowest price ever seen for this product.",
  "STRONG PRICE": "Well below its usual street price.",
  "ROUTINE SALE": "A normal seasonal cut, no better than last year.",
  "INFLATED ANCHOR": "The “was” price is padded. The deal is weaker than it looks.",
};

export function verdictRank(deal) {
  return VERDICT_RANK[deal.verdict] ?? 9;
}

export function verdictClass(deal) {
  return VERDICT_CLASS[deal.verdict] ?? "v-routine";
}
