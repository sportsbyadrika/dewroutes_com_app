import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setAccessToken } from '../api/client';
import { setLanguage, type AppLanguage } from '../i18n';

export interface CurrentUser {
  hashId: string;
  name: string;
  mobile: string;
  email: string | null;
  role: 'super_admin' | 'institution_admin' | 'staff' | 'delivery_partner';
  institutionId: string | null;
  preferredLanguage: string;
  avatarUrl?: string | null;
}

export interface Institution {
  hashId: string;
  name: string;
  logoUrl: string | null;
  status: string;
  validTo: string | null;
  graceDays: number;
}

interface AuthState {
  user: CurrentUser | null;
  institution: Institution | null;
  loading: boolean;
  login: (mobile: string, password: string, captchaToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  setUser: (u: CurrentUser) => void;
}

const AuthCtx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshMe() {
    try {
      const res = await api.get('/profile/me');
      setUser(res.data.user);
      setInstitution(res.data.institution ?? null);
      if (res.data.user?.preferredLanguage) {
        setLanguage(res.data.user.preferredLanguage as AppLanguage);
      }
    } catch {
      setUser(null);
      setInstitution(null);
    }
  }

  useEffect(() => {
    void (async () => {
      await refreshMe();
      setLoading(false);
    })();
  }, []);

  async function login(mobile: string, password: string, captchaToken?: string) {
    const res = await api.post('/auth/login', { mobile, password, captchaToken });
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    if (res.data.user?.preferredLanguage) setLanguage(res.data.user.preferredLanguage as AppLanguage);
    await refreshMe();
  }

  async function logout() {
    try {
      await api.post('/auth/logout', {});
    } finally {
      setAccessToken(null);
      setUser(null);
      setInstitution(null);
    }
  }

  const value = useMemo<AuthState>(
    () => ({ user, institution, loading, login, logout, refreshMe, setUser }),
    // login/logout/refreshMe only close over stable state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, institution, loading],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
