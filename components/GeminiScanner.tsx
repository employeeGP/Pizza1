import React, { useState } from 'react';
import { Camera, Upload, Check, Loader2, AlertCircle, FileText, Package, Coins } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { analyzeImage } from '../services/geminiService';

interface ScannedItem {
  name: string;
  quantity: number;
  unit: string;
  price: number;
  category: string;
  confidence: string;
}

export const GeminiScanner: React.FC = () => {
  const { t } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [scannedData, setScannedData] = useState<ScannedItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setScannedData(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setLoading(true);
    setScannedData(null);
    setError(null);

    try {
      // Prompt optimized for "Gemini 3 Pro" to return JSON structure with prices
      const prompt = `
        You are an inventory assistant for a Pizza Restaurant in Thailand.
        Analyze this image and identify food ingredients, receipt items, or pizza dishes.
        
        Return a **JSON array** of objects with the following schema:
        {
            "name": "Name of the item in Thai (e.g. แป้งพิซซ่า, มะเขือเทศ)",
            "quantity": "Estimated quantity value (number)",
            "unit": "Unit in Thai (e.g. กรัม, ชิ้น, ถุง, กก.)",
            "price": "Price in THB if visible on receipt, otherwise 0 (number)",
            "category": "One of: 'Ingredient' (วัตถุดิบ), 'Menu Item' (เมนู), 'Receipt' (ใบเสร็จ), 'Other' (อื่นๆ)",
            "confidence": "High, Medium, or Low"
        }
        
        If the image is a receipt, extract the items and their prices.
        If the image is raw food, estimate what it is and set price to 0.
        Ensure the output is strictly valid JSON.
      `;
      
      const jsonText = await analyzeImage(image, prompt, 'application/json');
      
      if (jsonText) {
        try {
            const parsedData = JSON.parse(jsonText);
            // Handle case where model might wrap array in an object key
            const items = Array.isArray(parsedData) ? parsedData : (parsedData.items || []);
            
            if (items.length > 0) {
                setScannedData(items);
            } else {
                setError("ไม่พบรายการสินค้าในภาพ (No items found)");
            }
        } catch (e) {
            console.error("JSON Parse Error", e);
            setError("เกิดข้อผิดพลาดในการแปลผลข้อมูล (Data parsing error)");
        }
      } else {
        setError("ไม่พบข้อมูล (No data found)");
      }
    } catch (error) {
      console.error(error);
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI");
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = scannedData ? scannedData.reduce((sum, item) => sum + (item.price || 0), 0) : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Camera className="w-6 h-6 text-primary" />
          {t('aiScan')}
        </h2>
        
        <p className="text-gray-600 mb-4">{t('uploadInstruction')}</p>

        <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 bg-gray-50 hover:bg-gray-100 transition cursor-pointer relative">
            <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {image ? (
                <img src={image} alt="Preview" className="max-h-64 rounded shadow-md object-contain" />
            ) : (
                <div className="text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <span className="text-sm text-gray-500">Tap to upload or take photo</span>
                </div>
            )}
        </div>

        {image && (
            <button
                onClick={handleAnalyze}
                disabled={loading}
                className={`mt-4 w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 text-white font-medium shadow-sm transition-colors ${loading ? 'bg-gray-400' : 'bg-primary hover:bg-secondary'}`}
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
                {loading ? t('analyzing') : t('analyzeImage')}
            </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-5 h-5" />
            {error}
        </div>
      )}

      {scannedData && scannedData.length > 0 && (
        <div className="animate-fade-in space-y-6">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <div className="flex items-center justify-between mb-2">
                    <h4 className="text-gray-500 text-sm font-medium uppercase">Total Items</h4>
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                        <Package className="w-5 h-5" />
                    </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-800">{scannedData.length}</p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                    <div className="flex items-center justify-between mb-2">
                    <h4 className="text-gray-500 text-sm font-medium uppercase">Total Amount Paid</h4>
                    <div className="p-2 bg-green-50 rounded-lg text-green-600">
                        <Coins className="w-5 h-5" />
                    </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-800">฿{totalAmount.toLocaleString()}</p>
                </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 bg-orange-50 border-b border-orange-100 flex justify-between items-center">
                <h3 className="font-bold text-primary flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    {t('aiResult')}
                </h3>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                        <tr>
                            <th className="p-4">รายการ (Name)</th>
                            <th className="p-4 text-center">จำนวน (Qty)</th>
                            <th className="p-4 text-center">หน่วย (Unit)</th>
                            <th className="p-4 text-right">ราคา (Price)</th>
                            <th className="p-4">ประเภท (Category)</th>
                            <th className="p-4 text-right">ความมั่นใจ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {scannedData.map((item, idx) => (
                            <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-medium text-gray-900">{item.name}</td>
                                <td className="p-4 text-center">{item.quantity}</td>
                                <td className="p-4 text-center text-gray-500">{item.unit}</td>
                                <td className="p-4 text-right font-medium text-gray-700">
                                    {item.price > 0 ? `฿${item.price.toLocaleString()}` : '-'}
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium 
                                        ${item.category === 'Ingredient' ? 'bg-green-100 text-green-700' : 
                                        item.category === 'Menu Item' ? 'bg-orange-100 text-orange-700' : 
                                        'bg-gray-100 text-gray-700'}`}>
                                        {item.category}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <span className={`text-xs ${item.confidence === 'High' ? 'text-green-600' : 'text-yellow-600'}`}>
                                        {item.confidence}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-4 bg-gray-50 border-t flex justify-end gap-2">
                <button className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2" onClick={() => setScannedData(null)}>
                    Discard
                </button>
                <button className="text-sm bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg shadow-sm" onClick={() => alert("This would auto-fill the inventory form in the full version.")}>
                    {t('useData')}
                </button>
            </div>
            </div>
        </div>
      )}
    </div>
  );
};