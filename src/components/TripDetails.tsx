import React, { useState, useRef } from 'react';
import { ChevronLeft, CheckCircle2, Circle, Search, Filter, Plus, Download, Share, FileText, Image as ImageIcon, File as FilePdf, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Trip, Item } from '../types';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

type TripDetailsProps = {
  key?: string;
  trip: Trip;
  onUpdate: (trip: Trip) => void;
  onNavigate: (view: 'home' | 'create' | 'createScenario' | 'generated' | 'details', data?: any) => void;
};

export default function TripDetails({ trip, onUpdate, onNavigate }: TripDetailsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unpacked' | 'packed'>('all');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [emptyCategories, setEmptyCategories] = useState<string[]>([]);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const toggleItem = (itemId: string) => {
    const newItems = trip.items.map(item => 
      item.id === itemId ? { ...item, packed: !item.packed } : item
    );
    onUpdate({ ...trip, items: newItems });
  };

  const addItem = (category: string) => {
    if (!newItemName.trim()) return;
    const newItem: Item = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItemName,
      category,
      packed: false,
      quantity: 1
    };
    onUpdate({ ...trip, items: [...trip.items, newItem] });
    setNewItemName('');
    setActiveCategory(null);
    setEmptyCategories(prev => prev.filter(c => c !== category));
  };

  const addCategory = () => {
    if (!newCategoryName.trim()) return;
    if (!categories.includes(newCategoryName) && !emptyCategories.includes(newCategoryName)) {
      setEmptyCategories([...emptyCategories, newCategoryName]);
    }
    setNewCategoryName('');
    setIsAddingCategory(false);
    setActiveCategory(newCategoryName);
  };

  const generateTextContent = () => {
    let content = `${trip.destination} 行程打包清单\n`;
    content += `出行日期: ${trip.startDate} - ${trip.endDate} (${trip.duration}天)\n\n`;

    const allCategories = Array.from(new Set(trip.items.map(i => i.category)));
    
    allCategories.forEach(category => {
      content += `[${category}]\n`;
      const categoryItems = trip.items.filter(i => i.category === category);
      categoryItems.forEach(item => {
        const status = item.packed ? '[x]' : '[ ]';
        const quantity = item.quantity && item.quantity > 1 ? ` x${item.quantity}` : '';
        content += `${status} ${item.name}${quantity}\n`;
      });
      content += '\n';
    });
    return content;
  };

  const exportText = () => {
    const content = generateTextContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${trip.destination}打包清单.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const exportImage = async () => {
    if (!listRef.current) return;
    try {
      const canvas = await html2canvas(listRef.current, {
        scale: 2,
        backgroundColor: '#F2F2F7',
        windowWidth: listRef.current.scrollWidth,
        windowHeight: listRef.current.scrollHeight
      });
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `${trip.destination}打包清单.png`;
      link.click();
    } catch (err) {
      console.error('Failed to export image', err);
    }
    setShowExportMenu(false);
  };

  const exportPDF = async () => {
    if (!listRef.current) return;
    try {
      const canvas = await html2canvas(listRef.current, {
        scale: 2,
        backgroundColor: '#F2F2F7',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${trip.destination}打包清单.pdf`);
    } catch (err) {
      console.error('Failed to export PDF', err);
    }
    setShowExportMenu(false);
  };

  const shareList = async () => {
    const text = generateTextContent();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${trip.destination}打包清单`,
          text: text,
        });
      } catch (err) {
        console.error('Error sharing', err);
      }
    } else {
      // Fallback to copy to clipboard
      navigator.clipboard.writeText(text);
      alert('清单已复制到剪贴板，您可以去微信/微博/小红书粘贴分享啦！');
    }
    setShowExportMenu(false);
  };

  // Group items by category
  const categories = Array.from(new Set(trip.items.map(i => i.category)));
  
  const filteredItems = trip.items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' ? true : filter === 'packed' ? item.packed : !item.packed;
    return matchesSearch && matchesFilter;
  });

  const packedCount = trip.items.filter(i => i.packed).length;
  const totalCount = trip.items.length;
  const progress = totalCount === 0 ? 0 : Math.round((packedCount / totalCount) * 100);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-ios-bg pb-24"
    >
      <header className="pt-16 pb-4 px-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-ios-separator/30">
        <div className="flex items-center justify-between mb-4 relative">
          <button 
            onClick={() => onNavigate('home')}
            className="p-2 -ml-2 text-ios-blue active:opacity-50 transition-opacity flex items-center"
          >
            <ChevronLeft className="w-7 h-7" />
            <span className="text-[17px]">我的行程</span>
          </button>
          <button 
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="p-2 -mr-2 text-ios-blue active:opacity-50 transition-opacity flex items-center gap-1"
          >
            <Share className="w-5 h-5" />
            <span className="text-[15px]">分享/导出</span>
          </button>

          {/* Export Menu */}
          <AnimatePresence>
            {showExportMenu && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40"
                  onClick={() => setShowExportMenu(false)}
                />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="absolute top-12 right-0 bg-white rounded-xl shadow-lg border border-black/5 overflow-hidden z-50 w-48"
                >
                  <div className="flex flex-col divide-y divide-ios-separator/30">
                    <button onClick={shareList} className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-ios-bg transition-colors text-left">
                      <Share className="w-4 h-4 text-ios-blue" />
                      <span>分享给好友</span>
                    </button>
                    <button onClick={exportImage} className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-ios-bg transition-colors text-left">
                      <ImageIcon className="w-4 h-4 text-ios-green" />
                      <span>保存为图片</span>
                    </button>
                    <button onClick={exportPDF} className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-ios-bg transition-colors text-left">
                      <FilePdf className="w-4 h-4 text-ios-red" />
                      <span>导出为 PDF</span>
                    </button>
                    <button onClick={exportText} className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-ios-bg transition-colors text-left">
                      <FileText className="w-4 h-4 text-ios-gray" />
                      <span>导出为备忘录</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
        
        <div className="px-2">
          <h1 className="text-3xl font-bold tracking-tight mb-1">{trip.destination}</h1>
          <p className="text-[15px] text-ios-gray">
            {trip.startDate} - {trip.endDate} · {trip.duration}天
          </p>
          
          {/* Progress Bar */}
          <div className="mt-6 mb-2">
            <div className="flex justify-between text-[13px] font-medium text-ios-gray mb-2">
              <span>打包进度</span>
              <span>{packedCount} / {totalCount} ({progress}%)</span>
            </div>
            <div className="h-2.5 bg-ios-separator/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-ios-blue rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main ref={listRef} className="p-4 space-y-6">
        {/* Search and Filter */}
        <div className="flex gap-2">
          <div className="flex-1 bg-white rounded-xl flex items-center px-3 py-2 border border-black/5">
            <Search className="w-5 h-5 text-ios-gray mr-2" />
            <input 
              type="text" 
              placeholder="搜索物品..." 
              className="flex-1 bg-transparent outline-none text-[15px]"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="bg-white rounded-xl flex border border-black/5 p-1 overflow-hidden">
            {(['all', 'unpacked', 'packed'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  filter === f ? 'bg-ios-bg text-black' : 'text-ios-gray'
                }`}
              >
                {f === 'all' ? '全部' : f === 'unpacked' ? '未打包' : '已打包'}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="space-y-6">
          {[...categories, ...emptyCategories].map(category => {
            const categoryItems = filteredItems.filter(i => i.category === category);
            if (categoryItems.length === 0 && !emptyCategories.includes(category)) return null;

            return (
              <section key={category} className="space-y-2">
                <h2 className="text-[13px] font-semibold text-ios-gray uppercase tracking-wider pl-4">
                  {category}
                </h2>
                <div className="bg-white rounded-2xl overflow-hidden border border-black/5 divide-y divide-ios-separator/30">
                  {categoryItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(item.id)}
                      className="w-full p-4 flex items-center gap-4 ios-active transition-colors text-left"
                    >
                      <div className="shrink-0 transition-transform active:scale-90">
                        {item.packed ? (
                          <CheckCircle2 className="w-6 h-6 text-ios-blue fill-ios-blue/10" />
                        ) : (
                          <Circle className="w-6 h-6 text-ios-separator" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[17px] transition-all duration-300 ${item.packed ? 'text-ios-gray line-through opacity-60' : 'text-black'}`}>
                            {item.name}
                          </span>
                          {item.quantity && item.quantity > 1 && (
                            <span className={`text-[13px] font-medium px-2 py-0.5 rounded-full transition-colors ${item.packed ? 'text-ios-gray/60 bg-ios-gray/5' : 'text-ios-gray bg-ios-gray/10'}`}>
                              x{item.quantity}
                            </span>
                          )}
                        </div>
                        {item.reason && !item.packed && (
                          <p className="text-[13px] text-ios-gray mt-1 line-clamp-1">{item.reason}</p>
                        )}
                      </div>
                    </button>
                  ))}
                  
                  {/* Add new item row */}
                  {activeCategory === category ? (
                    <div className="p-3 flex items-center gap-2 bg-ios-bg/30">
                      <input 
                        type="text" 
                        placeholder="添加新物品..."
                        value={newItemName}
                        onChange={e => setNewItemName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addItem(category)}
                        className="flex-1 bg-white border border-ios-separator rounded-lg px-3 py-2 text-[15px] outline-none focus:border-ios-blue"
                        autoFocus
                      />
                      <button 
                        onClick={() => addItem(category)}
                        className="p-2 text-ios-blue bg-ios-blue/10 rounded-lg font-medium text-[15px]"
                      >
                        添加
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setActiveCategory(category)}
                      className="w-full p-4 flex items-center gap-2 text-ios-blue ios-active transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-[17px]">添加物品</span>
                    </button>
                  )}
                </div>
              </section>
            );
          })}
          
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
