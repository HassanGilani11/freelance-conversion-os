/**
 * Base generic fetch wrapper linking the frontend strictly to the FastAPI server.
 * All API routing on the client and server should go through this function to ensure
 * consistency, centralized error handling, and correct base URL concatenation.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface FetchOptions extends RequestInit {
    token?: string;
    isFormData?: boolean;
}

export async function fetchFromAPI(endpoint: string, options: FetchOptions = {}) {
    const { token, isFormData, ...customConfig } = options;

    const headers: HeadersInit = {};

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (!isFormData) {
        headers["Content-Type"] = "application/json";
    }

    // Merge headers into the RequestInit config
    const config: RequestInit = {
        ...customConfig,
        headers: {
            ...headers,
            ...customConfig.headers,
        },
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

        // We explicitly look at the structure returned by FastAPI
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || errorData.message || response.statusText || 'An error occurred');
        }

        // Some endpoints may not return JSON (like 204 No Content)
        const text = await response.text();
        return text ? JSON.parse(text) : {};
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unknown network error occurred while calling the API.');
    }
}
