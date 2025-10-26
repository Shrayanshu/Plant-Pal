import React, { useEffect } from 'react';

interface ConfirmationPopupProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

const ConfirmationPopup: React.FC<ConfirmationPopupProps> = ({ message, onClose, duration = 3000 }) => {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [message, onClose, duration]);

  if (!message) return null;

  return (
    <div 
      className="fixed top-24 sm:top-5 right-5 bg-brand-green text-white py-3 px-6 rounded-lg shadow-xl z-50 transform"
      role="alert"
      aria-live="assertive"
      style={{ animation: `slide-in-out ${duration}ms ease-in-out forwards` }}
    >
      <p className="font-semibold">{message}</p>
      <style>{`
        @keyframes slide-in-out {
          0% {
            transform: translateX(110%);
            opacity: 0;
          }
          15%, 85% {
            transform: translateX(0);
            opacity: 1;
          }
          100% {
            transform: translateX(110%);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ConfirmationPopup;
