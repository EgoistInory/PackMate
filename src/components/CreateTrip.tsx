import React, { useState } from 'react';
import { ChevronLeft, Sparkles, MapPin, Calendar, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { generatePackingList } from '../services/geminiService';

type CreateTripProps = {
  key?: string;
  onNavigate: (view: 'home' | 'create' | 'createScenario' | 'generated' | 'details', data?: any) => void;
};

const ACTIVITIES = [
  '商务出差', '海滩度假', '城市观光', '户外徒步', '滑雪', '探险', '探亲访友', '摄影'
];

export default function CreateTrip({ onNavigate }: CreateTripProps) {
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const toggleActivity = (activity: string) => {
    setSelectedActivities(prev => 
      prev.includes(activity) 
        ? prev.filter(a => a !== activity)
        : [...prev, activity]
    );
  };

  const handleGenerate = async () => {
    if (!destination || !startDate || !endDate || selectedActivities.length === 0) {
      setError('请填写所有必填信息');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    if (duration <= 0) {
      setError('结束日期必须晚于开始日期');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const generatedList = await generatePackingList(
        destination,
        startDate,
        endDate,
        duration,
        selectedActivities
      );

      onNavigate('generated', {
        destination,
        startDate,
        endDate,
        duration,
        activities: selectedActivities,
        generatedList
      });
    } catch (err) {
      console.error(err);
      setError('生成失败，请重试。');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-ios-bg pb-24"
    >
      <header className="pt-16 pb-4 px-4 bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-ios-separator/30 flex items-center">
        <button 
          onClick={() => onNavigate('home')}
          className="p-2 -ml-2 text-ios-blue active:opacity-50 transition-opacity"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
        <h1 className="text-xl font-semibold flex-1 text-center mr-7">智能打包建议</h1>
      </header>

      <main className="p-6 space-y-8">
        {/* Destination */}
        <section className="space-y-3">
          <label className="text-sm font-medium text-ios-gray uppercase tracking-wider pl-4">目的地</label>
          <div className="bg-white rounded-2xl overflow-hidden border border-black/5">
            <div className="flex items-center px-4 py-3">
              <MapPin className="w-5 h-5 text-ios-gray mr-3" />
              <input 
                type="text" 
                placeholder="例如：日本东京、海南三亚" 
                className="flex-1 bg-transparent outline-none text-[17px]"
                value={destination}
                onChange={e => setDestination(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Dates */}
        <section className="space-y-3">
          <label className="text-sm font-medium text-ios-gray uppercase tracking-wider pl-4">出行日期</label>
          <div className="bg-white rounded-2xl overflow-hidden border border-black/5 divide-y divide-ios-separator/30">
            <div className="flex items-center px-4 py-3">
              <Calendar className="w-5 h-5 text-ios-gray mr-3" />
              <span className="w-20 text-[17px]">出发</span>
              <input 
                type="date" 
                className="flex-1 bg-transparent outline-none text-[17px] text-right"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex items-center px-4 py-3">
              <Calendar className="w-5 h-5 text-ios-gray mr-3 opacity-0" />
              <span className="w-20 text-[17px]">返程</span>
              <input 
                type="date" 
                className="flex-1 bg-transparent outline-none text-[17px] text-right"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Activities */}
        <section className="space-y-3">
          <label className="text-sm font-medium text-ios-gray uppercase tracking-wider pl-4">计划活动 (多选)</label>
          <div className="flex flex-wrap gap-2">
            {ACTIVITIES.map(activity => {
              const isSelected = selectedActivities.includes(activity);
              return (
                <button
                  key={activity}
                  onClick={() => toggleActivity(activity)}
                  className={`px-4 py-2 rounded-full text-[15px] font-medium transition-colors border ${
                    isSelected 
                      ? 'bg-ios-blue text-white border-ios-blue' 
                      : 'bg-white text-black border-black/10 hover:bg-ios-bg'
                  }`}
                >
                  {activity}
                </button>
              );
            })}
          </div>
        </section>

        {error && (
          <p className="text-ios-red text-sm text-center bg-ios-red/10 py-2 rounded-lg">{error}</p>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-ios-separator/30">
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`w-full rounded-xl py-4 font-semibold text-[17px] flex items-center justify-center gap-2 transition-all ${
            isGenerating 
              ? 'bg-ios-gray/20 text-ios-gray cursor-not-allowed' 
              : 'bg-ios-blue text-white active:scale-[0.98] shadow-lg shadow-ios-blue/20'
          }`}
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-ios-gray/30 border-t-ios-gray rounded-full animate-spin" />
              <span>正在生成专属清单...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>AI 智能生成清单</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
