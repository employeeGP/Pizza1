import React, { useState } from 'react';
import { useData } from './DataProvider';
import { useLanguage } from './LanguageProvider';
import { UnitType, StockMovementType, IngredientType } from '../types';
import { Plus, AlertTriangle, Trash2, Settings2, Package, Save, X, Library, Boxes, Edit, Eye, EyeOff, Factory, ShoppingBag } from 'lucide-react';

export const InventoryView: React.FC = () => {
  const { ingredients, addIngredient, updateIngredient, deleteIngredient, adjustStock, getFormattedPrice, getFormattedDate } = useData();
  const { t } = useLanguage();
  
  // View State: 'stock' or 'library'
  const [activeTab, setActiveTab] = useState<'stock' | 'library'>('stock');

  const [showAddModal, setShowAddModal] = useState(false);
  
  // Manage Options / Brand Modal State
  const [optionModal, setOptionModal] = useState<{ isOpen: boolean, ingredientId: string | null, optionId: string | null }>({ isOpen: false, ingredientId: null, optionId: null });
  const [optionForm, setOptionForm] = useState({ brandName: '', packageUnit: '', quantityPerPackage: 0, costPerPackage: 0, active: true });
  
  // Stock In / Adjust State
  const [showAdjustModal, setShowAdjustModal] = useState<{ id: string, type: StockMovementType } | null>(null);
  const [adjustQty, setAdjustQty] = useState(0); 
  const [selectedOptionId, setSelectedOptionId] = useState<string>(''); 
  const [adjustReason, setAdjustReason] = useState('');
  
  // New state for incoming cost input (Stock In)
  const [incomingCostPerPack, setIncomingCostPerPack] = useState(0); 
  const [incomingTotalCost, setIncomingTotalCost] = useState(0);

  // Form State for New Ingredient
  const [newIng, setNewIng] = useState({ name: '', unit: UnitType.GRAM, type: 'GENERAL' as IngredientType });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Default minStockThreshold to 0 as it's not exposed in UI per requirements
    addIngredient({ ...newIng, minStockThreshold: 0 });
    setShowAddModal(false);
    setNewIng({ name: '', unit: UnitType.GRAM, type: 'GENERAL' });
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showAdjustModal) {
      let finalQty = adjustQty;
      let finalReason = adjustReason;
      let finalTotalCost = 0; // The total money spent for this stock in

      // Logic for Brand Option Conversion
      if (showAdjustModal.type === StockMovementType.IN) {
          if (selectedOptionId) {
            const ingredient = ingredients.find(i => i.id === showAdjustModal.id);
            const option = ingredient?.options?.find(o => o.id === selectedOptionId);
            if (option) {
                finalQty = adjustQty * option.quantityPerPackage; // Convert Packs to Grams
                finalReason = `${adjustReason || 'Stock In'}: ${option.brandName} (${adjustQty} ${option.packageUnit})`;
                // Use the user input total cost (which defaults to qty * costPerPack)
                finalTotalCost = incomingTotalCost; 
            }
          } else {
              // Should not happen for General Ingredients via UI enforcement, but fallback:
              finalTotalCost = incomingTotalCost;
              finalReason = adjustReason || 'Manual Stock In';
          }
      } else {
         finalReason = adjustReason || showAdjustModal.type;
      }

      adjustStock(showAdjustModal.id, finalQty, showAdjustModal.type, finalReason, finalTotalCost);
      
      // Reset
      setShowAdjustModal(null);
      setAdjustQty(0);
      setAdjustReason('');
      setSelectedOptionId('');
      setIncomingCostPerPack(0);
      setIncomingTotalCost(0);
    }
  };

  // --- Option/Brand Management Logic ---

  const openOptionModal = (ingredientId: string, optionId?: string) => {
      const ing = ingredients.find(i => i.id === ingredientId);
      if (!ing) return;

      if (optionId) {
          const opt = ing.options?.find(o => o.id === optionId);
          if (opt) {
              setOptionForm({ 
                  brandName: opt.brandName, 
                  packageUnit: opt.packageUnit, 
                  quantityPerPackage: opt.quantityPerPackage,
                  costPerPackage: opt.costPerPackage || 0,
                  active: opt.active
              });
          }
      } else {
          setOptionForm({ brandName: '', packageUnit: '', quantityPerPackage: 0, costPerPackage: 0, active: true });
      }
      setOptionModal({ isOpen: true, ingredientId, optionId: optionId || null });
  };

  const handleOptionSubmit = () => {
      if (!optionModal.ingredientId) return;
      const ingredient = ingredients.find(i => i.id === optionModal.ingredientId);
      if (!ingredient) return;

      let updatedOptions = [...(ingredient.options || [])];

      if (optionModal.optionId) {
          // Edit
          updatedOptions = updatedOptions.map(o => 
              o.id === optionModal.optionId 
              ? { ...o, ...optionForm } 
              : o
          );
      } else {
          // Add
          updatedOptions.push({
              id: Math.random().toString(36).substr(2, 9),
              ...optionForm
          });
      }

      updateIngredient(optionModal.ingredientId, { options: updatedOptions });
      setOptionModal({ isOpen: false, ingredientId: null, optionId: null });
  };

  const toggleOptionStatus = (ingredientId: string, optionId: string) => {
      const ingredient = ingredients.find(i => i.id === ingredientId);
      if (!ingredient || !ingredient.options) return;

      const updatedOptions = ingredient.options.map(o => 
          o.id === optionId ? { ...o, active: !o.active } : o
      );
      updateIngredient(ingredientId, { options: updatedOptions });
  };

  // Helper when selecting option in Stock In to prefill cost
  const handleStockInOptionChange = (ingId: string, optId: string) => {
      setSelectedOptionId(optId);
      setAdjustQty(0);
      setIncomingTotalCost(0);
      
      if (optId) {
          const ing = ingredients.find(i => i.id === ingId);
          const opt = ing?.options?.find(o => o.id === optId);
          if (opt) {
              setIncomingCostPerPack(opt.costPerPackage || 0);
          }
      } else {
          setIncomingCostPerPack(0);
      }
  };

  // Auto-calc total cost when qty or cost/pack changes
  const handleStockInQtyChange = (val: number) => {
      setAdjustQty(val);
      if (selectedOptionId) {
          setIncomingTotalCost(val * incomingCostPerPack);
      }
  };
  
  const handleStockInCostPerPackChange = (val: number) => {
      setIncomingCostPerPack(val);
      setIncomingTotalCost(adjustQty * val);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">{t('inventory')}</h2>
        <div className="flex gap-2">
            {/* Tab Navigation */}
            <div className="flex bg-gray-200 rounded-lg p-1 mr-4">
                <button 
                    onClick={() => setActiveTab('stock')}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'stock' ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}
                >
                    <Boxes className="w-4 h-4" /> {t('stockInventory')}
                </button>
                <button 
                    onClick={() => setActiveTab('library')}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'library' ? 'bg-white text-primary shadow-sm' : 'text-gray-600 hover:text-gray-800'}`}
                >
                    <Library className="w-4 h-4" /> {t('brandLibrary')}
                </button>
            </div>

            <button 
                onClick={() => setShowAddModal(true)}
                className="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm"
            >
                <Plus className="w-5 h-5" /> {t('addIngredient')}
            </button>
        </div>
      </div>

      {/* --- STOCK INVENTORY TAB --- */}
      {activeTab === 'stock' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {ingredients.map(ing => (
            <div key={ing.id} className={`bg-white p-5 rounded-lg shadow-sm border ${ing.minStockThreshold > 0 && ing.currentStock <= ing.minStockThreshold ? 'border-red-300 bg-red-50' : 'border-gray-100'}`}>
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            {ing.type === 'GENERAL' ? 
                                <span className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">General</span> : 
                                <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">In-House</span>
                            }
                        </div>
                        <h3 className="font-bold text-lg">{ing.name}</h3>
                    </div>
                
                    <div className="flex gap-1">
                        {ing.type === 'GENERAL' && (
                            <button 
                                onClick={() => { setActiveTab('library'); /* Could scroll to element here */ }} 
                                className="text-gray-400 hover:text-blue-600 p-1"
                                title={t('manageOptions')}
                            >
                                <Settings2 className="w-5 h-5" />
                            </button>
                        )}
                        {ing.minStockThreshold > 0 && ing.currentStock <= ing.minStockThreshold && (
                            <AlertTriangle className="text-red-500 w-5 h-5 p-1" />
                        )}
                    </div>
                </div>
                
                <div className="text-gray-600 space-y-1 mb-4">
                <p className="flex justify-between">
                    <span>{t('currentStock')}:</span> 
                    <span className={`font-semibold ${ing.minStockThreshold > 0 && ing.currentStock <= ing.minStockThreshold ? 'text-red-600' : 'text-green-600'}`}>
                        {ing.currentStock.toLocaleString()} {t(ing.unit === 'GRAM' ? 'grams' : ing.unit === 'ML' ? 'ml' : 'pieces')}
                    </span>
                </p>
                <p className="flex justify-between text-sm">
                    <span>{t('costPerUnit')}:</span> 
                    {/* Display approximate cost per kg/L for readability if unit is GRAM/ML */}
                    <span>
                        {getFormattedPrice(ing.costPerUnit * (ing.unit === 'GRAM' || ing.unit === 'ML' ? 1000 : 1))} 
                        / {ing.unit === 'GRAM' ? 'kg' : ing.unit === 'ML' ? 'L' : t('pieces')}
                    </span>
                </p>
                {ing.type === 'GENERAL' && ing.options && ing.options.filter(o => o.active).length > 0 && (
                    <div className="text-xs bg-gray-50 p-2 rounded mt-2 border border-gray-100">
                        <span className="font-semibold text-gray-500">{ing.options.filter(o => o.active).length} active options</span>
                    </div>
                )}
                </div>

                <div className="grid grid-cols-2 gap-2 border-t pt-3">
                    {ing.type === 'GENERAL' ? (
                        <button 
                            onClick={() => {
                                setShowAdjustModal({ id: ing.id, type: StockMovementType.IN });
                                setSelectedOptionId(''); // Reset selection
                                setIncomingCostPerPack(0);
                                setIncomingTotalCost(0);
                            }}
                            className="bg-green-50 text-green-700 hover:bg-green-100 py-2 px-3 rounded-lg text-sm font-medium flex justify-center items-center gap-1 transition-colors"
                        >
                            <Plus className="w-4 h-4" /> {t('stockIn')}
                        </button>
                    ) : (
                         <button 
                            disabled
                            className="bg-gray-50 text-gray-400 cursor-not-allowed py-2 px-3 rounded-lg text-sm font-medium flex justify-center items-center gap-1"
                            title={t('produceInstead')}
                        >
                            <Factory className="w-4 h-4" /> {t('stockIn')}
                        </button>
                    )}
                
                    <button 
                        onClick={() => setShowAdjustModal({ id: ing.id, type: StockMovementType.WASTE })}
                        className="bg-red-50 text-red-700 hover:bg-red-100 py-2 px-3 rounded-lg text-sm font-medium flex justify-center items-center gap-1 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" /> {t('waste')}
                    </button>
                </div>
            </div>
            ))}
        </div>
      )}

      {/* --- BRAND LIBRARY TAB --- */}
      {activeTab === 'library' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 animate-fade-in">
            <div className="p-4 bg-orange-50 border-b border-orange-100">
                <h3 className="font-bold text-lg text-primary flex items-center gap-2">
                    <Library className="w-5 h-5" /> {t('brandLibrary')}
                </h3>
                <p className="text-sm text-gray-600 mt-1">Manage all brand options and previously used items here.</p>
            </div>
            <div className="divide-y divide-gray-100">
                {ingredients.filter(i => i.type === 'GENERAL').map(ing => (
                    <div key={ing.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-center mb-3">
                            <div>
                                <h4 className="font-bold text-gray-800">{ing.name}</h4>
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">Base Unit: {t(ing.unit === 'GRAM' ? 'grams' : ing.unit === 'ML' ? 'ml' : 'pieces')}</span>
                            </div>
                            <button 
                                onClick={() => openOptionModal(ing.id)}
                                className="text-sm bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg flex items-center gap-2"
                            >
                                <Plus className="w-3 h-3" /> {t('addOption')}
                            </button>
                        </div>

                        {(!ing.options || ing.options.length === 0) ? (
                            <p className="text-sm text-gray-400 italic pl-4 border-l-2 border-gray-200">{t('noBrands')}</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {ing.options.map(opt => (
                                    <div key={opt.id} className={`p-3 rounded-lg border flex justify-between items-center ${opt.active ? 'bg-white border-gray-200' : 'bg-gray-100 border-gray-200 opacity-75'}`}>
                                        <div>
                                            <p className={`font-semibold text-sm ${opt.active ? 'text-gray-800' : 'text-gray-500 line-through'}`}>{opt.brandName}</p>
                                            <p className="text-xs text-gray-500">{opt.quantityPerPackage.toLocaleString()} {t(ing.unit === 'GRAM' ? 'grams' : ing.unit === 'ML' ? 'ml' : 'pieces')} / {opt.packageUnit}</p>
                                            <p className="text-xs font-bold text-primary mt-1">฿{opt.costPerPackage?.toLocaleString()} / pack</p>
                                        </div>
                                        <div className="flex gap-1">
                                            <button 
                                                onClick={() => toggleOptionStatus(ing.id, opt.id)}
                                                className={`p-1.5 rounded hover:bg-gray-200 ${opt.active ? 'text-green-600' : 'text-gray-400'}`}
                                                title={t('toggleStatus')}
                                            >
                                                {opt.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                            </button>
                                            <button 
                                                onClick={() => openOptionModal(ing.id, opt.id)}
                                                className="p-1.5 rounded hover:bg-gray-200 text-blue-600"
                                                title={t('editOption')}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
                
                {ingredients.filter(i => i.type === 'IN_HOUSE').length > 0 && (
                     <div className="p-4 bg-gray-50 text-center text-gray-400 text-sm italic">
                        {t('onlyGeneralBrands')}
                     </div>
                )}
            </div>
        </div>
      )}

      {/* Add Ingredient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">{t('addIngredient')}</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              
              {/* Type Selector */}
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('ingredientType')}</label>
                  <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewIng({...newIng, type: 'GENERAL'})}
                        className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-1 transition-all ${newIng.type === 'GENERAL' ? 'bg-orange-50 border-primary text-primary shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                          <ShoppingBag className="w-5 h-5" />
                          {t('typeGeneral')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewIng({...newIng, type: 'IN_HOUSE'})}
                        className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-1 transition-all ${newIng.type === 'IN_HOUSE' ? 'bg-blue-50 border-blue-600 text-blue-600 shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                          <Factory className="w-5 h-5" />
                          {t('typeInHouse')}
                      </button>
                  </div>
              </div>
              
              <div className="p-3 bg-gray-50 rounded-lg text-xs text-gray-600 border border-gray-100">
                  {newIng.type === 'GENERAL' ? t('generalDesc') : t('inHouseDesc')}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('ingredientName')}</label>
                <input required className="w-full border rounded-lg p-2" value={newIng.name} onChange={e => setNewIng({...newIng, name: e.target.value})} />
              </div>
              
              <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">{t('unit')}</label>
                   <select className="w-full border rounded-lg p-2" value={newIng.unit} onChange={e => setNewIng({...newIng, unit: e.target.value as UnitType})}>
                     <option value={UnitType.GRAM}>{t('grams')}</option>
                     <option value={UnitType.ML}>{t('ml')}</option>
                     <option value={UnitType.PIECE}>{t('pieces')}</option>
                   </select>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t('cancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm animate-fade-in">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                {showAdjustModal.type === StockMovementType.IN ? <Package className="text-green-600" /> : <Trash2 className="text-red-600" />}
                {showAdjustModal.type === StockMovementType.IN ? t('stockIn') : t('waste')}
            </h3>
            
            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              
              {/* Option Selection for Stock In (Only for GENERAL ingredients) */}
              {showAdjustModal.type === StockMovementType.IN && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('selectOption')}</label>
                      {ingredients.find(i => i.id === showAdjustModal.id)?.options?.filter(o => o.active).length === 0 ? (
                           <div className="text-red-500 text-sm mb-2">{t('noBrandsFound')}</div>
                      ) : (
                        <select 
                            required
                            className="w-full border rounded-lg p-2 mb-2 bg-white"
                            value={selectedOptionId}
                            onChange={(e) => handleStockInOptionChange(showAdjustModal.id, e.target.value)}
                        >
                            <option value="">-- Select Brand --</option>
                            {ingredients.find(i => i.id === showAdjustModal.id)?.options?.filter(o => o.active).map(opt => (
                                <option key={opt.id} value={opt.id}>
                                    {opt.brandName} - {opt.quantityPerPackage.toLocaleString()} / {opt.packageUnit}
                                </option>
                            ))}
                        </select>
                      )}
                  </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    {selectedOptionId ? t('quantity') + ` (${t('packs')})` : t('quantity')}
                </label>
                <input 
                    autoFocus 
                    type="number" 
                    required 
                    min="0.1"
                    step="any"
                    className="w-full border rounded-lg p-2 text-lg font-bold text-center text-primary" 
                    value={adjustQty} 
                    onChange={e => handleStockInQtyChange(parseFloat(e.target.value))} 
                />
              </div>

              {/* COST INPUT for Stock In */}
              {showAdjustModal.type === StockMovementType.IN && selectedOptionId && (
                  <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                    <div className="mb-2">
                        <label className="block text-xs font-medium text-gray-600">{t('costPerPack')}</label>
                        <input 
                            type="number"
                            className="w-full border border-orange-200 rounded p-1.5 text-sm"
                            value={incomingCostPerPack}
                            onChange={e => handleStockInCostPerPackChange(parseFloat(e.target.value))}
                        />
                    </div>
                      
                      <div>
                            <label className="block text-xs font-medium text-gray-600">{t('totalImportCost')}</label>
                            <input 
                                type="number"
                                className="w-full border border-orange-200 rounded p-1.5 font-bold text-gray-800"
                                value={incomingTotalCost}
                                onChange={e => setIncomingTotalCost(parseFloat(e.target.value))}
                            />
                      </div>
                  </div>
              )}

              {/* Total Calculation Preview (Units) */}
              {selectedOptionId && adjustQty > 0 && (
                <div className="text-center text-xs text-green-600 font-medium bg-green-50 p-2 rounded">
                    {t('totalQty')}: {(adjustQty * (ingredients.find(i => i.id === showAdjustModal.id)?.options?.find(o => o.id === selectedOptionId)?.quantityPerPackage || 0)).toLocaleString()}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('reason')}</label>
                <input className="w-full border rounded-lg p-2" value={adjustReason} onChange={e => setAdjustReason(e.target.value)} placeholder="Optional" />
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button type="button" onClick={() => setShowAdjustModal(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t('cancel')}</button>
                <button 
                    type="submit" 
                    disabled={showAdjustModal.type === StockMovementType.IN && !selectedOptionId}
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary disabled:bg-gray-300"
                >
                    {t('confirm')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Brand Option Form Modal (Add/Edit) */}
      {optionModal.isOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{optionModal.optionId ? t('editOption') : t('addOption')}</h3>
                    <button onClick={() => setOptionModal({ ...optionModal, isOpen: false })} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="bg-blue-50 p-3 rounded-lg mb-6 text-sm text-blue-800">
                    <p>Ingredient: <strong>{ingredients.find(i => i.id === optionModal.ingredientId)?.name}</strong></p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('brandName')}</label>
                        <input 
                            className="border rounded-lg p-2 w-full"
                            value={optionForm.brandName}
                            onChange={e => setOptionForm({...optionForm, brandName: e.target.value})}
                            placeholder="e.g. Aro Brand"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('packageUnit')}</label>
                            <input 
                                className="border rounded-lg p-2 w-full"
                                value={optionForm.packageUnit}
                                onChange={e => setOptionForm({...optionForm, packageUnit: e.target.value})}
                                placeholder="e.g. Bag, Bottle"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('qtyPerPack')}</label>
                            <input 
                                type="number"
                                className="border rounded-lg p-2 w-full"
                                value={optionForm.quantityPerPackage || ''}
                                onChange={e => setOptionForm({...optionForm, quantityPerPackage: parseFloat(e.target.value)})}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('costPerPack')}</label>
                        <input 
                            type="number"
                            className="border rounded-lg p-2 w-full"
                            value={optionForm.costPerPackage || ''}
                            onChange={e => setOptionForm({...optionForm, costPerPackage: parseFloat(e.target.value)})}
                            placeholder="e.g. 150"
                        />
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                        <input 
                            type="checkbox" 
                            id="activeOpt"
                            checked={optionForm.active}
                            onChange={e => setOptionForm({...optionForm, active: e.target.checked})}
                            className="w-4 h-4 text-primary"
                        />
                        <label htmlFor="activeOpt" className="text-sm text-gray-700 select-none">{t('active')}</label>
                    </div>
                    
                    <button 
                        onClick={handleOptionSubmit}
                        disabled={!optionForm.brandName || !optionForm.packageUnit || !optionForm.quantityPerPackage}
                        className="mt-6 w-full bg-primary hover:bg-secondary text-white py-2.5 rounded-lg flex justify-center items-center gap-2 disabled:bg-gray-300 transition-colors shadow-sm"
                    >
                        <Save className="w-4 h-4" /> {t('save')}
                    </button>
                </div>
            </div>
          </div>
      )}
    </div>
  );
};