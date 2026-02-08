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
  // Inicializa com usuário do cache se existir (evita flash de logout)
  const [user, setUser] = useState<User | null>(() => {
    try {
      const cached = localStorage.getItem("auth_user_cache");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Salvar usuário no cache local
  const cacheUser = (u: User | null) => {
    try {
      if (u) {
        localStorage.setItem("auth_user_cache", JSON.stringify(u));
      } else {
        localStorage.removeItem("auth_user_cache");
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    let mounted = true;

    const withTimeout = async <T,>(promise: Promise<T>, ms: number): Promise<T> => {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error("Auth timeout")), ms)),
      ]);
    };

    // Configurar listener de auth PRIMEIRO (antes de checkSession)
    const unsubscribe = db.onAuthStateChange((newUser) => {
      if (!mounted) return;
      setUser(newUser);
      cacheUser(newUser);
      setLoading(false);
      setInitialized(true);
    });

    // Verificar sessão existente
    const checkSession = async () => {
      try {
        console.log("🔐 Auth: checking current session...");
        const currentUser = await withTimeout(db.getCurrentUser(), 4000);
        if (mounted) {
          setUser(currentUser);
          cacheUser(currentUser);
        }
        console.log("🔐 Auth: session loaded", { hasUser: !!currentUser });
      } catch (error) {
        console.error("🔐 Auth: session check failed", error);
        // NÃO limpar user aqui se já temos cache - apenas se realmente não houver sessão
        if (mounted && !user) {
          setUser(null);
          cacheUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
          setInitialized(true);
        }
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
      console.log("🔐 Auth: signIn start");
      const { user, error } = await withTimeout(db.signIn(email, password), 8000);
      console.log("🔐 Auth: signIn done", { hasUser: !!user, hasError: !!error });
      if (user) setUser(user);
      return { error };
    } catch (e) {
      console.error("🔐 Auth: signIn timeout/error", e);
      return { error: "Falha ao entrar (timeout). Tente novamente." };
    }
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      console.log("🔐 Auth: signUp start");
      const { user, error } = await withTimeout(db.signUp(email, password, name), 12000);
      console.log("🔐 Auth: signUp done", { hasUser: !!user, hasError: !!error });
      if (user) setUser(user);
      return { error };
    } catch (e) {
      console.error("🔐 Auth: signUp timeout/error", e);
      return { error: "Falha ao cadastrar (timeout). Tente novamente." };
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
