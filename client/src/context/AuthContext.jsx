import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../configs/api";

const TOKEN_KEY = "authToken";
const AuthContext = createContext(null);

// Add the computed fields the UI uses (fullName, imageUrl) to the API user
const withDisplayFields = (user) =>
    user ? { ...user, fullName: user.name, imageUrl: user.image } : null;

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
    const [user, setUser] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);

    const saveSession = (newToken, newUser) => {
        localStorage.setItem(TOKEN_KEY, newToken);
        setToken(newToken);
        setUser(withDisplayFields(newUser));
    };

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem("currentWorkspaceId");
        setToken(null);
        setUser(null);
    }, []);

    // Restore the session on page load
    useEffect(() => {
        if (!token) {
            setIsLoaded(true);
            return;
        }
        api.get("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
            .then(({ data }) => setUser(withDisplayFields(data.user)))
            .catch(() => logout())
            .finally(() => setIsLoaded(true));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Log out automatically if the server says the token is no longer valid
    useEffect(() => {
        const id = api.interceptors.response.use(
            (res) => res,
            (error) => {
                if (error?.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) logout();
                return Promise.reject(error);
            }
        );
        return () => api.interceptors.response.eject(id);
    }, [logout]);

    const login = async (email, password) => {
        const { data } = await api.post("/api/auth/login", { email, password });
        saveSession(data.token, data.user);
    };

    const register = async (name, email, password) => {
        const { data } = await api.post("/api/auth/register", { name, email, password });
        saveSession(data.token, data.user);
    };

    const updateProfile = async (updates) => {
        const { data } = await api.put("/api/auth/profile", updates, { headers: { Authorization: `Bearer ${token}` } });
        setUser(withDisplayFields(data.user));
        return data;
    };

    // Async to match how components already call `await getToken()`
    const getToken = useCallback(async () => localStorage.getItem(TOKEN_KEY), []);

    const value = useMemo(() => ({
        user,
        userId: user?.id || null,
        isLoaded,
        isSignedIn: !!user,
        getToken,
        login,
        register,
        logout,
        updateProfile,
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [user, isLoaded, getToken, logout, token]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
    const { user, isLoaded, isSignedIn } = useContext(AuthContext);
    return { user, isLoaded, isSignedIn };
};
