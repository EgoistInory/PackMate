import React, { useState } from 'react';
import { Trip } from './types';
import Home from './components/Home';
import CreateTrip from './components/CreateTrip';
import CreateScenarioTrip from './components/CreateScenarioTrip';
import GeneratedList from './components/GeneratedList';
import TripDetails from './components/TripDetails';
import { AnimatePresence } from 'motion/react';

type View = 'home' | 'create' | 'createScenario' | 'generated' | 'details';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [generatedData, setGeneratedData] = useState<any>(null);
  const [selectedScenario, setSelectedScenario] = useState<any>(null);

  const navigate = (view: View, data?: any) => {
    if (data && view === 'generated') setGeneratedData(data);
    if (data && view === 'details') setSelectedTrip(data);
    if (data && view === 'createScenario') setSelectedScenario(data);
    setCurrentView(view);
  };

  const handleSaveTrip = (trip: Trip) => {
    setTrips([...trips, trip]);
    navigate('home');
  };

  const handleUpdateTrip = (updatedTrip: Trip) => {
    setTrips(trips.map(t => t.id === updatedTrip.id ? updatedTrip : t));
    setSelectedTrip(updatedTrip);
  };

  return (
    <div className="min-h-screen bg-ios-bg text-black font-sans selection:bg-ios-blue/20">
      <AnimatePresence mode="wait">
        {currentView === 'home' && <Home key="home" trips={trips} onNavigate={navigate} />}
        {currentView === 'create' && <CreateTrip key="create" onNavigate={navigate} />}
        {currentView === 'createScenario' && <CreateScenarioTrip key="createScenario" scenario={selectedScenario} onSave={handleSaveTrip} onNavigate={navigate} />}
        {currentView === 'generated' && <GeneratedList key="generated" data={generatedData} onSave={handleSaveTrip} onNavigate={navigate} />}
        {currentView === 'details' && selectedTrip && <TripDetails key="details" trip={selectedTrip} onUpdate={handleUpdateTrip} onNavigate={navigate} />}
      </AnimatePresence>
    </div>
  );
}
