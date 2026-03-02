import React, { useState } from 'react';
import { ChevronLeft, MapPin, Calendar, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Trip, Scenario, Item } from '../types';

type CreateScenarioTripProps = {
  key?: string;
  scenario: Scenario;
  onSave: (trip: Trip) => void;
  onNavigate: (view: 'home' | 'create' | 'createScenario' | 'generated' | 'details', data?: any) => void;
};

export default function CreateScenarioTrip({ scenario, onSave, onNavigate }: CreateScenarioTripProps) {
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!destination || !startDate || !endDate) {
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

    const items: Item[] = scenario.presetItems.map(item => ({
      id: Math.random().toString(36).substr(2, 9),
      name: item.name,
      category: item.category,
      packed: false,
      quantity: item.quantity || 1,
      reason: item.reason
    }));

    const newTrip: Trip = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${destination}之旅`,
      destination,
      startDate,
      endDate,
      duration,
      activities: [scenario.name],
      items,
      scenarioId: scenario.id
    };

    onSave(newTrip);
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
        <h1 className="text-xl font-semibold flex-1 text-center mr-7">{scenario.name}</h1>
      </header>

      <main className="p-6 space-y-8">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-black/5 flex gap-4 items-center">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${scenario.color}`}>
            {/* We can use an icon here if we map iconName to a component, but for now just text or generic icon */}
            <span className="text-xl font-bold">{scenario.name[0]}</span>
          </div>
          <div>
            <h2 className="font-semibold text-[17px]">{scenario.name}</h2>
            <p className="text-sm text-ios-gray mt-1">{scenario.description}</p>
          </div>
        </div>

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

        {error && (
          <p className="text-ios-red text-sm text-center bg-ios-red/10 py-2 rounded-lg">{error}</p>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-ios-separator/30">
        <button
          onClick={handleCreate}
          className="w-full rounded-xl py-4 font-semibold text-[17px] flex items-center justify-center gap-2 transition-all bg-ios-blue text-white active:scale-[0.98] shadow-lg shadow-ios-blue/20"
        >
          <Check className="w-5 h-5" />
          <span>创建行程</span>
        </button>
      </div>
    </motion.div>
  );
}
