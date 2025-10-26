
import React from 'react';

interface HeaderProps {
  onAddPlantClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAddPlantClick }) => {
  return (
    <header className="bg-brand-green shadow-md sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <span role="img" aria-label="plant emoji" className="text-3xl">🌿</span>
          <h1 className="text-2xl font-bold text-white">Plant Pal</h1>
        </div>
        <button
          onClick={onAddPlantClick}
          className="bg-brand-accent hover:bg-opacity-90 text-white font-bold py-2 px-4 rounded-full transition-transform transform hover:scale-105"
        >
          + Add Plant
        </button>
      </div>
    </header>
  );
};

export default Header;
