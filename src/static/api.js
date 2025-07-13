import axios from "axios";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "./constant";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

const publicPaths = ["/api/user/check-availability/", "/api/user/register/"];

api.interceptors.request.use((config) => {
    const isPublic = publicPaths.some(path => config.url?.startsWith(path));

    if (isPublic) {
        delete config.headers.Authorization;
    } else {
        const token = localStorage.getItem(ACCESS_TOKEN);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        const publicPaths = ["/api/user/check-availability/", "/api/user/register/"];
        const isPublic = publicPaths.some(path => originalRequest.url?.includes(path));

        if (error.response?.status === 401 && !originalRequest._retry && !isPublic) {
            originalRequest._retry = true;

            const accessToken = localStorage.getItem(ACCESS_TOKEN);
            const refreshToken = localStorage.getItem(REFRESH_TOKEN);

            if (!accessToken || !refreshToken) {
                localStorage.clear();
                window.location.href = "/login";
                return Promise.reject(error);
            }

            try {
                const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/token/refresh/`, {
                    refresh: refreshToken,
                });

                const newAccessToken = res.data.access;
                localStorage.setItem(ACCESS_TOKEN, newAccessToken);

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                console.error("🔒 Refresh token failed:", refreshError);
                localStorage.clear();
                window.location.href = "/login";
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;