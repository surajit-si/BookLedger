"use client";

import { X } from "lucide-react";
import type { VerificationRequest } from "./types";

export default function VerifyUserModal({
  application,
  onClose,
}: {
  application: VerificationRequest;
  onClose: () => void;
}) {
  const { user } = application;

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
          <p className="text-xs text-muted mt-1">
            {application.status}
          </p>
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
            className="flex-1 py-3.5 bg-info text-white rounded-lg text-base font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Approve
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
