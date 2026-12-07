import { ApiConfig } from "@rock-and-scroll/shared/types/api";


const getApiBaseUrl = (): string => {
    const envUrl = import.meta.env.VITE_API_BASE_URL;

    if(envUrl)
        return envUrl;

    return "http://localhost:3001";
}

export const API_CONFIG: ApiConfig = {
    baseUrl: getApiBaseUrl(),
    timeout: 120000,
    retries: 1,
};

export const API_ENDPOINTS = {
    CREATE_PRESENTATION: "/api/v1/presentations/create",
} as const;

export const buildApiUrl = (endpoint: string): string => {
    if (import.meta.env.MODE === "production") // build:frontend --mode production
        return endpoint

    return `${API_CONFIG.baseUrl}${endpoint}`;
}