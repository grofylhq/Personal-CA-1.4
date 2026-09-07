import { UserProfile, NewsItem } from '../types';

export {
  initializeOpenRouter,
  initializeAI,
  resetChatSession,
  clearChatSession,
  transcribeAudio,
  fetchLiveVoiceConfig,
  sendMessageToOpenRouter,
  sendMessageToAI,
  fetchRealTimeIntel
} from './aiService';
