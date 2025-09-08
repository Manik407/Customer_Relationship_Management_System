// frontend/src/context/AuthContext.js
import { createContext, useState, useEffect } from "react";
import api, { setAccessToken, getAccessToken } from "../lib/api";
import axios from "axios";

export const AuthContext = createContext(null);

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Refresh queue primitives:
 * - ensures only one refresh call is in-flight
 * - queues callbacks that need the new token
 */
let isRefreshing = false;
let refreshPromise = null;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
    refreshSubscribers.push(cb);
}
function onRefreshed(token) {
    refreshSubscribers.forEach((cb) => cb(token));
    refreshSubscribers = [];
}

/**
 * doRefresh(): call /auth/refresh using axios (no interceptors),
 * so it doesn't trigger the response interceptor loop.
 * Returns the axios response (with data.accessToken & data.user).
 */
async function doRefresh() {
    if (isRefreshing) return refreshPromise;

    isRefreshing = true;
    refreshPromise = axios
        .post(`${BASE}/auth/refresh`, {}, { withCredentials: true })
        .then((res) => {
            // set token in our api instance
            setAccessToken(res.data.accessToken);
            isRefreshing = false;
            onRefreshed(res.data.accessToken);
            return res;
        })
        .catch((err) => {
            isRefreshing = false;
            onRefreshed(null); // notify subscribers refresh failed
            throw err;
        });

    return refreshPromise;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Login: calls backend login, stores user and access token
    const login = async (email, password) => {
        const res = await api.post("/auth/login", { email, password });
        setUser(res.data.user);
        setAccessToken(res.data.accessToken);
        return res;
    };

    // Logout: call backend to clear refreshToken cookie + clear client state
    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch (e) {
            // ignore errors
        } finally {
            setUser(null);
            setAccessToken(null);
        }
    };

    // On mount: try to refresh (relies on backend cookie 'jid' being present)
    useEffect(() => {
        const init = async () => {
            try {
                const res = await doRefresh(); // will set accessToken internally
                setUser(res.data.user);
            } catch (err) {
                setUser(null);
                setAccessToken(null);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    // Response interceptor: when a request receives 401, attempt refresh and retry original.
    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                // If no response or not 401, forward the error
                if (!error.response || error.response.status !== 401) {
                    return Promise.reject(error);
                }

                // If we've already retried this request, don't loop
                if (originalRequest._retry) {
                    return Promise.reject(error);
                }
                originalRequest._retry = true;

                // If a refresh is already running, wait for it and retry after it's done
                if (isRefreshing) {
                    return new Promise((resolve, reject) => {
                        subscribeTokenRefresh((newToken) => {
                            if (!newToken) return reject(error);
                            // attach new token and retry
                            originalRequest.headers = originalRequest.headers || {};
                            originalRequest.headers.Authorization = `Bearer ${newToken}`;
                            resolve(api(originalRequest));
                        });
                    });
                }

                // Otherwise, call refresh
                try {
                    const refreshRes = await doRefresh(); // sets access token on success
                    const newToken = refreshRes.data.accessToken;
                    // update user state if provided by refresh
                    if (refreshRes.data.user) setUser(refreshRes.data.user);
                    // attach new token & retry original request
                    originalRequest.headers = originalRequest.headers || {};
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return api(originalRequest);
                } catch (refreshErr) {
                    // Refresh failed -> logout client
                    setUser(null);
                    setAccessToken(null);
                    return Promise.reject(refreshErr);
                }
            }
        );

        return () => {
            api.interceptors.response.eject(interceptor);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}
