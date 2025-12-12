import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Ingredient, Recipe, Sale, StockLog, StockMovementType, UnitType } from '../types';
import { INITIAL_INGREDIENTS, INITIAL_RECIPES } from '../constants';

interface DataContextType {
  ingredients: Ingredient[];
  recipes: Recipe[];
  sales: Sale[];
  stockLogs: StockLog[];
  addIngredient: (ingredient: Omit<Ingredient, 'id' | 'lastUpdated' | 'costPerUnit' | 'currentStock'>) => void;
  updateIngredient: (id: string, updates: Partial<Ingredient>) => void;
  deleteIngredient: (id: string) => void;
  adjustStock: (ingredientId: string, quantity: number, type: StockMovementType, reason: string, incomingTotalCost?: number) => void;
  addRecipe: (recipe: Omit<Recipe, 'id'>) => void;
  deleteRecipe: (id: string) => void;
  produceRecipe: (recipeId: string, batchCount: number) => void;
  addSale: (recipeId: string, quantity: number) => void;
  getFormattedPrice: (amount: number) => string;
  getFormattedDate: (dateString: string) => string;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load from localStorage or defaults
  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('ingredients');
    return saved ? JSON.parse(saved) : INITIAL_INGREDIENTS;
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const saved = localStorage.getItem('recipes');
    return saved ? JSON.parse(saved) : INITIAL_RECIPES;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('sales');
    return saved ? JSON.parse(saved) : [];
  });

  const [stockLogs, setStockLogs] = useState<StockLog[]>(() => {
    const saved = localStorage.getItem('stockLogs');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('recipes', JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('stockLogs', JSON.stringify(stockLogs));
  }, [stockLogs]);

  // Actions
  const addIngredient = (data: Omit<Ingredient, 'id' | 'lastUpdated' | 'costPerUnit' | 'currentStock'>) => {
    const newIngredient: Ingredient = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      costPerUnit: 0, // Defaults to 0, updated via Stock In / Production
      currentStock: 0, // Defaults to 0
      minStockThreshold: data.minStockThreshold || 0, // Defaults to 0 if not provided
      lastUpdated: new Date().toISOString(),
      options: data.options || [] 
    };
    setIngredients([...ingredients, newIngredient]);
  };

  const updateIngredient = (id: string, updates: Partial<Ingredient>) => {
    setIngredients(prev => prev.map(ing => ing.id === id ? { ...ing, ...updates, lastUpdated: new Date().toISOString() } : ing));
  };

  const deleteIngredient = (id: string) => {
    setIngredients(prev => prev.filter(ing => ing.id !== id));
  };

  const adjustStock = (ingredientId: string, quantity: number, type: StockMovementType, reason: string, incomingTotalCost: number = 0) => {
    const ingredient = ingredients.find(i => i.id === ingredientId);
    if (!ingredient) return;

    let newStock = ingredient.currentStock;
    let newCostPerUnit = ingredient.costPerUnit;

    if (type === StockMovementType.IN || type === StockMovementType.PRODUCTION) {
      newStock += quantity;
      
      // Weighted Average Cost Calculation
      // Formula: (OldValue + IncomingValue) / NewStock
      if (incomingTotalCost > 0 && newStock > 0) {
          const oldTotalValue = ingredient.currentStock * ingredient.costPerUnit;
          const newTotalValue = oldTotalValue + incomingTotalCost;
          newCostPerUnit = newTotalValue / newStock;
      }
    } else {
      newStock -= quantity; // OUT, WASTE, ADJUST
      // Cost per unit doesn't change on stock out
    }

    // Update ingredient
    updateIngredient(ingredientId, { 
        currentStock: newStock,
        costPerUnit: newCostPerUnit
    });

    // Add Log
    const log: StockLog = {
      id: Math.random().toString(36).substr(2, 9),
      ingredientId,
      type,
      quantity,
      reason,
      date: new Date().toISOString()
    };
    setStockLogs(prev => [log, ...prev]);
  };

  const addRecipe = (data: Omit<Recipe, 'id'>) => {
    const newRecipe: Recipe = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
    };
    setRecipes([...recipes, newRecipe]);
  };

  const deleteRecipe = (id: string) => {
    setRecipes(prev => prev.filter(r => r.id !== id));
  };

  // Produce a recipe (turn raw ingredients into a prep ingredient)
  const produceRecipe = (recipeId: string, batchCount: number) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    let totalBatchCost = 0;

    // 1. Deduct Raw Ingredients & Calculate Cost
    recipe.ingredients.forEach(usage => {
      const ing = ingredients.find(i => i.id === usage.ingredientId);
      const consumedQty = usage.quantity * batchCount;
      
      if (ing) {
          totalBatchCost += (consumedQty * ing.costPerUnit);
      }

      adjustStock(
        usage.ingredientId, 
        consumedQty, 
        StockMovementType.OUT, 
        `Production: ${recipe.name}`
      );
    });

    // 2. Add Output Ingredient (if this recipe produces something)
    if (recipe.outputIngredientId && recipe.outputYield) {
      const outputQty = recipe.outputYield * batchCount;
      
      adjustStock(
        recipe.outputIngredientId,
        outputQty,
        StockMovementType.PRODUCTION,
        `Produced from: ${recipe.name}`,
        totalBatchCost // Pass the total cost of raw materials to update the average cost of the produced item
      );
    }
  };

  const addSale = (recipeId: string, quantity: number) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    // Deduct stock
    recipe.ingredients.forEach(usage => {
       adjustStock(usage.ingredientId, usage.quantity * quantity, StockMovementType.OUT, `Sale: ${recipe.name}`);
    });

    const newSale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      recipeId,
      quantity,
      totalAmount: recipe.price * quantity,
      date: new Date().toISOString()
    };
    setSales(prev => [newSale, ...prev]);
  };

  // Formatters
  const getFormattedPrice = (amount: number) => {
    return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount);
  };

  const getFormattedDate = (dateString: string) => {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Bangkok'
    }).format(new Date(dateString));
  };

  return (
    <DataContext.Provider value={{
      ingredients,
      recipes,
      sales,
      stockLogs,
      addIngredient,
      updateIngredient,
      deleteIngredient,
      adjustStock,
      addRecipe,
      deleteRecipe,
      produceRecipe,
      addSale,
      getFormattedPrice,
      getFormattedDate
    }}>
      {children}
    </DataContext.Provider>
  );
};