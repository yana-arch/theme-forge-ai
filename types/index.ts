export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
}

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface AIResponse {
  reply: string;
  files: GeneratedFile[];
}
