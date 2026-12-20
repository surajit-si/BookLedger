"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { userType } from "@/store/slice/userSlice";
import ActionSection from "./components/ActionSection";
import RefreshButton from "./components/RefreshButton";
import VerifyUserSection from "./components/VerifyUsersSection";
import { useToast } from "@/app/hooks/useToast";
import VerifyToastButton from "./components/Toast/verifyToastButton";

export default function Home() {
  const { show: showToast } = useToast();
  const user = useSelector((s: RootState) => s.userReducer) as userType | null;

  //? if user dont have any role the verify toast
  useEffect(() => {
    if (user && user.role === null) {
      showToast({
        title: "Verify your account",
        type: "info",
        duration: 5000,
        children: <VerifyToastButton />,
      });
    }
  }, [user, showToast]);

  return (
    <>
      <RefreshButton />
      <main className="flex-1 p-8 bg-canvas">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Actions Section */}
          <ActionSection />

          {/* Verify Users Section */}
          <VerifyUserSection />
        </div>
      </main>
    </>
  );
}
