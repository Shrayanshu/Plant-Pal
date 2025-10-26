
import React, { useState } from 'react';
import { Plant, PlantType, SunlightPreference } from '../types';

interface AddPlantFormProps {
  onAddPlant: (plant: Omit<Plant, 'id' | 'lastWatered'>) => void;
  onCancel: () => void;
}

const AddPlantForm: React.FC<AddPlantFormProps> = ({ onAddPlant, onCancel }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<PlantType>(PlantType.SUCCULENT);
  const [wateringFrequency, setWateringFrequency] = useState(7);
  const [sunlight, setSunlight] = useState<SunlightPreference>(SunlightPreference.BRIGHT);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter a plant name.');
      return;
    }
    onAddPlant({ name, type, wateringFrequency, sunlight });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-2xl border border-brand-light-green/50">
      <h2 className="text-3xl font-bold text-brand-green mb-6">Add a New Plant</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="plant-name" className="block text-sm font-medium text-brand-dark mb-1">Plant Name</label>
          <input
            id="plant-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., My Fiddle Leaf Fig"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-green focus:border-brand-green"
            required
          />
        </div>

        <div>
          <label htmlFor="plant-type" className="block text-sm font-medium text-brand-dark mb-1">Plant Type</label>
          <select
            id="plant-type"
            value={type}
            onChange={(e) => setType(e.target.value as PlantType)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-green focus:border-brand-green"
          >
            {Object.values(PlantType).map(pt => <option key={pt} value={pt}>{pt}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="watering-frequency" className="block text-sm font-medium text-brand-dark mb-1">Water every (days)</label>
          <input
            id="watering-frequency"
            type="number"
            min="1"
            value={wateringFrequency}
            onChange={(e) => setWateringFrequency(Number(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-green focus:border-brand-green"
            required
          />
        </div>

        <div>
          <label htmlFor="sunlight" className="block text-sm font-medium text-brand-dark mb-1">Sunlight Preference</label>
          <select
            id="sunlight"
            value={sunlight}
            onChange={(e) => setSunlight(e.target.value as SunlightPreference)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-brand-green focus:border-brand-green"
          >
            {Object.values(SunlightPreference).map(sp => <option key={sp} value={sp}>{sp}</option>)}
          </select>
        </div>

        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="py-2 px-6 bg-gray-200 hover:bg-gray-300 text-brand-dark font-semibold rounded-full transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="py-2 px-6 bg-brand-accent hover:bg-opacity-90 text-white font-bold rounded-full transition-transform transform hover:scale-105"
          >
            Save Plant
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPlantForm;
