import { createContext } from 'react';

export interface LocalUser {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    role: 'CUSTOMER' | 'ADMIN';
}

export interface AuthCredentials {
    email: string;
    password: string;
}

export interface AuthContextValue {
    user: LocalUser | null;
    login: (credentials: AuthCredentials) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    updateProfile: (updates: { fullName: string; phone?: string | null }) => Promise<{ success: boolean; error?: string }>;
    refreshUser: () => Promise<{ success: boolean; error?: string }>;
    register: (user: Omit<LocalUser, 'id'>, password: string) => Promise<{ success: boolean; error?: string }>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
