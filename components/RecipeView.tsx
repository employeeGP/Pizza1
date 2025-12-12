import React, { useState } from 'react';
import { useData } from './DataProvider';
import { useLanguage } from './LanguageProvider';
import { ChefHat, Trash2, Plus, ArrowRight, PackageCheck, UtensilsCrossed } from 'lucide-react';
import { UnitType } from '../types';

export const RecipeView: React.FC = () => {
  const { recipes, ingredients, addRecipe, deleteRecipe, produceRecipe, getFormattedPrice } = useData();
  const { t } = useLanguage();
  const [showModal, setShowModal] = useState(false);
  const [showProduceModal, setShowProduceModal] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [selectedIngs, setSelectedIngs] = useState<{ingredientId: string, quantity: number}[]>([]);
  
  // New Form State for Prep Recipes
  const [isPrep, setIsPrep] = useState(false);
  const [outputId, setOutputId] = useState('');
  const [outputYield, setOutputYield] = useState(1);
  const [batchCount, setBatchCount] = useState(1);

  const calculateCost = (recipeIngs: {ingredientId: string, quantity: number}[]) => {
    return recipeIngs.reduce((total, item) => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      return total + (ing ? ing.costPerUnit * item.quantity : 0);
    }, 0);
  };

  const handleAddIngredientRow = () => {
    if (ingredients.length > 0) {
      setSelectedIngs([...selectedIngs, { ingredientId: ingredients[0].id, quantity: 0 }]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addRecipe({ 
      name, 
      price: isPrep ? 0 : price, 
      ingredients: selectedIngs,
      outputIngredientId: isPrep ? outputId : undefined,
      outputYield: isPrep ? outputYield : undefined
    });
    setShowModal(false);
    resetForm();
  };

  const handleProduceSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(showProduceModal) {
          produceRecipe(showProduceModal, batchCount);
          setShowProduceModal(null);
          setBatchCount(1);
      }
  }

  const resetForm = () => {
    setName('');
    setPrice(0);
    setSelectedIngs([]);
    setIsPrep(false);
    setOutputId('');
    setOutputYield(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">{t('recipes')}</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-5 h-5" /> {t('addRecipe')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {recipes.map(recipe => {
          const cost = calculateCost(recipe.ingredients);
          const profit = recipe.price - cost;
          const profitMargin = recipe.price > 0 ? (profit / recipe.price) * 100 : 0;
          const isPrepRecipe = !!recipe.outputIngredientId;
          const outputIng = ingredients.find(i => i.id === recipe.outputIngredientId);

          return (
            <div key={recipe.id} className={`bg-white p-5 rounded-lg shadow-sm border flex flex-col justify-between ${isPrepRecipe ? 'border-l-4 border-l-blue-500 border-gray-100' : 'border-gray-100'}`}>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    {isPrepRecipe ? <PackageCheck className="w-5 h-5 text-blue-500" /> : <ChefHat className="w-5 h-5 text-accent" />}
                    {recipe.name}
                  </h3>
                  <button onClick={() => deleteRecipe(recipe.id)} className="text-gray-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                {isPrepRecipe && outputIng && (
                    <div className="mb-3 bg-blue-50 text-blue-800 px-3 py-2 rounded text-sm flex items-center gap-2">
                        <ArrowRight className="w-4 h-4" />
                        Produces: <strong>{recipe.outputYield} x {outputIng.name}</strong>
                    </div>
                )}

                <div className="text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded">
                  <p className="font-medium mb-1">{t('ingredientsUsed')}:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {recipe.ingredients.map((item, idx) => {
                      const ing = ingredients.find(i => i.id === item.ingredientId);
                      return (
                        <li key={idx}>
                          {ing?.name}: {item.quantity} {ing ? t(ing.unit === UnitType.GRAM ? 'grams' : ing.unit === UnitType.ML ? 'ml' : 'pieces') : ''}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                 <div>
                    <p className="text-xs text-gray-500">{t('costPerPizza')}</p>
                    <p className="font-bold text-red-600">{getFormattedPrice(cost)}</p>
                 </div>
                 
                 {!isPrepRecipe ? (
                     <>
                        <div className="text-right">
                            <p className="text-xs text-gray-500">{t('sellingPrice')}</p>
                            <p className="font-bold text-gray-800">{getFormattedPrice(recipe.price)}</p>
                        </div>
                        <div className="col-span-2 mt-2 pt-2 border-t border-dashed">
                            <p className="flex justify-between text-sm">
                                <span>{t('profit')}</span>
                                <span className="text-green-600 font-bold">{getFormattedPrice(profit)} ({profitMargin.toFixed(0)}%)</span>
                            </p>
                        </div>
                     </>
                 ) : (
                     <div className="text-right">
                         <button 
                            onClick={() => setShowProduceModal(recipe.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1.5 rounded shadow-sm flex items-center gap-1 ml-auto"
                         >
                             <UtensilsCrossed className="w-4 h-4" /> {t('produce')}
                         </button>
                     </div>
                 )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Produce Modal */}
      {showProduceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm">
                <h3 className="text-xl font-bold mb-4">{t('produceItem')}</h3>
                <p className="text-gray-600 text-sm mb-4">
                    Creates stock for the finished item and deducts raw ingredients.
                </p>
                <form onSubmit={handleProduceSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('batchSize')}</label>
                        <input 
                            type="number" 
                            min="1" 
                            required 
                            className="w-full border rounded-lg p-2"
                            value={batchCount}
                            onChange={e => setBatchCount(parseFloat(e.target.value))}
                        />
                    </div>
                    <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setShowProduceModal(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t('cancel')}</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t('confirm')}</button>
                    </div>
                </form>
            </div>
          </div>
      )}

      {/* Add Recipe Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">{t('addRecipe')}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('recipeName')}</label>
                <input required className="w-full border rounded-lg p-2" value={name} onChange={e => setName(e.target.value)} />
              </div>

              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <input 
                    type="checkbox" 
                    id="isPrep" 
                    checked={isPrep} 
                    onChange={e => setIsPrep(e.target.checked)}
                    className="w-4 h-4 text-primary"
                  />
                  <label htmlFor="isPrep" className="text-sm font-medium text-blue-800">{t('isPrepRecipe')}</label>
              </div>

              {isPrep ? (
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg border">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('productionOutput')}</label>
                        <select 
                            required 
                            className="w-full border rounded-lg p-2 text-sm"
                            value={outputId}
                            onChange={e => setOutputId(e.target.value)}
                        >
                            <option value="">-- Select Ingredient --</option>
                            {ingredients.map(ing => (
                                <option key={ing.id} value={ing.id}>{ing.name}</option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('outputYield')}</label>
                        <input type="number" required className="w-full border rounded-lg p-2" value={outputYield} onChange={e => setOutputYield(parseFloat(e.target.value))} />
                      </div>
                  </div>
              ) : (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('sellingPrice')}</label>
                    <input type="number" required className="w-full border rounded-lg p-2" value={price} onChange={e => setPrice(parseFloat(e.target.value))} />
                </div>
              )}
              
              <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">{t('ingredientsUsed')}</label>
                    <button type="button" onClick={handleAddIngredientRow} className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded">
                        + {t('addIngredient')}
                    </button>
                </div>
                <div className="space-y-2">
                    {selectedIngs.map((item, index) => (
                        <div key={index} className="flex gap-2">
                            <select 
                                className="flex-1 border rounded p-2 text-sm"
                                value={item.ingredientId}
                                onChange={e => {
                                    const newArr = [...selectedIngs];
                                    newArr[index].ingredientId = e.target.value;
                                    setSelectedIngs(newArr);
                                }}
                            >
                                {ingredients.map(ing => (
                                    <option key={ing.id} value={ing.id}>{ing.name}</option>
                                ))}
                            </select>
                            <input 
                                type="number" 
                                placeholder="Qty"
                                className="w-20 border rounded p-2 text-sm"
                                value={item.quantity}
                                onChange={e => {
                                    const newArr = [...selectedIngs];
                                    newArr[index].quantity = parseFloat(e.target.value);
                                    setSelectedIngs(newArr);
                                }}
                            />
                            <button type="button" onClick={() => setSelectedIngs(selectedIngs.filter((_, i) => i !== index))} className="text-red-500">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t('cancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};