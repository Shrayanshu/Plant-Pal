
import React from 'react';
import { Plant } from '../types';

interface SnoozeModalProps {
  plant: Plant | null;
  onClose: () => void;
  onSnooze: (plantId: string, days: number) => void;
}

const SnoozeModal: React.FC<SnoozeModalProps> = ({ plant, onClose, onSnooze }) => {
  if (!plant) return null;

  const handleSnooze = (days: number) => {
    onSnooze(plant.id, days);
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 transition-opacity duration-300"
      onClick={onClose} // Close on overlay click
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
        style={{ animation: 'fade-in-scale 0.3s forwards' }}
      >
        <h3 className="text-xl font-bold text-brand-green mb-2">Snooze Reminder</h3>
        <p className="text-brand-dark mb-6">Remind me to water <span className="font-semibold">{plant.name}</span> in:</p>
        
        <div className="space-y-3">
          <button
            onClick={() => handleSnooze(1)}
            className="w-full bg-brand-light-green hover:bg-brand-green hover:text-white text-brand-dark font-semibold py-3 px-4 rounded-lg transition-all transform hover:scale-105"
          >
            1 Day
          </button>
          <button
            onClick={() => handleSnooze(2)}
            className="w-full bg-brand-light-green hover:bg-brand-green hover:text-white text-brand-dark font-semibold py-3 px-4 rounded-lg transition-all transform hover:scale-105"
          >
            2 Days
          </button>
          <button
            onClick={() => handleSnooze(3)}
            className="w-full bg-brand-light-green hover:bg-brand-green hover:text-white text-brand-dark font-semibold py-3 px-4 rounded-lg transition-all transform hover:scale-105"
          >
            3 Days
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-6 text-sm text-gray-500 hover:text-brand-dark font-semibold"
        >
          Cancel
        </button>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in-scale {
          animation: fade-in-scale 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default SnoozeModal;
