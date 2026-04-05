export type View = 'home' | 'network' | 'terminal' | 'labs' | 'mentor' | 'profile' | 'study' | 'code';

export interface Device {
  id: string;
  ip: string;
  hostname: string;
  type: 'router' | 'mobile' | 'pc' | 'iot' | 'server';
  status: 'online' | 'offline';
  risks: Risk[];
}

export interface Risk {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  mitigation: string;
}

export interface LabTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  hint?: string;
}

export interface LabModule {
  id: string;
  title: string;
  description: string;
  tasks: LabTask[];
}

export interface SyllabusLevel {
  id: string;
  title: string;
  index: number;
  goal: string;
  color: string;
  modules: LabModule[];
  studyMaterials: string[];
  skillUnlock: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  category: string;
  content: string;
}

export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  content?: string;
  children?: FileNode[];
}

export interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system' | 'code';
  content: string;
  timestamp: number;
}

export interface Package {
  name: string;
  version: string;
  installed: boolean;
}
