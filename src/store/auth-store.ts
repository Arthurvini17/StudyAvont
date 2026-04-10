import { create } from "zustand";

interface User {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  subscriptionTier: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;

  fetchUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  error: null,

  fetchUser: async () => {
    try {
      set({ isLoading: true });
      
      // Safety timeout to prevent permanent loading state
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const res = await fetch("/api/auth/me", { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        set({ user: data.user, isLoading: false });
      } else {
        set({ user: null, isLoading: false });
      }
    } catch (err) {
      console.error("Auth check failed:", err);
      set({ user: null, isLoading: false });
    }
  },

  login: async (email, password) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      set({ error: null, isLoading: true });
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await res.json();

      if (res.ok) {
        set({ user: data.user, isLoading: false });
        return true;
      } else {
        set({ error: data.error, isLoading: false });
        return false;
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === "AbortError";
      set({ 
        error: isTimeout ? "O servidor demorou muito para responder. Tente reiniciar o servidor dev." : "Erro de conexão", 
        isLoading: false 
      });
      return false;
    }
  },

  register: async (email, password, fullName) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      set({ error: null, isLoading: true });
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await res.json();

      if (res.ok) {
        set({ user: data.user, isLoading: false });
        return true;
      } else {
        set({ error: data.error, isLoading: false });
        return false;
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === "AbortError";
      set({ 
        error: isTimeout ? "O servidor demorou muito para responder. Tente reiniciar o servidor dev." : "Erro de conexão", 
        isLoading: false 
      });
      return false;
    }
  },

  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({ user: null });
  },

  clearError: () => set({ error: null }),
}));
