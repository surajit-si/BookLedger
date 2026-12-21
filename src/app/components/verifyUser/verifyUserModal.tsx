"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/app/hooks/useToast";
import type { VerificationRequest } from "./types";

export default function VerifyUserModal({
  application,
  onClose,
  onApproved,
}: {
  application: VerificationRequest;
  onClose: () => void;
  onApproved: () => void;
}) {
  const { user } = application;
  const { show: showToast } = useToast();
  const [isApproving, setIsApproving] = useState(false);

  const handleApprove = async () => {
    if (isApproving) return;
    setIsApproving(true);

    try {
      const body = new FormData();
      // application.id → the ID of the application this modal was opened for
      body.append("applicationId", application.id);

      const res = await fetch("/api/v1/approve-user", {
        method: "POST",
        credentials: "include",
        body,
      });

      if (res.ok) {
        showToast({
          title: "User Approved",
          type: "success",
          duration: 3000,
          children: <p>{user.name} is now a member.</p>,
        });
        onApproved();
        return;
      }

      const errorData = await res.json();
      showToast({
        title: "Could not approve",
        type: "danger",
        duration: 5000,
        children: (
          <p>{errorData.error || errorData.message || "Please try again."}</p>
        ),
      });
    } catch {
      showToast({
        title: "Error",
        type: "danger",
        duration: 3000,
        children: <p>Something went wrong. Please try again.</p>,
      });
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-surface rounded-xl border border-border shadow-outer p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted hover:text-ink transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* User info */}
        <div className="text-center mb-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-accent-soft flex items-center justify-center text-lg font-bold text-accent">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h3 className="mt-3 font-semibold text-ink text-lg">{user.name}</h3>
          <p className="text-xs text-muted mt-1">{application.status}</p>
        </div>

        {/* Details */}
        <div className="space-y-3 mb-6">
          {user.email && (
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted shrink-0">Email</span>
              <span className="text-ink wrap-break-word text-right">
                {user.email}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted shrink-0">Phone</span>
            <span className="text-ink wrap-break-word text-right">
              {user.phone}
            </span>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted shrink-0">Address</span>
            <span className="text-ink wrap-break-word text-right">
              {user.address}
            </span>
          </div>
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted shrink-0">Applied on</span>
            <span className="text-ink">
              {new Date(application.applied_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Approve / Reject buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleApprove}
            disabled={isApproving}
            className="flex-1 py-3.5 bg-info text-white rounded-lg text-base font-medium hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isApproving ? "Approving..." : "Approve"}
          </button>
          <button
            className="flex-1 py-3.5 bg-danger text-white rounded-lg text-base font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
