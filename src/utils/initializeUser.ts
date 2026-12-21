"use client";

import { store } from "@/store/store";
import { setUser as setUserAction } from "@/store/slice/userSlice";
import { apiFetch } from "@/app/hooks/apiFetch";

export default async function initializeUser() {
  try {
    const res = await apiFetch("/api/v1/get-user");

    if (!res.ok) {
      store.dispatch(setUserAction(null));
      return;
    }

    const user = await res.json();
    store.dispatch(setUserAction(user.data));
  } catch (error) {
    store.dispatch(setUserAction(null));
  }
}
