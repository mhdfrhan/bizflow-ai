import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/auth-store";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const { tokens } = useAuthStore.getState();
        if (tokens?.accessToken) {
          config.headers.Authorization = `Bearer ${tokens.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && originalRequest) {
          const { tokens, logout } = useAuthStore.getState();
          
          if (tokens?.refreshToken) {
            try {
              const response = await axios.post(`${API_URL}/auth/refresh`, {
                refreshToken: tokens.refreshToken,
              });
              
              const newAccessToken = response.data.data.accessToken;
              useAuthStore.getState().setTokens({
                ...tokens,
                accessToken: newAccessToken,
              });
              
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              return this.client(originalRequest);
            } catch (refreshError) {
              logout();
              window.location.href = "/login";
            }
          } else {
            logout();
            window.location.href = "/login";
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  get instance() {
    return this.client;
  }
}

export const apiClient = new ApiClient().instance;

// API functions
export const api = {
  // Auth
  auth: {
    register: (data: { email: string; password: string; fullName: string }) =>
      apiClient.post("/auth/register", data),
    login: (data: { email: string; password: string }) =>
      apiClient.post("/auth/login", data),
    logout: () => apiClient.post("/auth/logout"),
    refresh: (refreshToken: string) =>
      apiClient.post("/auth/refresh", { refreshToken }),
    forgotPassword: (email: string) =>
      apiClient.post("/auth/forgot-password", { email }),
    resetPassword: (token: string, password: string) =>
      apiClient.post("/auth/reset-password", { token, password }),
  },

  // User
  user: {
    getMe: () => apiClient.get("/users/me"),
    updateMe: (data: { fullName?: string }) => apiClient.put("/users/me", data),
    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      apiClient.put("/users/me/password", data),
  },

  // Business Profile
  business: {
    get: () => apiClient.get("/business-profile"),
    create: (data: object) => apiClient.post("/business-profile", data),
    update: (data: object) => apiClient.put("/business-profile", data),
  },

  // Process Input
  process: {
    list: (params?: { page?: number; limit?: number; status?: string }) =>
      apiClient.get("/process-inputs", { params }),
    get: (id: string) => apiClient.get(`/process-inputs/${id}`),
    create: (data: object) => apiClient.post("/process-inputs", data),
    update: (id: string, data: object) =>
      apiClient.put(`/process-inputs/${id}`, data),
    delete: (id: string) => apiClient.delete(`/process-inputs/${id}`),
    submit: (id: string) => apiClient.post(`/process-inputs/${id}/submit`),
  },

  // Analysis
  analysis: {
    trigger: (processInputId: string) =>
      apiClient.post(`/analysis/${processInputId}`),
    getStatus: (analysisId: string) =>
      apiClient.get(`/analysis/${analysisId}/status`),
    get: (analysisId: string) => apiClient.get(`/analysis/${analysisId}`),
    getById: (analysisId: string) => apiClient.get(`/analysis/${analysisId}`),
    getHistory: (params?: { page?: number; limit?: number }) =>
      apiClient.get("/analysis/history", { params }),
    updateRecommendation: (
      analysisId: string,
      recommendationId: string,
      data: { isImplemented: boolean; implementationNotes?: string }
    ) =>
      apiClient.patch(
        `/analysis/${analysisId}/recommendations/${recommendationId}`,
        data
      ),
    downloadReport: (analysisId: string) =>
      apiClient.get(`/analysis/${analysisId}/report`, { responseType: "blob" }),
  },

  // Admin
  admin: {
    getUsers: (params?: { page?: number; limit?: number; search?: string }) =>
      apiClient.get("/admin/users", { params }),
    getAnalytics: () => apiClient.get("/admin/analytics"),
  },
};
