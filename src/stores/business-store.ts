import { create } from "zustand";
import { BusinessProfile, ProcessInput, AnalysisResult } from "@/types";

interface BusinessState {
  businessProfile: BusinessProfile | null;
  processInputs: ProcessInput[];
  currentAnalysis: AnalysisResult | null;
  analysisHistory: AnalysisResult[];
  isLoadingProfile: boolean;
  isLoadingInputs: boolean;
  isLoadingAnalysis: boolean;

  // Actions
  setBusinessProfile: (profile: BusinessProfile | null) => void;
  setProcessInputs: (inputs: ProcessInput[]) => void;
  addProcessInput: (input: ProcessInput) => void;
  updateProcessInput: (id: string, updates: Partial<ProcessInput>) => void;
  removeProcessInput: (id: string) => void;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
  setAnalysisHistory: (history: AnalysisResult[]) => void;
  addAnalysisToHistory: (analysis: AnalysisResult) => void;
  setLoadingProfile: (loading: boolean) => void;
  setLoadingInputs: (loading: boolean) => void;
  setLoadingAnalysis: (loading: boolean) => void;
  reset: () => void;
}

const initialState = {
  businessProfile: null,
  processInputs: [],
  currentAnalysis: null,
  analysisHistory: [],
  isLoadingProfile: false,
  isLoadingInputs: false,
  isLoadingAnalysis: false,
};

export const useBusinessStore = create<BusinessState>()((set) => ({
  ...initialState,

  setBusinessProfile: (profile) => set({ businessProfile: profile }),

  setProcessInputs: (inputs) => set({ processInputs: inputs }),

  addProcessInput: (input) =>
    set((state) => ({
      processInputs: [input, ...state.processInputs],
    })),

  updateProcessInput: (id, updates) =>
    set((state) => ({
      processInputs: state.processInputs.map((pi) =>
        pi.id === id ? { ...pi, ...updates } : pi
      ),
    })),

  removeProcessInput: (id) =>
    set((state) => ({
      processInputs: state.processInputs.filter((pi) => pi.id !== id),
    })),

  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),

  setAnalysisHistory: (history) => set({ analysisHistory: history }),

  addAnalysisToHistory: (analysis) =>
    set((state) => ({
      analysisHistory: [analysis, ...state.analysisHistory],
    })),

  setLoadingProfile: (loading) => set({ isLoadingProfile: loading }),
  setLoadingInputs: (loading) => set({ isLoadingInputs: loading }),
  setLoadingAnalysis: (loading) => set({ isLoadingAnalysis: loading }),

  reset: () => set(initialState),
}));
