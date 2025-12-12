import React, { useState, useMemo } from 'react';
import { useData } from './DataProvider';
import { useLanguage } from './LanguageProvider';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StockMovementType, UnitType } from '../types';
import { FileSpreadsheet, Copy, Check } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { sales, recipes, ingredients, stockLogs, getFormattedPrice } = useData();
  const { t } = useLanguage();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [copySuccess, setCopySuccess] = useState(false);

  // Aggregate Sales by Recipe for Charts
  const salesByRecipe = useMemo(() => recipes.map(recipe => {
    const recipeSales = sales.filter(s => s.recipeId === recipe.id);
    const totalQty = recipeSales.reduce((sum, s) => sum + s.quantity, 0);
    const totalRevenue = recipeSales.reduce((sum, s) => sum + s.totalAmount, 0);
    return {
      name: recipe.name,
      quantity: totalQty,
      revenue: totalRevenue
    };
  }).filter(item => item.quantity > 0), [recipes, sales]);

  // General KPIs
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  
  // Calculate total theoretical cost based on sales (Quick Estimate)
  const totalTheoreticalCost = sales.reduce((sum, sale) => {
    const recipe = recipes.find(r => r.id === sale.recipeId);
    if (!recipe) return sum;
    const costPerPizza = recipe.ingredients.reduce((c, item) => {
        const ing = ingredients.find(i => i.id === item.ingredientId);
        return c + (ing ? ing.costPerUnit * item.quantity : 0);
    }, 0);
    return sum + (costPerPizza * sale.quantity);
  }, 0);

  const netProfit = totalRevenue - totalTheoreticalCost;
  const COLORS = ['#F97316', '#FDBA74', '#FB923C', '#EA580C', '#C2410C'];

  // --- Monthly Cost Report Logic ---
  
  // 1. Filter logs for the selected month and types (OUT or WASTE)
  const monthlyLogs = useMemo(() => {
    return stockLogs.filter(log => {
        const logMonth = log.date.slice(0, 7); // YYYY-MM
        return logMonth === selectedMonth && (log.type === StockMovementType.OUT || log.type === StockMovementType.WASTE);
    });
  }, [stockLogs, selectedMonth]);

  // 2. Aggregate usage by Ingredient
  const aggregatedUsage = useMemo(() => {
    const map = new Map<string, {
        ingredientId: string;
        name: string;
        unit: string;
        quantityUsed: number;
        costPerUnit: number;
        totalCost: number;
    }>();

    monthlyLogs.forEach(log => {
        const ing = ingredients.find(i => i.id === log.ingredientId);
        if (!ing) return;

        const current = map.get(log.ingredientId) || {
            ingredientId: ing.id,
            name: ing.name,
            unit: ing.unit,
            quantityUsed: 0,
            costPerUnit: ing.costPerUnit, // Using current cost as approximation
            totalCost: 0
        };

        current.quantityUsed += log.quantity;
        current.totalCost += (log.quantity * ing.costPerUnit);
        
        map.set(log.ingredientId, current);
    });

    return Array.from(map.values()).sort((a, b) => b.totalCost - a.totalCost);
  }, [monthlyLogs, ingredients]);

  // Copy to Clipboard Function (TSV for Google Sheets)
  const handleCopyToClipboard = () => {
    // Headers matching the requested structure
    const headers = [
        t('monthCol'),
        t('ingredient'),
        t('quantityUsed'),
        t('unit'),
        t('avgCostPerUnit'),
        t('totalCostCalc')
    ];

    // Rows
    const rows = aggregatedUsage.map(item => [
        selectedMonth,
        item.name,
        item.quantityUsed,
        t(item.unit === 'GRAM' ? 'grams' : item.unit === 'ML' ? 'ml' : 'pieces' as any),
        item.costPerUnit.toFixed(2),
        item.totalCost.toFixed(2)
    ]);

    // Create TSV string (Tab Separated Values)
    const tsvContent = [
        headers.join("\t"),
        ...rows.map(r => r.join("\t"))
    ].join("\n");

    navigator.clipboard.writeText(tsvContent).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
  };

  const totalMonthlyCost = aggregatedUsage.reduce((sum, item) => sum + item.totalCost, 0);

  return (
    <div className="space-y-8 pb-10">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">{t('reports')}</h2>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-primary">
                <p className="text-sm text-gray-500 uppercase">{t('totalSales')}</p>
                <p className="text-2xl font-bold text-gray-800">{getFormattedPrice(totalRevenue)}</p>
            </div>
            <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-red-500">
                <p className="text-sm text-gray-500 uppercase">{t('totalCost')}</p>
                <p className="text-2xl font-bold text-gray-800">{getFormattedPrice(totalTheoreticalCost)}</p>
                <p className="text-xs text-gray-400 mt-1">(Theoretical based on sales)</p>
            </div>
            <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-green-500">
                <p className="text-sm text-gray-500 uppercase">{t('netProfit')}</p>
                <p className="text-2xl font-bold text-gray-800">{getFormattedPrice(netProfit)}</p>
            </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm h-80">
                <h3 className="font-bold mb-4 text-gray-700 text-center">Sales by Menu (Revenue)</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesByRecipe}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" hide />
                        <YAxis />
                        <Tooltip formatter={(value) => getFormattedPrice(value as number)} />
                        <Bar dataKey="revenue" fill="#F97316" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm h-80">
                <h3 className="font-bold mb-4 text-gray-700 text-center">Sales Quantity Distribution</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={salesByRecipe}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="quantity"
                        >
                            {salesByRecipe.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Monthly Cost Report Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div className="flex items-center gap-2">
                    <FileSpreadsheet className="text-green-600 w-6 h-6" />
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">{t('monthlyCostReport')}</h3>
                        <p className="text-xs text-gray-500">Copy table and paste directly into Google Sheets</p>
                    </div>
                </div>
                
                <div className="flex gap-2">
                    <input 
                        type="month" 
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="border rounded-lg px-3 py-2 text-sm bg-gray-50"
                    />
                    <button 
                        onClick={handleCopyToClipboard}
                        className={`px-4 py-2 rounded-lg text-sm flex items-center gap-2 shadow-sm transition-all ${
                            copySuccess 
                            ? 'bg-green-600 text-white' 
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                        {copySuccess ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copySuccess ? t('copySuccess') : t('copyToClipboard')}
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-gray-100 text-gray-700 font-bold border-b border-gray-200">
                        <tr>
                            <th className="p-3 border-r border-gray-200">{t('monthCol')}</th>
                            <th className="p-3 border-r border-gray-200">{t('ingredient')}</th>
                            <th className="p-3 text-right border-r border-gray-200">{t('quantityUsed')}</th>
                            <th className="p-3 text-center border-r border-gray-200">{t('unit')}</th>
                            <th className="p-3 text-right border-r border-gray-200">{t('avgCostPerUnit')}</th>
                            <th className="p-3 text-right">{t('totalCostCalc')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {aggregatedUsage.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-6 text-center text-gray-400">
                                    No data found for {selectedMonth}
                                </td>
                            </tr>
                        ) : (
                            aggregatedUsage.map((item) => (
                                <tr key={item.ingredientId} className="hover:bg-gray-50">
                                    <td className="p-3 border-r border-gray-100 text-gray-500">{selectedMonth}</td>
                                    <td className="p-3 border-r border-gray-100 font-medium text-gray-900">{item.name}</td>
                                    <td className="p-3 text-right border-r border-gray-100">{item.quantityUsed.toLocaleString()}</td>
                                    <td className="p-3 text-center border-r border-gray-100 text-gray-500">{t(item.unit === 'GRAM' ? 'grams' : item.unit === 'ML' ? 'ml' : 'pieces' as any)}</td>
                                    <td className="p-3 text-right border-r border-gray-100 text-gray-500">฿{item.costPerUnit.toFixed(2)}</td>
                                    <td className="p-3 text-right font-bold text-gray-800">{getFormattedPrice(item.totalCost)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {aggregatedUsage.length > 0 && (
                        <tfoot className="bg-gray-50 font-bold border-t border-gray-200">
                            <tr>
                                <td colSpan={5} className="p-3 text-right border-r border-gray-200">Total Monthly Cost:</td>
                                <td className="p-3 text-right text-primary">{getFormattedPrice(totalMonthlyCost)}</td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
            
            <div className="mt-4 text-xs text-gray-400 text-right">
                * Values are aggregated from all stock movements (Production, Sales, Waste) for the selected month.
            </div>
        </div>
    </div>
  );
};