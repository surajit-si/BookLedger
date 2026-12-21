"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { userType } from "@/store/slice/userSlice";
import ActionSection from "./components/ActionSection";
import RefreshButton from "./components/RefreshButton";
import VerifyUserSection from "./components/VerifyUsersSection";
import { useToast } from "@/app/hooks/useToast";
import { apiFetch } from "@/app/hooks/apiFetch";
import VerifyToastButton from "./components/Toast/verifyToastButton";

export default function Home() {
  const { show: showToast } = useToast();
  const user = useSelector((s: RootState) => s.userReducer) as userType | null;

  //? toast only when: user is signed in, role is null, and the check returns a blank array
  useEffect(() => {
    if (!user) return;

    //? already has a role (MEMBER/STAFF/ADMIN) → never show the verify toast
    if (user.role !== null) return;

    const checkApplications = async () => {
      try {
        const res = await apiFetch("/api/v1/user-application-check");
        if (!res.ok) return;
        const data = await res.json();
        const applications = data.data ?? [];

        // blank array → no pending application → prompt to verify
        if (applications.length === 0) {
          showToast({
            title: "Verify your account",
            type: "info",
            duration: 5000,
            children: <VerifyToastButton />,
          });
        }
      } catch {
        // network error → silently skip, no toast
      }
    };

    void checkApplications();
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
