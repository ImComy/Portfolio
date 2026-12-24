import { configureStore } from "@reduxjs/toolkit";
import appReducer from "@/store/slices/appSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      app: appReducer,
    },
    devTools: process.env.NODE_ENV !== "production",
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

