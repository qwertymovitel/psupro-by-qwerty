
export enum Sender {
  USER = 'USER',
  AI = 'AI',
  SYSTEM = 'SYSTEM'
}

export enum MessageType {
  TEXT = 'TEXT',
  IMAGE_UPLOAD = 'IMAGE_UPLOAD',
  SEARCH_RESULT = 'SEARCH_RESULT'
}

export interface GroundingSource {
  title?: string;
  uri: string;
}

export interface Message {
  id: string;
  sender: Sender;
  content: string;
  type: MessageType;
  timestamp: number;
  imageData?: string; // Base64 string (Image or PDF)
  imageMimeType?: string;
  fileName?: string;
  groundingSources?: GroundingSource[];
}

export enum AppMode {
  DIAGNOSTIC_CHAT = 'DIAGNOSTIC_CHAT',
  SCHEMATIC_SEARCH = 'SCHEMATIC_SEARCH'
}
