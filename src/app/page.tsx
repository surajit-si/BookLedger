"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { userType } from "@/store/slice/userSlice";
import RefreshButton from "./components/RefreshButton";
import AdminPanel from "./components/adminPanel";
import LoadingSpinner from "./components/LoadingSpinner";
import StaffPanel from "./components/staffPanel";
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

  //? user is null → still loading the session → show the spinner
  if (user === null) {
    return (
      <>
        <RefreshButton />
        <main className="flex-1 p-8 bg-canvas">
          <LoadingSpinner className="mt-24" />
        </main>
      </>
    );
  }

  return (
    <>
      <RefreshButton />
      <main className="flex-1 p-8 bg-canvas">
        {/*? role-based panels: admin sees the admin panel, staff sees the staff panel */}
        {user.role === "ADMIN" && <AdminPanel />}
        {user.role === "STAFF" && <StaffPanel />}
      </main>
    </>
  );
}
