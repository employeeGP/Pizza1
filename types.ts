export enum UnitType {
  GRAM = 'GRAM',
  ML = 'ML',
  PIECE = 'PIECE',
}

export enum StockMovementType {
  IN = 'IN',
  OUT = 'OUT',
  ADJUST = 'ADJUST',
  WASTE = 'WASTE',
  PRODUCTION = 'PRODUCTION', // New type for produced items
}

export type IngredientType = 'GENERAL' | 'IN_HOUSE';

export interface IngredientOption {
  id: string;
  brandName: string;
  packageUnit: string; // e.g. 'Bag', 'Bottle', 'Carton'
  quantityPerPackage: number; // e.g. 1000 (grams)
  costPerPackage: number; // New: Cost per pack for this brand
  active: boolean; // If false, hidden from Stock In dropdown but kept for history
}

export interface Ingredient {
  id: string;
  name: string;
  type: IngredientType; // New: General (Bought) vs In-House (Made)
  unit: UnitType;
  costPerUnit: number; // Weighted Average Cost per Base Unit (Gram/ML). Calculated system-side.
  currentStock: number;
  minStockThreshold: number; // Kept for DB compatibility, but hidden from Add UI per prompt.
  lastUpdated: string; // ISO Date string
  options?: IngredientOption[]; // Flexible brand options (Only for GENERAL)
}

export interface RecipeIngredient {
  ingredientId: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  name: string;
  price: number; // For menu items, this is selling price. For prep items, this might be 0.
  ingredients: RecipeIngredient[];
  // New fields for "Recipe as Ingredient"
  outputIngredientId?: string; // If set, this recipe creates this ingredient
  outputYield?: number; // How many units of the ingredient are created per batch
}

export interface StockLog {
  id: string;
  ingredientId: string;
  type: StockMovementType;
  quantity: number;
  reason: string;
  date: string; // ISO Date string
}

export interface Sale {
  id: string;
  recipeId: string;
  quantity: number;
  totalAmount: number;
  date: string; // ISO Date string
}

export type ViewState = 'dashboard' | 'inventory' | 'recipes' | 'sales' | 'reports' | 'ai-scan';

export type Language = 'th' | 'en';