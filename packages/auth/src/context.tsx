import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { api, hasAccessToken } from '@minza/api-client';
import type { User, JWTClaims } from '@minza/shared';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  roles: string[];
  permissions: string[];
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  enable2FA: () => Promise<{ secret: string; qrCode: string }>;
  verify2FA: (token: string) => Promise<void>;
  disable2FA: (token: string) => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    roles: [],
    permissions: [],
  });

  const refreshUser = useCallback(async () => {
    if (!hasAccessToken()) {
      setState(prev => ({ ...prev, user: null, isLoading: false }));
      return;
    }
    try {
      const response = await api.auth.me();
      if (response.success && response.data) {
        // Server returns { user: {...}, roles, permissions }. Normalize so `user`
        // is always the user object and roles/permissions are top-level too.
        const payload = response.data as unknown as {
          user?: User & { roles?: string[]; permissions?: string[] };
          roles?: string[];
          permissions?: string[];
        };
        const user = (payload.user ?? (payload as unknown as User)) as User & {
          roles?: string[];
          permissions?: string[];
        };
        const roles = payload.roles ?? user.roles ?? [];
        const permissions = payload.permissions ?? user.permissions ?? [];

        setState(prev => ({
          ...prev,
          user: { ...user, roles, permissions } as User,
          isAuthenticated: true,
          roles,
          permissions,
        }));
      } else {
        setState(prev => ({ ...prev, user: null, isAuthenticated: false, roles: [], permissions: [] }));
      }
    } catch {
      setState(prev => ({ ...prev, user: null, isAuthenticated: false, roles: [], permissions: [] }));
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, rememberMe = false) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      await api.auth.login({ email, password, rememberMe });
      await refreshUser();
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      await api.auth.register(data);
      // Registration does not return a token, so sign in immediately after.
      await api.auth.login({ email: data.email, password: data.password });
      await refreshUser();
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      await api.auth.logout();
    } finally {
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        roles: [],
        permissions: [],
      });
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    const response = await api.auth.updateProfile(data);
    if (response.success && response.data) {
      setState(prev => ({ ...prev, user: response.data! }));
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await api.auth.changePassword({ currentPassword, newPassword });
  };

  const enable2FA = async () => {
    const response = await api.auth.enable2FA();
    if (!response.success || !response.data) throw new Error('Failed to enable 2FA');
    return response.data;
  };

  const verify2FA = async (token: string) => {
    await api.auth.verify2FA({ token });
    await refreshUser();
  };

  const disable2FA = async (token: string) => {
    await api.auth.disable2FA({ token });
    await refreshUser();
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
      changePassword,
      enable2FA,
      verify2FA,
      disable2FA,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useRole(roles: string | string[]) {
  const { roles: userRoles } = useAuth();
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  return allowedRoles.some(role => userRoles.includes(role));
}

export function usePermission(permission: string) {
  const { permissions } = useAuth();
  return permissions.includes(permission) || permissions.includes('*:*') || permissions.includes('*:manage');
}