// Database abstraction types
export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  credits: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface AuthResult {
  user: User | null;
  error: string | null;
}

export interface DatabaseProvider {
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string, name?: string): Promise<AuthResult>;
  signOut(): Promise<{ error: string | null }>;
  getCurrentUser(): Promise<User | null>;
  onAuthStateChange(callback: (user: User | null) => void): () => void;
  getProfile(userId: string): Promise<User | null>;
  updateProfile(userId: string, data: Partial<User>): Promise<{ error: string | null }>;
  updateCredits(userId: string, credits: number): Promise<{ error: string | null }>;
}

export type DatabaseType = 'supabase' | 'mysql';
