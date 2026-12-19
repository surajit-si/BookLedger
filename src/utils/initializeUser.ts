"use client";

import { store } from "@/store/store";
import { setUser as setUserAction } from "@/store/slice/userSlice";

export default async function initializeUser() {
  try {
    const res = await fetch("/api/v1/get-user", {
      credentials: "include",
    });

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
