import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { db, User } from "@/lib/database";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name?: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const cached = localStorage.getItem("auth_user_cache");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const cacheUser = (u: User | null) => {
    try {
      if (u) {
        localStorage.setItem("auth_user_cache", JSON.stringify(u));
      } else {
        localStorage.removeItem("auth_user_cache");
      }
    } catch {}
  };

  useEffect(() => {
    let mounted = true;

    const withTimeout = async <T,>(promise: Promise<T>, ms: number): Promise<T> => {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error("Auth timeout")), ms)),
      ]);
    };

    const unsubscribe = db.onAuthStateChange((newUser) => {
      if (!mounted) return;
      setUser(newUser);
      cacheUser(newUser);
      setLoading(false);
    });

    const checkSession = async () => {
      try {
        const currentUser = await withTimeout(db.getCurrentUser(), 4000);
        if (mounted) {
          setUser(currentUser);
          cacheUser(currentUser);
        }
      } catch (error) {
        console.error("Auth: session check failed", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    checkSession();

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const withTimeout = async <T,>(promise: Promise<T>, ms: number): Promise<T> => {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms)),
    ]);
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { user, error } = await withTimeout(db.signIn(email, password), 8000);
      if (user) {
        setUser(user);
        cacheUser(user);
      }
      return { error };
    } catch {
      return { error: "Falha ao entrar. Tente novamente." };
    }
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const { user, error } = await withTimeout(db.signUp(email, password, name), 12000);
      if (user) {
        setUser(user);
        cacheUser(user);
      }
      return { error };
    } catch {
      return { error: "Falha ao cadastrar. Tente novamente." };
    }
  };

  const signOut = async () => {
    await db.signOut();
    setUser(null);
    cacheUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
