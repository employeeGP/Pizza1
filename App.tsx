import React, { useState } from 'react';
import { ViewState } from './types';
import { LanguageProvider, useLanguage } from './components/LanguageProvider';
import { DataProvider, useData } from './components/DataProvider';
import { Layout } from './components/Layout';
import { InventoryView } from './components/InventoryView';
import { RecipeView } from './components/RecipeView';
import { SalesView } from './components/SalesView';
import { ReportsView } from './components/ReportsView';
import { GeminiScanner } from './components/GeminiScanner';
import { AlertTriangle, TrendingUp, Package } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { ingredients, sales, getFormattedPrice } = useData();
    const { t } = useLanguage();

    const lowStockItems = ingredients.filter(i => i.currentStock <= i.minStockThreshold);
    const todaySales = sales.filter(s => new Date(s.date).toDateString() === new Date().toDateString());
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">{t('dashboard')}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-5 text-white shadow-lg shadow-orange-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-orange-100 text-sm font-medium">Daily Sales</p>
                            <h3 className="text-3xl font-bold mt-1">{getFormattedPrice(todayRevenue)}</h3>
                        </div>
                        <div className="bg-white/20 p-2 rounded-lg">
                            <TrendingUp className="text-white" />
                        </div>
                    </div>
                    <p className="text-sm mt-4 text-orange-100">{todaySales.length} orders today</p>
                </div>

                <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-500 text-sm font-medium">Low Stock Alerts</p>
                            <h3 className="text-3xl font-bold mt-1 text-gray-800">{lowStockItems.length}</h3>
                        </div>
                        <div className="bg-red-50 p-2 rounded-lg">
                            <AlertTriangle className="text-red-500" />
                        </div>
                    </div>
                    <p className="text-sm mt-4 text-red-500 font-medium">Action needed</p>
                </div>
                
                 <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-gray-500 text-sm font-medium">Total Ingredients</p>
                            <h3 className="text-3xl font-bold mt-1 text-gray-800">{ingredients.length}</h3>
                        </div>
                        <div className="bg-blue-50 p-2 rounded-lg">
                            <Package className="text-blue-500" />
                        </div>
                    </div>
                    <p className="text-sm mt-4 text-green-600 font-medium">Active items</p>
                </div>
            </div>

            {lowStockItems.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                    <h3 className="font-bold text-red-700 flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-5 h-5" /> {t('lowStockAlert')}
                    </h3>
                    <ul className="space-y-1">
                        {lowStockItems.map(item => (
                            <li key={item.id} className="text-sm text-red-600 flex justify-between">
                                <span>{item.name}</span>
                                <span className="font-mono font-bold">{item.currentStock} left</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}


const AppContent: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');

  return (
    <Layout currentView={view} onNavigate={setView}>
      {view === 'dashboard' && <Dashboard />}
      {view === 'inventory' && <InventoryView />}
      {view === 'recipes' && <RecipeView />}
      {view === 'sales' && <SalesView />}
      {view === 'reports' && <ReportsView />}
      {view === 'ai-scan' && <GeminiScanner />}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </LanguageProvider>
  );
};

export default App;