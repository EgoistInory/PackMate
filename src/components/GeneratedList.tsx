import React, { useState } from 'react';
import { ChevronLeft, Save, Info, Plus, Trash2, Edit2, Check, Lightbulb, CheckCircle2, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GeneratedPackingList, Item, Trip } from '../types';

type GeneratedListProps = {
  key?: string;
  data: {
    destination: string;
    startDate: string;
    endDate: string;
    duration: number;
    activities: string[];
    generatedList: GeneratedPackingList;
  };
  onSave: (trip: Trip) => void;
  onNavigate: (view: 'home' | 'create' | 'createScenario' | 'generated' | 'details', data?: any) => void;
};

export default function GeneratedList({ data, onSave, onNavigate }: GeneratedListProps) {
  const [categories, setCategories] = useState(data.generatedList.categories);
  const [editingItem, setEditingItem] = useState<{ categoryIdx: number; itemIdx: number } | null>(null);
  const [editName, setEditName] = useState('');
  const [editQuantity, setEditQuantity] = useState(1);
  const [newItemName, setNewItemName] = useState('');
  const [activeCategoryIdx, setActiveCategoryIdx] = useState<number | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [filter, setFilter] = useState<'all' | 'unpacked' | 'packed'>('all');

  const handleSave = () => {
    const items: Item[] = [];
    categories.forEach(cat => {
      cat.items.forEach(item => {
        items.push({
          id: Math.random().toString(36).substr(2, 9),
          name: item.name,
          category: cat.name,
          packed: !!item.packed,
          quantity: item.quantity,
          reason: item.reason
        });
      });
    });

    const newTrip: Trip = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${data.destination}之旅`,
      destination: data.destination,
      startDate: data.startDate,
      endDate: data.endDate,
      duration: data.duration,
      activities: data.activities,
      items,
      weatherForecast: data.generatedList.weatherForecast,
      packingTips: data.generatedList.packingTips
    };

    onSave(newTrip);
  };

  const togglePacked = (categoryIdx: number, itemIdx: number) => {
    const newCategories = [...categories];
    const item = newCategories[categoryIdx].items[itemIdx];
    item.packed = !item.packed;
    setCategories(newCategories);
  };

  const removeItem = (categoryIdx: number, itemIdx: number) => {
    const newCategories = [...categories];
    newCategories[categoryIdx].items.splice(itemIdx, 1);
    setCategories(newCategories);
  };

  const startEdit = (categoryIdx: number, itemIdx: number, item: any) => {
    setEditingItem({ categoryIdx, itemIdx });
    setEditName(item.name);
    setEditQuantity(item.quantity);
  };

  const saveEdit = () => {
    if (!editingItem || !editName.trim()) return;
    const newCategories = [...categories];
    newCategories[editingItem.categoryIdx].items[editingItem.itemIdx].name = editName;
    newCategories[editingItem.categoryIdx].items[editingItem.itemIdx].quantity = editQuantity;
    setCategories(newCategories);
    setEditingItem(null);
  };

  const addItem = (categoryIdx: number) => {
    if (!newItemName.trim()) return;
    const newCategories = [...categories];
    newCategories[categoryIdx].items.push({
      name: newItemName,
      quantity: 1
    });
    setCategories(newCategories);
    setNewItemName('');
    setActiveCategoryIdx(null);
  };

  const addCategory = () => {
    if (!newCategoryName.trim()) return;
    setCategories([...categories, { name: newCategoryName, items: [] }]);
    setNewCategoryName('');
    setIsAddingCategory(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-ios-bg pb-24"
    >
      <header className="pt-16 pb-4 px-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-ios-separator/30 flex items-center justify-between">
        <button 
          onClick={() => onNavigate('create')}
          className="p-2 -ml-2 text-ios-blue active:opacity-50 transition-opacity flex items-center"
        >
          <ChevronLeft className="w-7 h-7" />
          <span className="text-[17px]">返回</span>
        </button>
        <h1 className="text-xl font-semibold absolute left-1/2 -translate-x-1/2">打包清单</h1>
        <button 
          onClick={handleSave}
          className="text-ios-blue font-semibold text-[17px] active:opacity-50 transition-opacity"
        >
          保存
        </button>
      </header>

      <main className="p-4 space-y-6">
        {/* Weather Info */}
        <div className="bg-ios-blue/10 rounded-2xl p-4 border border-ios-blue/20">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-ios-blue shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[15px] font-semibold text-ios-blue mb-1">天气与建议</h3>
              <p className="text-[14px] text-ios-blue/80 leading-relaxed">
                {data.generatedList.weatherForecast}
              </p>
            </div>
          </div>
        </div>

        {/* Packing Tips */}
        {data.generatedList.packingTips && data.generatedList.packingTips.length > 0 && (
          <div className="bg-ios-orange/10 rounded-2xl p-4 border border-ios-orange/20">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-ios-orange shrink-0 mt-0.5" />
              <div>
                <h3 className="text-[15px] font-semibold text-ios-orange mb-2">打包与出行建议</h3>
                <ul className="space-y-2">
                  {data.generatedList.packingTips.map((tip, idx) => (
                    <li key={idx} className="text-[14px] text-ios-orange/90 leading-relaxed flex items-start gap-2">
                      <span className="shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-ios-orange/50" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Categories */}
        <div className="space-y-6">
          {categories.map((category, cIdx) => (
            <section key={cIdx} className="space-y-2">
              <h2 className="text-[13px] font-semibold text-ios-gray uppercase tracking-wider pl-4">
                {category.name}
              </h2>
              <div className="bg-white rounded-2xl overflow-hidden border border-black/5 divide-y divide-ios-separator/30">
                <AnimatePresence>
                  {category.items.map((item, iIdx) => (
                    <motion.div 
                      key={iIdx}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="group"
                    >
                      {editingItem?.categoryIdx === cIdx && editingItem?.itemIdx === iIdx ? (
                        <div className="p-3 flex items-center gap-2 bg-ios-bg/50">
                          <input 
                            type="text" 
                            value={editName}
                            onChange={e => setEditName(e.target.value)}
                            className="flex-1 bg-white border border-ios-separator rounded-lg px-3 py-2 text-[15px] outline-none focus:border-ios-blue"
                            autoFocus
                          />
                          <input 
                            type="number" 
                            min="1"
                            value={editQuantity}
                            onChange={e => setEditQuantity(parseInt(e.target.value) || 1)}
                            className="w-16 bg-white border border-ios-separator rounded-lg px-3 py-2 text-[15px] outline-none focus:border-ios-blue text-center"
                          />
                          <button 
                            onClick={saveEdit}
                            className="p-2 text-ios-green bg-ios-green/10 rounded-lg"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 flex items-center justify-between ios-active transition-colors">
                          <div className="flex-1 pr-4">
                            <div className="flex items-center gap-2">
                              <span className="text-[17px]">{item.name}</span>
                              {item.quantity > 1 && (
                                <span className="text-[13px] font-medium text-ios-gray bg-ios-gray/10 px-2 py-0.5 rounded-full">
                                  x{item.quantity}
                                </span>
                              )}
                            </div>
                            {item.reason && (
                              <p className="text-[13px] text-ios-gray mt-1 line-clamp-1">{item.reason}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => startEdit(cIdx, iIdx, item)}
                              className="p-2 text-ios-gray hover:text-ios-blue transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => removeItem(cIdx, iIdx)}
                              className="p-2 text-ios-gray hover:text-ios-red transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {/* Add new item row */}
                {activeCategoryIdx === cIdx ? (
                  <div className="p-3 flex items-center gap-2 bg-ios-bg/30">
                    <input 
                      type="text" 
                      placeholder="添加新物品..."
                      value={newItemName}
                      onChange={e => setNewItemName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addItem(cIdx)}
                      className="flex-1 bg-white border border-ios-separator rounded-lg px-3 py-2 text-[15px] outline-none focus:border-ios-blue"
                      autoFocus
                    />
                    <button 
                      onClick={() => addItem(cIdx)}
                      className="p-2 text-ios-blue bg-ios-blue/10 rounded-lg font-medium text-[15px]"
                    >
                      添加
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setActiveCategoryIdx(cIdx)}
                    className="w-full p-4 flex items-center gap-2 text-ios-blue ios-active transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    <span className="text-[17px]">添加物品</span>
                  </button>
                )}
              </div>
            </section>
          ))}
          
          {/* Add Category Section */}
          {isAddingCategory ? (
            <div className="bg-white rounded-2xl p-4 border border-black/5 shadow-sm space-y-3">
              <h2 className="text-[13px] font-semibold text-ios-gray uppercase tracking-wider">
                新建分类
              </h2>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  placeholder="分类名称 (如: 摄影器材)"
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCategory()}
                  className="flex-1 bg-ios-bg border border-ios-separator rounded-lg px-3 py-2 text-[15px] outline-none focus:border-ios-blue"
                  autoFocus
                />
                <button 
                  onClick={addCategory}
                  className="p-2 text-white bg-ios-blue rounded-lg font-medium text-[15px] px-4"
                >
                  确定
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setIsAddingCategory(true)}
              className="w-full bg-white rounded-2xl p-4 border border-black/5 border-dashed flex items-center justify-center gap-2 text-ios-gray hover:text-ios-blue hover:border-ios-blue/50 transition-colors active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              <span className="text-[15px] font-medium">添加自定义分类</span>
            </button>
          )}
        </div>
      </main>
    </motion.div>
  );
}
