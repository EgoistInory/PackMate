import React from 'react';
import { Trip } from '../types';
import { SCENARIOS } from '../data';
import { Plus, ChevronRight, MapPin, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

type HomeProps = {
  key?: string;
  trips: Trip[];
  onNavigate: (view: 'home' | 'create' | 'createScenario' | 'generated' | 'details', data?: any) => void;
};

export default function Home({ trips, onNavigate }: HomeProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="pb-28"
    >
      <header className="pt-16 pb-4 px-6 bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-ios-separator/30">
        <h1 className="text-3xl font-bold tracking-tight">PackMate</h1>
      </header>

      <main className="p-6 space-y-8">
        {/* Scenarios Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">场景预设</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 snap-x hide-scrollbar">
            <button
              onClick={() => onNavigate('create')}
              className="snap-start shrink-0 w-40 h-48 rounded-2xl overflow-hidden relative group active:scale-[0.98] transition-transform text-left bg-ios-bg border-2 border-dashed border-ios-separator/50 flex flex-col items-center justify-center text-ios-gray hover:text-ios-blue hover:border-ios-blue/50 hover:bg-ios-blue/5"
            >
              <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3">
                <Plus className="w-6 h-6" />
              </div>
              <span className="font-semibold text-[15px]">创建自定义预设</span>
            </button>
            {SCENARIOS.map(scenario => (
              <button
                key={scenario.id}
                onClick={() => onNavigate('createScenario', scenario)}
                className="snap-start shrink-0 w-40 h-48 rounded-2xl overflow-hidden relative group active:scale-[0.98] transition-transform text-left"
              >
                <img 
                  src={scenario.image} 
                  alt={scenario.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className={`w-8 h-8 rounded-full ${scenario.color} flex items-center justify-center mb-2 shadow-sm`}>
                    <span className="font-bold text-sm">{scenario.name[0]}</span>
                  </div>
                  <h3 className="font-semibold text-[17px] leading-tight mb-1">{scenario.name}</h3>
                  <p className="text-[11px] text-white/80 line-clamp-2">{scenario.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Trips Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">我的行程</h2>
          </div>
          
          {trips.length === 0 ? (
            <div className="text-center py-12 text-ios-gray bg-white rounded-2xl border border-black/5 shadow-sm">
              <div className="bg-ios-gray/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-8 h-8 text-ios-gray/50" />
              </div>
              <p className="text-[17px] font-medium">暂无行程</p>
              <p className="text-[13px] mt-1 px-8">选择上方场景预设，或点击下方按钮创建一个智能打包清单</p>
            </div>
          ) : (
            <div className="space-y-4">
              {trips.map((trip) => {
                const packedCount = trip.items.filter(i => i.packed).length;
                const totalCount = trip.items.length;
                const progress = totalCount === 0 ? 0 : Math.round((packedCount / totalCount) * 100);

                return (
                  <button
                    key={trip.id}
                    onClick={() => onNavigate('details', trip)}
                    className="w-full bg-white rounded-2xl p-5 shadow-sm border border-black/5 text-left active:scale-[0.98] transition-transform flex items-center justify-between group"
                  >
                    <div className="flex-1">
                      <h3 className="text-[19px] font-semibold mb-1">{trip.destination}</h3>
                      <div className="flex items-center text-[13px] text-ios-gray mb-3">
                        <Calendar className="w-4 h-4 mr-1.5" />
                        <span>{trip.startDate} - {trip.endDate}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-ios-bg rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-ios-blue rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-ios-gray w-10 text-right">
                          {progress}%
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-ios-gray/50 ml-4 group-hover:text-ios-blue transition-colors" />
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <div className="fixed bottom-8 left-0 right-0 px-6 flex justify-center z-20">
        <button
          onClick={() => onNavigate('create')}
          className="bg-ios-blue text-white rounded-full py-4 px-8 font-semibold shadow-lg shadow-ios-blue/30 flex items-center gap-2 active:scale-95 transition-transform"
        >
          <Sparkles className="w-5 h-5" />
          <span>AI 智能打包</span>
        </button>
      </div>
    </motion.div>
  );
}
