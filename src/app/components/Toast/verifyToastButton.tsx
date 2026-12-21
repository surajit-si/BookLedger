"use client";

import { useToast } from "@/app/hooks/useToast";
import { apiFetch } from "@/app/hooks/apiFetch";

export default function VerifyToastButton() {
  const { show: showToast } = useToast();

  const handleVerify = async () => {
    try {
      const res = await apiFetch("/api/v1/apply-verification", {
        method: "POST",
      });

      if (res.ok) {
        await res.json();
        showToast({
          title: "Verification Requested",
          type: "success",
          duration: 3000,
          children: <p>Your verification request has been submitted.</p>,
        });
      } else {
        const errorData = await res.json();
        showToast({
          title: "Verification Failed",
          type: "danger",
          duration: 5000,
          children: <p>{errorData.error || errorData.message || "Could not submit request"}</p>,
        });
      }
    } catch {
      showToast({
        title: "Error",
        type: "danger",
        duration: 3000,
        children: <p>Something went wrong. Please try again.</p>,
      });
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      <p className="text-sm text-muted">No pending applications found</p>
      <div className="flex justify-end">
        <button
          onClick={handleVerify}
          className="px-3 py-1.5 bg-info text-white text-xs rounded-md hover:bg-info/90 transition-colors font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info"
        >
          Verify your account
        </button>
      </div>
    </div>
  );
}
