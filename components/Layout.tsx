import React from 'react';
import { ViewState } from '../types';
import { useLanguage } from './LanguageProvider';
import { LayoutDashboard, Package, ChefHat, ShoppingCart, BarChart3, Settings, Camera, Pizza } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children }) => {
  const { t, language, setLanguage } = useLanguage();

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'inventory', label: t('inventory'), icon: Package },
    { id: 'recipes', label: t('recipes'), icon: ChefHat },
    { id: 'sales', label: t('sales'), icon: ShoppingCart },
    { id: 'reports', label: t('reports'), icon: BarChart3 },
    { id: 'ai-scan', label: t('aiScan'), icon: Camera },
  ];

  return (
    <div className="min-h-screen bg-orange-50/30 flex flex-col md:flex-row">
      {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
      <nav className="bg-white border-r border-orange-100 w-full md:w-64 flex-shrink-0 flex flex-col fixed md:relative bottom-0 z-10 md:h-screen shadow-lg md:shadow-none order-2 md:order-1">
        <div className="p-6 hidden md:flex items-center gap-3">
          <div className="bg-primary p-2 rounded-full text-white">
            <Pizza size={24} />
          </div>
          <h1 className="text-xl font-bold text-orange-900 tracking-tight">PizzaPro</h1>
        </div>
        
        <div className="flex md:flex-col overflow-x-auto md:overflow-visible flex-1 px-2 md:px-4 py-2 md:py-0 gap-1">
          {navItems.map(item => {
             const isActive = currentView === item.id;
             return (
               <button
                 key={item.id}
                 onClick={() => onNavigate(item.id as ViewState)}
                 className={`flex flex-col md:flex-row items-center md:gap-3 p-3 rounded-lg transition-all text-sm md:text-base whitespace-nowrap flex-1 md:flex-none
                   ${isActive ? 'bg-orange-100 text-primary font-semibold' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                 `}
               >
                 <item.icon size={20} className={isActive ? 'text-primary' : ''} />
                 <span>{item.label}</span>
               </button>
             );
          })}
        </div>

        <div className="hidden md:block p-4 mt-auto border-t">
            <div className="flex items-center justify-between text-sm text-gray-500">
               <span>Language</span>
               <button 
                onClick={() => setLanguage(language === 'th' ? 'en' : 'th')}
                className="font-bold text-primary hover:underline"
               >
                 {language === 'th' ? 'TH' : 'EN'}
               </button>
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen order-1 md:order-2 pb-20 md:pb-0">
        <header className="bg-white border-b border-orange-100 p-4 sticky top-0 z-20 flex justify-between items-center md:hidden shadow-sm">
           <div className="flex items-center gap-2">
                <div className="bg-primary p-1.5 rounded-full text-white">
                    <Pizza size={18} />
                </div>
                <h1 className="font-bold text-lg text-gray-800">{t('appTitle')}</h1>
           </div>
           <button 
                onClick={() => setLanguage(language === 'th' ? 'en' : 'th')}
                className="text-xs font-bold bg-gray-100 px-2 py-1 rounded text-gray-600 border"
           >
             {language === 'th' ? 'TH' : 'EN'}
           </button>
        </header>
        
        <div className="p-4 md:p-8 max-w-7xl mx-auto animate-fade-in">
           {children}
        </div>
      </main>
    </div>
  );
};