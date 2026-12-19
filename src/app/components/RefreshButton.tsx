"use client";
import { useEffect } from "react";
import initializeUser from "@/utils/initializeUser";

export default function RefreshButton() {
  useEffect(() => {
    initializeUser();
  }, []);
  return <div className="hidden"></div>;
}
