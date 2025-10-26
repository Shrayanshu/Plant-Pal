import React, { useState, useEffect, useMemo } from 'react';
import { Plant, View } from './types';
import Dashboard from './components/Dashboard';
import AddPlantForm from './components/AddPlantForm';
import Header from './components/Header';
import LiveChatButton from './components/LiveChatButton';
import LiveChatModal from './components/LiveChatModal';
import SnoozeModal from './components/SnoozeModal';
import ReminderAlertModal from './components/ReminderAlertModal';
import ConfirmationPopup from './components/ConfirmationPopup';

const App: React.FC = () => {
  const [plants, setPlants] = useState<Plant[]>(() => {
    try {
      const savedPlants = localStorage.getItem('plant_pal_plants');
      return savedPlants ? JSON.parse(savedPlants, (key, value) => {
        if (key === 'lastWatered') return new Date(value);
        return value;
      }) : [];
    } catch (error) {
      console.error("Failed to load plants from localStorage", error);
      return [];
    }
  });
  const [view, setView] = useState<View>(View.DASHBOARD);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [snoozeTarget, setSnoozeTarget] = useState<Plant | null>(null);
  const [isReminderAlertOpen, setIsReminderAlertOpen] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('plant_pal_plants', JSON.stringify(plants));
    } catch (error) {
      console.error("Failed to save plants to localStorage", error);
    }
  }, [plants]);

  const todaysPlants = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return plants.filter(plant => {
      const nextWateringDate = new Date(plant.lastWatered);
      nextWateringDate.setDate(nextWateringDate.getDate() + plant.wateringFrequency);
      nextWateringDate.setHours(0, 0, 0, 0);
      return nextWateringDate <= today;
    });
  }, [plants]);
  
  useEffect(() => {
    // Show reminder on first load if there are tasks and it hasn't been seen this session
    if (todaysPlants.length > 0 && !sessionStorage.getItem('plant_pal_reminder_seen')) {
      setIsReminderAlertOpen(true);
      sessionStorage.setItem('plant_pal_reminder_seen', 'true');
    }
  }, [todaysPlants]);

  const addPlant = (plant: Omit<Plant, 'id' | 'lastWatered'>) => {
    const newPlant: Plant = {
      ...plant,
      id: `plant-${Date.now()}`,
      lastWatered: new Date(), // Assume it's watered when added
    };
    setPlants(prevPlants => [...prevPlants, newPlant]);
    setView(View.DASHBOARD);
  };

  const handleWaterPlant = (plantId: string) => {
    let plantName = '';
    setPlants(prevPlants =>
      prevPlants.map(p => {
        if (p.id === plantId) {
          plantName = p.name;
          return { ...p, lastWatered: new Date() };
        }
        return p;
      })
    );
    setConfirmationMessage(`Watered ${plantName}. Great job!`);
  };
  
  const handleSnoozePlant = (plantId: string, days: number) => {
    let plantName = '';
    setPlants(prevPlants =>
      prevPlants.map(p => {
        if (p.id === plantId) {
          plantName = p.name;
          const newDueDate = new Date();
          newDueDate.setHours(0, 0, 0, 0); // Normalize to the start of today
          newDueDate.setDate(newDueDate.getDate() + days);

          const newLastWatered = new Date(newDueDate);
          newLastWatered.setDate(newLastWatered.getDate() - p.wateringFrequency);
          
          return { ...p, lastWatered: newLastWatered };
        }
        return p;
      })
    );
    setSnoozeTarget(null); // Close modal after snoozing
    setConfirmationMessage(`Snoozed! We'll remind you about ${plantName} in ${days} day${days > 1 ? 's' : ''}.`);
  };
  
  const deletePlant = (plantId: string) => {
    setPlants(prevPlants => prevPlants.filter(p => p.id !== plantId));
  };

  const renderContent = () => {
    switch (view) {
      case View.ADD_PLANT:
        return <AddPlantForm onAddPlant={addPlant} onCancel={() => setView(View.DASHBOARD)} />;
      case View.DASHBOARD:
      default:
        return <Dashboard 
          plants={plants} 
          todaysPlants={todaysPlants} 
          onWaterPlant={handleWaterPlant} 
          onOpenSnoozeModal={setSnoozeTarget}
          onDeletePlant={deletePlant}
        />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-beige">
      <Header onAddPlantClick={() => setView(View.ADD_PLANT)} />
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        {renderContent()}
      </main>
      <LiveChatButton onClick={() => setIsChatOpen(true)} />
      <LiveChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <SnoozeModal
        plant={snoozeTarget}
        onClose={() => setSnoozeTarget(null)}
        onSnooze={handleSnoozePlant}
      />
      <ReminderAlertModal
        isOpen={isReminderAlertOpen}
        plants={todaysPlants}
        onClose={() => setIsReminderAlertOpen(false)}
        onWaterPlant={handleWaterPlant}
        onOpenSnoozeModal={(plant) => {
          setIsReminderAlertOpen(false); // Close alert
          setSnoozeTarget(plant); // Open snooze modal
        }}
      />
      <ConfirmationPopup
        message={confirmationMessage}
        onClose={() => setConfirmationMessage('')}
      />
    </div>
  );
};

export default App;
