
import React, { useState, useEffect, useRef } from 'react';
import { connectToLive, LiveSession } from '../services/geminiService';

interface LiveChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Status = 'IDLE' | 'CONNECTING' | 'LISTENING' | 'SPEAKING' | 'ERROR';

const LiveChatModal: React.FC<LiveChatModalProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<Status>('IDLE');
  const [transcripts, setTranscripts] = useState<{ user: string; model: string; id: number }[]>([]);
  const [currentInterim, setCurrentInterim] = useState('');
  const sessionRef = useRef<LiveSession | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (transcriptContainerRef.current) {
      transcriptContainerRef.current.scrollTop = transcriptContainerRef.current.scrollHeight;
    }
  }, [transcripts, currentInterim]);

  const startSession = async () => {
    setStatus('CONNECTING');
    try {
      const session = await connectToLive({
        onOpen: () => setStatus('LISTENING'),
        onClose: () => setStatus('IDLE'),
        onError: (err) => {
          console.error('Session error:', err);
          setStatus('ERROR');
        },
        onTranscript: (user, model, isFinal) => {
          if (isFinal) {
            setTranscripts(prev => [...prev, { user, model, id: Date.now() }]);
            setCurrentInterim('');
          } else {
            setCurrentInterim(model);
          }
        },
      });
      sessionRef.current = session;
    } catch (error) {
      console.error('Failed to start session:', error);
      setStatus('ERROR');
    }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    sessionRef.current = null;
    setStatus('IDLE');
  };

  const handleClose = () => {
    if (sessionRef.current) {
      stopSession();
    }
    setTranscripts([]);
    setCurrentInterim('');
    onClose();
  };
  
  useEffect(() => {
    if (isOpen) {
      startSession();
    } else {
      stopSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const getStatusIndicator = () => {
    switch (status) {
      case 'CONNECTING':
        return <div className="text-sm text-yellow-500">Connecting...</div>;
      case 'LISTENING':
        return <div className="text-sm text-green-500 flex items-center"><div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>Listening...</div>;
      case 'SPEAKING':
        return <div className="text-sm text-blue-500">Speaking...</div>;
      case 'ERROR':
        return <div className="text-sm text-red-500">Connection Error. Please try again.</div>;
      default:
        return <div className="text-sm text-gray-400">Mic idle</div>;
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-brand-beige w-full max-w-lg h-[80vh] max-h-[700px] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-4 border-b border-brand-light-green">
          <div className="flex items-center space-x-3">
            <span role="img" aria-label="wave emoji" className="text-2xl">👋</span>
            <div>
              <h2 className="text-lg font-bold text-brand-green">Plant Care Assistant</h2>
              {getStatusIndicator()}
            </div>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-700">&times;</button>
        </header>
        
        <div ref={transcriptContainerRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
          <div className="p-3 bg-brand-light-green/40 rounded-lg text-brand-dark">
            <p className="font-semibold">Plant Pal</p>
            <p>Hello! How can I help you with your plants today? You can ask me about watering, sunlight, or general care tips.</p>
          </div>
          {transcripts.map((t) => (
            <React.Fragment key={t.id}>
              {t.user && <div className="p-3 bg-blue-100 rounded-lg text-right">
                <p className="font-semibold">You</p>
                <p>{t.user}</p>
              </div>}
              {t.model && <div className="p-3 bg-brand-light-green/40 rounded-lg text-brand-dark">
                <p className="font-semibold">Plant Pal</p>
                <p>{t.model}</p>
              </div>}
            </React.Fragment>
          ))}
           {currentInterim && <div className="p-3 bg-brand-light-green/20 rounded-lg text-brand-dark/70 italic">
             <p className="font-semibold">Plant Pal is thinking...</p>
             <p>{currentInterim}</p>
            </div>}
        </div>
        
        <footer className="p-4 border-t border-brand-light-green flex justify-center">
            <button 
             onClick={handleClose}
             className="bg-brand-accent text-white font-bold py-3 px-8 rounded-full shadow-md hover:bg-opacity-90 transition-all transform hover:scale-105"
            >
             End Conversation
            </button>
        </footer>
      </div>
    </div>
  );
};

export default LiveChatModal;
