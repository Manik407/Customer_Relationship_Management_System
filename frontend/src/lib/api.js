// frontend/src/lib/api.js
import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

let accessToken = null;

/**
 * Setter for access token (used by AuthContext)
 */
export const setAccessToken = (token) => {
    accessToken = token;
};

/**
 * Getter (in case other code needs it)
 */
export const getAccessToken = () => accessToken;

/**
 * axios instance used throughout app
 * withCredentials:true so cookies (refresh cookie 'jid') are sent
 */
const api = axios.create({
    baseURL: BASE,
    withCredentials: true,
});

// Attach Authorization header automatically if accessToken is set
api.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
