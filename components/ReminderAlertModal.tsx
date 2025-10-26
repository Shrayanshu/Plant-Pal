import React from 'react';
import { Plant } from '../types';

interface ReminderItemProps {
  plant: Plant;
  onWater: () => void;
  onSnooze: () => void;
}

const ReminderItem: React.FC<ReminderItemProps> = ({ plant, onWater, onSnooze }) => (
  <div className="flex justify-between items-center p-3 bg-brand-light-green/20 rounded-lg">
    <div>
        <p className="font-semibold text-brand-dark">{plant.name}</p>
        <p className="text-sm text-brand-dark/70">{plant.type}</p>
    </div>
    <div className="flex space-x-2">
      <button 
        onClick={onWater} 
        className="bg-brand-green hover:bg-opacity-90 text-white font-semibold py-1 px-3 rounded-lg text-sm transition-colors"
        aria-label={`Mark ${plant.name} as watered`}
      >
        ✅ Watered
      </button>
      <button 
        onClick={onSnooze} 
        className="bg-gray-300 hover:bg-gray-400 text-brand-dark font-semibold py-1 px-3 rounded-lg text-sm transition-colors"
        aria-label={`Snooze reminder for ${plant.name}`}
      >
        🔁 Snooze
      </button>
    </div>
  </div>
);


interface ReminderAlertModalProps {
  plants: Plant[];
  isOpen: boolean;
  onClose: () => void;
  onWaterPlant: (plantId: string) => void;
  onOpenSnoozeModal: (plant: Plant) => void;
}

const ReminderAlertModal: React.FC<ReminderAlertModalProps> = ({ plants, isOpen, onClose, onWaterPlant, onOpenSnoozeModal }) => {
  if (!isOpen || plants.length === 0) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-title"
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: 'fade-in-scale 0.3s forwards' }}
      >
        <div className="text-center">
            <span role="img" aria-label="alarm clock" className="text-5xl">⏰</span>
            <h3 id="reminder-title" className="text-2xl font-bold text-brand-green mt-2">Today's Reminders</h3>
            <p className="text-brand-dark/80 mt-1 mb-6">These plants need your attention today!</p>
        </div>
        
        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
          {plants.map(plant => (
            <ReminderItem 
              key={plant.id} 
              plant={plant} 
              onWater={() => onWaterPlant(plant.id)}
              onSnooze={() => onOpenSnoozeModal(plant)}
            />
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 bg-brand-accent hover:bg-opacity-90 text-white font-bold py-3 px-4 rounded-full transition-transform transform hover:scale-105"
        >
          I'll Get to It Later
        </button>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};

export default ReminderAlertModal;
