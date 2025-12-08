export interface CareInfo {
  light: string;
  water: string;
  soil: string;
  pests: string;
}

export interface SpeciesInfo {
  commonName: string;
  scientificName: string;
  kingdom: 'Plantae' | 'Fungi' | 'Unknown';
  description: string;
  care: CareInfo;
  regenerativeTips: string; // New field for Permaculture/Syntropic tips
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'home' | 'analyzing' | 'result' | 'chat';

export interface UserProgress {
  xp: number;
  level: string;
  levelProgress: number; // 0 to 100
}