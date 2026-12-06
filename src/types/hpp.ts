export type IngredientUnit = "ml" | "gr" | "pcs";

export interface Ingredient {
  id: string;
  name: string;
  totalPurchasePrice: number;
  costPerCup: number;
  packQuantity?: number;
  usagePerCup?: number;
  unit?: IngredientUnit;
}

export interface CoffeeMenu {
  id: string;
  name: string;
  cupSize: string;
  targetMarginPercent: number;
  sellingPrice: number;
  dailyCupEstimate: number;
  ingredients: Ingredient[];
}

export interface PromoIdea {
  title: string;
  description: string;
  marginImpact: string;
}

export interface AiPricingAdvice {
  recommendedPrice: number;
  minSafePrice: number;
  maxCompetitivePrice: number;
  estimatedGrossMarginPercent: number;
  pricingRationale: string;
  promos: PromoIdea[];
}
