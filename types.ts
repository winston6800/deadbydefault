
export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  logs: Record<string, boolean>; // date string "YYYY-MM-DD" -> completed
  witnesses: number;
  sessionState: 'IDLE' | 'ACTIVE' | 'LOGGING';
  sessionStartTime?: number;
}

export interface ActivityData {
  evidence: string;
  delta: string;
  next: string;
  duration?: number; // duration in seconds
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  type: 'SUCCESS' | 'FAILURE' | 'START';
  title: string;
  date: string;
  timeStr: string;
  timestamp: number;
  witnessCount: number;
  data?: ActivityData;
}

export interface AppState {
  users: User[];
  activities: Activity[];
  goal: string;
  lastUpdate: string;
}
