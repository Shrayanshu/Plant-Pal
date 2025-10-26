
import React from 'react';
import { Plant } from '../types';
import PlantCard from './PlantCard';

interface DashboardProps {
  plants: Plant[];
  todaysPlants: Plant[];
  onWaterPlant: (plantId: string) => void;
  onOpenSnoozeModal: (plant: Plant) => void;
  onDeletePlant: (plantId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ plants, todaysPlants, onWaterPlant, onOpenSnoozeModal, onDeletePlant }) => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-brand-dark mb-2">Good Day, Plant Parent! 🌿</h2>
        <p className="text-brand-dark/80">Here's what's happening with your green friends today.</p>
      </div>

      <div className="bg-white/50 p-6 rounded-2xl shadow-lg border border-brand-light-green/30">
        <h3 className="text-2xl font-semibold text-brand-green mb-4">Today's Care Tasks</h3>
        {todaysPlants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todaysPlants.map(plant => (
              <PlantCard 
                key={plant.id} 
                plant={plant} 
                isDueToday={true} 
                onWaterPlant={onWaterPlant} 
                onOpenSnoozeModal={onOpenSnoozeModal}
                onDeletePlant={onDeletePlant}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-lg text-brand-green">All your plants are happy and watered!</p>
            <p className="text-brand-dark/70 mt-1">Great job! Enjoy a peaceful day.</p>
          </div>
        )}
      </div>

      <div className="pt-4">
        <h3 className="text-2xl font-semibold text-brand-green mb-4">Your Plant Collection</h3>
        {plants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {plants.map(plant => (
               <PlantCard 
                key={plant.id} 
                plant={plant} 
                isDueToday={todaysPlants.some(p => p.id === plant.id)} 
                onWaterPlant={onWaterPlant} 
                onOpenSnoozeModal={onOpenSnoozeModal}
                onDeletePlant={onDeletePlant}
              />
            ))}
          </div>
        ) : (
           <div className="text-center py-12 bg-white/50 rounded-2xl shadow-lg border border-brand-light-green/30">
            <p className="text-xl font-semibold text-brand-green">Your collection is empty.</p>
            <p className="text-brand-dark/70 mt-2">Click "+ Add Plant" to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
