import { createContext, useCallback, useContext, useEffect, useReducer } from "react";
import type { AuthContextType, User, AuthProviderProps, AuthState, AuthAction} from "./Auth.type";
import axios from '../utils/axios';

const AuthContext = createContext<AuthContextType | undefined>(undefined);


function userReducer(state: AuthState, action: AuthAction): AuthState {
	switch (action.type) {
		case "LOGIN":
			return { user: action.payload.user, token: action.payload.token };
		case "LOGOUT":
			return { user: null, token: null };
		default:
			return state;
	}
}



export const AuthProvider = ({ children }: AuthProviderProps) => {
	const [user, setUser] = useReducer(userReducer, { user: null, token: null });;

	useEffect(() => { 
		const _user = localStorage.getItem("user");
		if (_user) {
			const user = JSON.parse(_user);
			setUser({ type: "LOGIN", payload: user });
		}
	}, [])

	useEffect(() => {
		if (!user.token) return;

		const requestId = axios.interceptors.request.use((config) => {
			config.headers.Authorization = `Bearer ${user.token}`;
			return config;
		});

		const responseId = axios.interceptors.response.use(
			(response) => response,
			async (error) => {
				const originalRequest = error.config;
				if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/refresh')) {
					originalRequest._retry = true;
					try {
						const response = await axios.get('/auth/refresh', { withCredentials: true });
						const { user, token } = response.data;
						setUser({ type: "LOGIN", payload: { user, token } });
						localStorage.setItem("user", JSON.stringify({ user, token }));
						return axios(originalRequest);
					} catch (err) {
						logout();
						return Promise.reject(err);
					}
				}
				return Promise.reject(error);
			}
		);

		return () => {
			axios.interceptors.request.eject(requestId);
			axios.interceptors.response.eject(responseId);
		};
	}, [user.token]);

	const login = useCallback((newUser: User, newToken: string) => {
		setUser({ type: "LOGIN", payload: {user: newUser, token: newToken} });
		localStorage.setItem("user", JSON.stringify({ user: newUser, token: newToken }));
	}, []);

	const logout = useCallback(() => {
		setUser({ type: "LOGOUT" });
		localStorage.removeItem("user");
	}, []);

	const value: AuthContextType = {
		user,
		isAuthenticated: !!user.token,
		login,
		logout
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to access the auth context.
 * Throws an error if used outside of AuthProvider.
 */
export const useAuth = (): AuthContextType => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};
