
import { GoogleGenAI, LiveServerMessage, Modality, Blob as GenAIBlob } from '@google/genai';

// Assume process.env.API_KEY is available in the environment
const API_KEY = process.env.API_KEY;

// --- Audio Encoding/Decoding Helpers ---

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


// --- Live Session Management ---

interface LiveCallbacks {
  onOpen: () => void;
  onClose: () => void;
  onError: (error: Event) => void;
  onTranscript: (userInput: string, modelOutput: string, isFinal: boolean) => void;
}

export interface LiveSession {
  close: () => void;
}

export const connectToLive = async (callbacks: LiveCallbacks): Promise<LiveSession> => {
  if (!API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Audio contexts
  const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
  const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const outputNode = outputAudioContext.createGain();
  outputNode.connect(outputAudioContext.destination);

  let stream: MediaStream | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let scriptProcessor: ScriptProcessorNode | null = null;

  // Transcription state
  let currentInputTranscription = '';
  let currentOutputTranscription = '';
  let nextStartTime = 0;
  const sources = new Set<AudioBufferSourceNode>();

  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: () => {
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then(micStream => {
            stream = micStream;
            source = inputAudioContext.createMediaStreamSource(stream);
            scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob: GenAIBlob = {
                data: encode(new Uint8Array(new Int16Array(inputData.map(f => f * 32768)).buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
            callbacks.onOpen();
          })
          .catch(err => {
            console.error("Microphone access denied:", err);
            callbacks.onError(new Event("Microphone access denied"));
          });
      },
      onmessage: async (message: LiveServerMessage) => {
        // Handle audio output
        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (base64Audio) {
            nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
            const audioSource = outputAudioContext.createBufferSource();
            audioSource.buffer = audioBuffer;
            audioSource.connect(outputNode);
            audioSource.addEventListener('ended', () => { sources.delete(audioSource); });
            audioSource.start(nextStartTime);
            nextStartTime += audioBuffer.duration;
            sources.add(audioSource);
        }

        // Handle transcription
        if (message.serverContent?.inputTranscription) {
            currentInputTranscription += message.serverContent.inputTranscription.text;
        }
        if (message.serverContent?.outputTranscription) {
            currentOutputTranscription += message.serverContent.outputTranscription.text;
            callbacks.onTranscript(currentInputTranscription, currentOutputTranscription, false);
        }

        // Handle turn completion
        if (message.serverContent?.turnComplete) {
            callbacks.onTranscript(currentInputTranscription, currentOutputTranscription, true);
            currentInputTranscription = '';
            currentOutputTranscription = '';
        }
        
        // Handle interruption
        const interrupted = message.serverContent?.interrupted;
        if (interrupted) {
          for (const s of sources.values()) {
            s.stop();
            sources.delete(s);
          }
          nextStartTime = 0;
        }
      },
      onerror: (e: ErrorEvent) => {
        callbacks.onError(e);
        cleanup();
      },
      onclose: (e: CloseEvent) => {
        callbacks.onClose();
        cleanup();
      },
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
      systemInstruction: 'You are Plant Pal, a friendly and helpful plant care expert. Keep your answers concise and cheerful.',
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  });

  const cleanup = () => {
    scriptProcessor?.disconnect();
    source?.disconnect();
    stream?.getTracks().forEach(track => track.stop());
    inputAudioContext.close();
    outputAudioContext.close();
  };
  
  return {
    close: async () => {
      const session = await sessionPromise;
      session.close();
      cleanup();
    }
  };
};
