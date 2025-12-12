import { Language } from './types';

export const TRANSLATIONS = {
  th: {
    appTitle: 'ระบบสต็อกพิซซ่า',
    dashboard: 'ภาพรวม',
    inventory: 'สต็อกวัตถุดิบ',
    recipes: 'สูตรอาหาร',
    sales: 'การขาย',
    reports: 'รายงาน',
    settings: 'ตั้งค่า',
    aiScan: 'สแกน AI',
    
    // Inventory
    addIngredient: 'เพิ่มวัตถุดิบ',
    ingredientName: 'ชื่อวัตถุดิบ (กลุ่ม)',
    ingredientType: 'ประเภทวัตถุดิบ',
    typeGeneral: 'วัตถุดบทั่วไป (ซื้อเข้า)',
    typeInHouse: 'In-House (ผลิตเอง)',
    unit: 'หน่วยตวง (ใช้งาน)',
    costPerUnit: 'ต้นทุนเฉลี่ย (ระบบคำนวณ)',
    currentStock: 'คงเหลือ',
    minStock: 'จุดสั่งซื้อ',
    actions: 'จัดการ',
    stockIn: 'รับเข้า (ซื้อ)',
    stockOut: 'ตัดออก',
    waste: 'ของเสีย/ทิ้ง',
    adjust: 'ปรับยอด',
    reason: 'เหตุผล',
    quantity: 'จำนวน',
    confirm: 'ยืนยัน',
    cancel: 'ยกเลิก',
    grams: 'กรัม',
    ml: 'มล.',
    pieces: 'ชิ้น',
    lowStockAlert: 'แจ้งเตือนสต็อกใกล้หมด',
    produceInstead: 'ต้องผลิตผ่านสูตร (Recipes)',
    generalDesc: 'วัตถุดิบที่ซื้อจากซัพพลายเออร์ มีหลายยี่ห้อ/ขนาด',
    inHouseDesc: 'วัตถุดิบที่ปรุง/เตรียมขึ้นเองจากสูตร (เช่น แป้งโดว์, ซอส)',
    
    // Options / Brand Library
    brandLibrary: 'คลังยี่ห้อ (เคยใช้)',
    stockInventory: 'สต็อกคงเหลือ',
    manageOptions: 'จัดการยี่ห้อ (Brands)',
    addOption: 'เพิ่มยี่ห้อใหม่',
    editOption: 'แก้ไขยี่ห้อ',
    brandName: 'ชื่อยี่ห้อ',
    packageUnit: 'หน่วยบรรจุ (เช่น ถุง, ขวด)',
    qtyPerPack: 'ปริมาณสุทธิต่อแพ็ค (กรัม/มล.)',
    costPerPack: 'ราคาซื้อต่อแพ็ค (บาท)',
    selectOption: 'เลือกยี่ห้อที่รับเข้า',
    noBrandsFound: 'ไม่พบยี่ห้อ (กรุณาเพิ่มในคลังยี่ห้อก่อน)',
    manualEntry: 'ระบุเอง (Manual)',
    packs: 'แพ็ค/หน่วย',
    totalQty: 'รวมปริมาณสุทธิ',
    totalImportCost: 'ราคารวม (บาท)',
    updateCostRef: 'อัปเดตราคาเข้าระบบ',
    status: 'สถานะ',
    active: 'ใช้งาน',
    inactive: 'ไม่ใช้งาน',
    toggleStatus: 'เปิด/ปิด การใช้งาน',
    noBrands: 'ยังไม่มีข้อมูลยี่ห้อ',
    onlyGeneralBrands: 'จัดการยี่ห้อได้เฉพาะวัตถุดิบประเภท "ทั่วไป"',
    
    // Recipes
    addRecipe: 'เพิ่มสูตร',
    recipeName: 'ชื่อเมนู / ชื่อสูตร',
    sellingPrice: 'ราคาขาย',
    ingredientsUsed: 'วัตถุดิบที่ใช้',
    costPerPizza: 'ต้นทุนต่อชุด',
    foodCost: 'ต้นทุนวัตถุดิบรวม',
    profit: 'กำไรขั้นต้น',
    produceItem: 'ผลิต/เตรียมของ',
    productionOutput: 'ผลิตเป็นวัตถุดิบ (สำหรับของเตรียม)',
    outputYield: 'จำนวนที่ได้ (Yield)',
    isPrepRecipe: 'เป็นสูตรเตรียมของ (Prep)',
    produce: 'ผลิต',
    batchSize: 'จำนวนชุดที่ผลิต',
    
    // Sales
    recordSale: 'บันทึกการขาย',
    selectMenu: 'เลือกเมนู',
    saleDate: 'วันที่ขาย',
    
    // Reports
    totalSales: 'ยอดขายรวม',
    totalCost: 'ต้นทุนรวม',
    netProfit: 'กำไรสุทธิ',
    dateRange: 'ช่วงวันที่',
    dailyUsage: 'การใช้วัตถุดิบ',
    monthlyCostReport: 'สรุปต้นทุนรายเดือน (สำหรับ Google Sheets)',
    copyToClipboard: 'คัดลอกตาราง',
    copySuccess: 'คัดลอกแล้ว!',
    selectMonth: 'เลือกเดือน',
    ingredient: 'วัตถุดิบ',
    quantityUsed: 'จำนวนที่ใช้',
    totalCostCalc: 'รวมต้นทุน',
    avgCostPerUnit: 'ต้นทุนเฉลี่ย/หน่วย',
    monthCol: 'เดือน/ปี',
    
    // AI
    analyzeImage: 'วิเคราะห์รูปภาพ',
    uploadInstruction: 'อัปโหลดรูปใบเสร็จหรือวัตถุดิบเพื่อวิเคราะห์',
    analyzing: 'กำลังวิเคราะห์...',
    aiResult: 'ผลลัพธ์จาก AI',
    useData: 'นำข้อมูลไปใช้',
    
    // General
    save: 'บันทึก',
    delete: 'ลบ',
    edit: 'แก้ไข',
    date: 'วันที่',
    thb: 'บาท',
  },
  en: {
    appTitle: 'Pizza Stock Pro',
    dashboard: 'Dashboard',
    inventory: 'Inventory',
    recipes: 'Recipes',
    sales: 'Sales',
    reports: 'Reports',
    settings: 'Settings',
    aiScan: 'AI Scan',
    
    // Inventory
    addIngredient: 'Add Ingredient',
    ingredientName: 'Ingredient Name',
    ingredientType: 'Ingredient Type',
    typeGeneral: 'General (Bought)',
    typeInHouse: 'In-House (Made)',
    unit: 'Usage Unit (Base)',
    costPerUnit: 'Avg Cost (Calculated)',
    currentStock: 'In Stock',
    minStock: 'Min Threshold',
    actions: 'Actions',
    stockIn: 'Stock In (Purchase)',
    stockOut: 'Stock Out',
    waste: 'Waste/Spoilage',
    adjust: 'Adjustment',
    reason: 'Reason',
    quantity: 'Quantity',
    confirm: 'Confirm',
    cancel: 'Cancel',
    grams: 'g',
    ml: 'ml',
    pieces: 'pcs',
    lowStockAlert: 'Low Stock Alert',
    produceInstead: 'Must produce via Recipes',
    generalDesc: 'Ingredients bought from suppliers (has Brands/Packages)',
    inHouseDesc: 'Ingredients made internally (e.g. Dough, Sauce)',
    
    // Options / Brand Library
    brandLibrary: 'Brand Library',
    stockInventory: 'Stock Inventory',
    manageOptions: 'Manage Brands',
    addOption: 'Add Brand',
    editOption: 'Edit Brand',
    brandName: 'Brand Name',
    packageUnit: 'Package Unit (e.g. Bag)',
    qtyPerPack: 'Net Qty per Pack',
    costPerPack: 'Cost per Pack (THB)',
    selectOption: 'Select Brand',
    noBrandsFound: 'No brands found (Add in Library first)',
    manualEntry: 'Manual Entry',
    packs: 'packs',
    totalQty: 'Total Net Qty',
    totalImportCost: 'Total Cost (THB)',
    updateCostRef: 'Update System Cost',
    status: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    toggleStatus: 'Toggle Status',
    noBrands: 'No brands added yet',
    onlyGeneralBrands: 'Only "General" ingredients can have brands',
    
    // Recipes
    addRecipe: 'Add Recipe',
    recipeName: 'Menu / Recipe Name',
    sellingPrice: 'Price',
    ingredientsUsed: 'Ingredients',
    costPerPizza: 'Cost per Set',
    foodCost: 'Food Cost',
    profit: 'Gross Profit',
    produceItem: 'Produce Batch',
    productionOutput: 'Output Ingredient (For Prep)',
    outputYield: 'Output Yield',
    isPrepRecipe: 'Is Prep Recipe?',
    produce: 'Produce',
    batchSize: 'Batch Size',
    
    // Sales
    recordSale: 'Record Sale',
    selectMenu: 'Select Menu',
    saleDate: 'Date',
    
    // Reports
    totalSales: 'Total Sales',
    totalCost: 'Total Cost',
    netProfit: 'Net Profit',
    dateRange: 'Date Range',
    dailyUsage: 'Daily Usage',
    monthlyCostReport: 'Monthly Cost Summary (for Google Sheets)',
    copyToClipboard: 'Copy Table',
    copySuccess: 'Copied!',
    selectMonth: 'Select Month',
    ingredient: 'Ingredient',
    quantityUsed: 'Quantity Used',
    totalCostCalc: 'Total Cost',
    avgCostPerUnit: 'Avg Cost/Unit',
    monthCol: 'Month/Year',

    // AI
    analyzeImage: 'Analyze Image',
    uploadInstruction: 'Upload receipt or ingredient photo to analyze',
    analyzing: 'Analyzing...',
    aiResult: 'AI Result',
    useData: 'Use Data',

    // General
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    date: 'Date',
    thb: 'THB',
  }
};

export const INITIAL_INGREDIENTS = [
  // Raw Ingredients (GENERAL)
  { 
      id: '1', 
      name: 'แป้งสาลี (Flour)', 
      type: 'GENERAL',
      unit: 'GRAM', 
      costPerUnit: 0.04, 
      currentStock: 5000, 
      minStockThreshold: 1000, 
      lastUpdated: new Date().toISOString(),
      options: [
          { id: 'opt1', brandName: 'Waow Brand', packageUnit: 'Bag', quantityPerPackage: 1000, costPerPackage: 40, active: true },
          { id: 'opt2', brandName: 'Elephant Brand', packageUnit: 'Bag', quantityPerPackage: 1000, costPerPackage: 45, active: true }
      ]
  },
  { 
      id: '2', 
      name: 'น้ำ (Water)', 
      type: 'GENERAL',
      unit: 'ML', 
      costPerUnit: 0.01, 
      currentStock: 10000, 
      minStockThreshold: 1000, 
      lastUpdated: new Date().toISOString() 
  },
  { 
      id: '3', 
      name: 'ยีสต์ (Yeast)', 
      type: 'GENERAL',
      unit: 'GRAM', 
      costPerUnit: 0.5, 
      currentStock: 500, 
      minStockThreshold: 100, 
      lastUpdated: new Date().toISOString(),
      options: [
          { id: 'opt3', brandName: 'Best Food', packageUnit: 'Pack', quantityPerPackage: 15, costPerPackage: 15, active: true }
      ]
  },
  { 
      id: '4', 
      name: 'เกลือ (Salt)', 
      type: 'GENERAL',
      unit: 'GRAM', 
      costPerUnit: 0.02, 
      currentStock: 1000, 
      minStockThreshold: 200, 
      lastUpdated: new Date().toISOString() 
  },
  { 
      id: '5', 
      name: 'น้ำมันมะกอก (Olive Oil)', 
      type: 'GENERAL',
      unit: 'ML', 
      costPerUnit: 0.25, 
      currentStock: 1000, 
      minStockThreshold: 200, 
      lastUpdated: new Date().toISOString(),
      options: [
          { id: 'opt4', brandName: 'Berlani', packageUnit: 'Bottle', quantityPerPackage: 750, costPerPackage: 180, active: true },
          { id: 'opt5', brandName: 'Champa', packageUnit: 'Bottle', quantityPerPackage: 800, costPerPackage: 160, active: true }
      ]
  },
  { id: '6', name: 'ชีสมอสซาเรลล่า (Mozzarella)', type: 'GENERAL', unit: 'GRAM', costPerUnit: 0.35, currentStock: 2000, minStockThreshold: 500, lastUpdated: new Date().toISOString() },
  { id: '7', name: 'เปปเปอโรนี (Pepperoni)', type: 'GENERAL', unit: 'GRAM', costPerUnit: 0.8, currentStock: 800, minStockThreshold: 200, lastUpdated: new Date().toISOString() },
  
  // In-House Ingredients (Produced)
  { id: '99', name: 'แป้งพิซซ่าก้อน (Pizza Dough Ball)', type: 'IN_HOUSE', unit: 'PIECE', costPerUnit: 5.0, currentStock: 10, minStockThreshold: 5, lastUpdated: new Date().toISOString() },
];

export const INITIAL_RECIPES = [
  {
    id: 'prep1',
    name: 'สูตรทำแป้งพิซซ่า (Pizza Dough Batch)',
    price: 0, 
    outputIngredientId: '99', // Produces 'Pizza Dough Ball'
    outputYield: 5, // Makes 5 balls
    ingredients: [
      { ingredientId: '1', quantity: 1000 }, // 1000g Flour
      { ingredientId: '2', quantity: 600 },  // 600ml Water
      { ingredientId: '3', quantity: 10 },   // 10g Yeast
      { ingredientId: '4', quantity: 20 },   // 20g Salt
      { ingredientId: '5', quantity: 30 },   // 30ml Oil
    ]
  },
  {
    id: 'menu1',
    name: 'Pizza Pepperoni',
    price: 299,
    ingredients: [
      { ingredientId: '99', quantity: 1 }, // Uses 1 Dough Ball (Semi-finished)
      { ingredientId: '6', quantity: 120 }, // 120g cheese
      { ingredientId: '7', quantity: 50 }, // 50g pepperoni
    ]
  }
];