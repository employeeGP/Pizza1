import React, { useState } from 'react';
import { useData } from './DataProvider';
import { useLanguage } from './LanguageProvider';
import { ShoppingCart, Clock } from 'lucide-react';

export const SalesView: React.FC = () => {
  const { recipes, sales, addSale, getFormattedPrice, getFormattedDate } = useData();
  const { t } = useLanguage();
  const [selectedRecipe, setSelectedRecipe] = useState('');
  const [quantity, setQuantity] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRecipe) {
        addSale(selectedRecipe, quantity);
        setQuantity(1);
        // Optional: show success toast
    }
  };

  return (
    <div className="space-y-6">
       <h2 className="text-2xl font-bold text-gray-800">{t('sales')}</h2>

       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
         <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-primary">
            <ShoppingCart className="w-5 h-5" />
            {t('recordSale')}
         </h3>
         <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('selectMenu')}</label>
                <select 
                    required 
                    className="w-full border rounded-lg p-2.5 bg-gray-50" 
                    value={selectedRecipe} 
                    onChange={e => setSelectedRecipe(e.target.value)}
                >
                    <option value="">-- Select --</option>
                    {recipes.map(r => (
                        <option key={r.id} value={r.id}>{r.name} - {getFormattedPrice(r.price)}</option>
                    ))}
                </select>
            </div>
            <div className="w-full md:w-32">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('quantity')}</label>
                <input 
                    type="number" 
                    min="1" 
                    required 
                    className="w-full border rounded-lg p-2.5 text-center" 
                    value={quantity} 
                    onChange={e => setQuantity(parseInt(e.target.value))} 
                />
            </div>
            <button 
                type="submit" 
                disabled={!selectedRecipe}
                className="w-full md:w-auto bg-primary hover:bg-secondary disabled:bg-gray-300 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
                {t('save')}
            </button>
         </form>
       </div>

       <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
              <h3 className="font-bold text-gray-700 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> History
              </h3>
          </div>
          <div className="divide-y max-h-96 overflow-y-auto">
             {sales.length === 0 && <p className="p-4 text-center text-gray-400">No sales recorded yet.</p>}
             {sales.map(sale => {
                 const recipe = recipes.find(r => r.id === sale.recipeId);
                 return (
                     <div key={sale.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                         <div>
                             <p className="font-medium text-gray-900">{recipe?.name || 'Unknown Item'}</p>
                             <p className="text-xs text-gray-500">{getFormattedDate(sale.date)}</p>
                         </div>
                         <div className="text-right">
                             <p className="font-bold text-primary">{getFormattedPrice(sale.totalAmount)}</p>
                             <p className="text-xs text-gray-500">x{sale.quantity}</p>
                         </div>
                     </div>
                 );
             })}
          </div>
       </div>
    </div>
  );
};