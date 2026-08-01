import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authClient, signIn, signUp, signOut } from "./auth-client";

interface AuthState {
  isLoading: boolean;
  isSignedIn: boolean;
  userName: string | null;
  userEmail: string | null;
  refresh: () => Promise<void>;
  signIn: typeof signIn;
  signUp: typeof signUp;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  async function refresh() {
    try {
      const session = await authClient.getSession();
      setIsSignedIn(!!session.data?.user);
      setUserName(session.data?.user?.name ?? session.data?.user?.email ?? null);
      setUserEmail(session.data?.user?.email ?? null);
    } catch {
      setIsSignedIn(false);
      setUserName(null);
      setUserEmail(null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const value: AuthState = {
    isLoading,
    isSignedIn,
    userName,
    userEmail,
    refresh,
    signIn: async (email, password) => {
      const r = await signIn(email, password);
      if (r.success) await refresh();
      return r;
    },
    signUp: async (email, password, name) => {
      const r = await signUp(email, password, name);
      if (r.success) await refresh();
      return r;
    },
    signOut: async () => {
      await signOut();
      setIsSignedIn(false);
      setUserName(null);
      setUserEmail(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
