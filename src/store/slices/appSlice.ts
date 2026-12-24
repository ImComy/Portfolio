import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type LoadStatus = "idle" | "loading" | "ready";

export interface AppCacheState {
  /** Whether the one-time initial session boot screen has finished */
  bootComplete: boolean;
  /** Overall preload progress (0–100) */
  bootProgress: number;
  /** Current preload status label key under `loader.*` */
  bootStage: "preparing" | "sky" | "companions" | "ready";
  /** Whether theme, overrides, and initial weather telemetry have settled */
  atmosphereReady: boolean;
  /** Map of preloaded asset URLs -> true */
  loadedAssets: Record<string, boolean>;
  /** Map of visited routes cached during this session */
  visitedRoutes: Record<string, number>;
  /** Per-section readiness tracking */
  sectionStatus: Record<string, LoadStatus>;
  /** Warmed case-study slugs */
  cachedProjects: Record<string, boolean>;
}

const initialState: AppCacheState = {
  bootComplete: false,
  bootProgress: 0,
  bootStage: "preparing",
  atmosphereReady: false,
  loadedAssets: {},
  visitedRoutes: {},
  sectionStatus: {},
  cachedProjects: {},
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setBootProgress(state, action: PayloadAction<number>) {
      state.bootProgress = Math.max(0, Math.min(100, Math.round(action.payload)));
    },
    setBootStage(state, action: PayloadAction<AppCacheState["bootStage"]>) {
      state.bootStage = action.payload;
    },
    markAssetLoaded(state, action: PayloadAction<string>) {
      state.loadedAssets[action.payload] = true;
    },
    markAssetsBatchLoaded(state, action: PayloadAction<string[]>) {
      for (const url of action.payload) {
        state.loadedAssets[url] = true;
      }
    },
    markAtmosphereReady(state) {
      state.atmosphereReady = true;
    },
    completeBoot(state) {
      state.bootProgress = 100;
      state.bootStage = "ready";
      state.bootComplete = true;
    },
    markRouteVisited(state, action: PayloadAction<string>) {
      state.visitedRoutes[action.payload] = Date.now();
    },
    setSectionStatus(
      state,
      action: PayloadAction<{ id: string; status: LoadStatus }>
    ) {
      state.sectionStatus[action.payload.id] = action.payload.status;
    },
    markProjectCached(state, action: PayloadAction<string>) {
      state.cachedProjects[action.payload] = true;
    },
  },
});

export const {
  setBootProgress,
  setBootStage,
  markAssetLoaded,
  markAssetsBatchLoaded,
  markAtmosphereReady,
  completeBoot,
  markRouteVisited,
  setSectionStatus,
  markProjectCached,
} = appSlice.actions;

export default appSlice.reducer;

