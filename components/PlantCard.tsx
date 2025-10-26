import React from 'react';
import { Plant, PlantType } from '../types';

interface PlantCardProps {
  plant: Plant;
  isDueToday: boolean;
  onWaterPlant: (plantId: string) => void;
  onOpenSnoozeModal: (plant: Plant) => void;
  onDeletePlant: (plantId: string) => void;
}

const PlantCard: React.FC<PlantCardProps> = ({ plant, isDueToday, onWaterPlant, onOpenSnoozeModal, onDeletePlant }) => {
  const nextWateringDate = new Date(plant.lastWatered);
  nextWateringDate.setDate(nextWateringDate.getDate() + plant.wateringFrequency);

  const formatDate = (date: Date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.getTime() < today.getTime()) return 'Overdue';
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  };
  
  const getPlantIcon = (type: PlantType) => {
    switch (type) {
      case PlantType.SUCCULENT:
        return '🌵';
      case PlantType.FERN:
        return '🌿';
      case PlantType.MONEY_PLANT:
        return '💰';
      case PlantType.SNAKE_PLANT:
        return '🐍';
      case PlantType.FICUS:
        return '🌳';
      case PlantType.OTHER:
      default:
        return '🪴';
    }
  };

  const cardBorderColor = isDueToday ? 'border-brand-accent' : 'border-brand-light-green';

  return (
    <div className={`bg-white rounded-2xl shadow-lg p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-2 ${cardBorderColor}`}>
      <div>
        <div className="flex justify-between items-start">
            <h4 className="text-xl font-bold text-brand-green flex items-center">
              {plant.name}
              {isDueToday && (
                <span 
                  className="w-3 h-3 bg-brand-accent rounded-full ml-2 animate-pulse"
                  title="Watering due"
                  aria-label="Watering due indicator"
                ></span>
              )}
            </h4>
            <button onClick={() => onDeletePlant(plant.id)} className="text-gray-400 hover:text-red-500 text-xs font-bold p-1">
                &times;
            </button>
        </div>
        <p className="text-sm text-brand-dark/70 mb-4 flex items-center">
          <span className="mr-2 text-lg" role="img" aria-label={`${plant.type} icon`}>{getPlantIcon(plant.type)}</span>
          {plant.type}
        </p>
        
        <div className="text-sm space-y-2 mb-4">
            <p><span className="font-semibold">Sunlight:</span> {plant.sunlight}</p>
            <p><span className="font-semibold">Water every:</span> {plant.wateringFrequency} days</p>
        </div>
      </div>
      
      <div className="mt-2 text-center">
        <div className={`p-3 rounded-lg ${isDueToday ? 'bg-brand-accent/20' : 'bg-brand-light-green/20'}`}>
          <p className="font-bold text-brand-dark">
            Next Watering: {formatDate(nextWateringDate)}
          </p>
        </div>

        {isDueToday && (
          <div className="mt-4 flex space-x-2">
            <button
              onClick={() => onWaterPlant(plant.id)}
              className="flex-1 bg-brand-green hover:bg-opacity-90 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
            >
              ✅ Watered
            </button>
            <button
              onClick={() => onOpenSnoozeModal(plant)}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-brand-dark font-semibold py-2 px-3 rounded-lg transition-colors"
            >
              🔁 Snooze
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlantCard;