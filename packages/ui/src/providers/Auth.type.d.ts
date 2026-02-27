import type { ReactNode } from "react";


/**
 * Represents the user data structure.
 */
export interface User {
	id: string;
	email: string;
	username?: string;
	role?: string;
}



export interface AuthProviderProps {
	children: ReactNode;
}

export type AuthState = { user: User | null, token: string | null };
export type AuthAction = { type: 'LOGIN', payload: AuthState } | { type: 'LOGOUT' };

/**
 * Shape of the authentication context.
 */
export interface AuthContextType {
    user: AuthState;
    isAuthenticated: boolean;
    login: (user: User, token: string) => void;
    logout: () => void;
}