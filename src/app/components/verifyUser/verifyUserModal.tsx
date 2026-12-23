"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/app/hooks/useToast";
import { apiFetch } from "@/app/hooks/apiFetch";
import type { VerificationRequest } from "./types";

export default function VerifyUserModal({
  application,
  onClose,
  onApproved,
  onRejected,
}: {
  application: VerificationRequest;
  onClose: () => void;
  onApproved: () => void;
  onRejected: () => void;
}) {
  const { user } = application;
  const { show: showToast } = useToast();
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  //? which view the modal is in: main, or the approve/reject detail step
  const [step, setStep] = useState<"main" | "approve" | "reject">("main");

  //? the reason input lives in the reject step; it's required to reject
  const [rejectionReason, setRejectionReason] = useState("");
  const [reasonError, setReasonError] = useState(false);

  //? member-record fields live in the approve step; both are required
  const [cardNumber, setCardNumber] = useState("");
  const [course, setCourse] = useState("");
  const [memberFieldError, setMemberFieldError] = useState(false);

  //? Escape closes the modal unless a request is in flight
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isApproving && !isRejecting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isApproving, isRejecting, onClose]);

  const handleApprove = async () => {
    if (isApproving) return;

    //? both member fields are required before the route can be called
    if (!cardNumber.trim() || !course.trim()) {
      setMemberFieldError(true);
      return;
    }

    setIsApproving(true);

    try {
      const body = new FormData();
      // application.id → the ID of the application this modal was opened for
      body.append("applicationId", String(application.id));
      body.append("cardNumber", cardNumber.trim());
      body.append("course", course.trim());

      const res = await apiFetch("/api/v1/approve-user", {
        method: "POST",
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

  const handleReject = async () => {
    if (isRejecting) return;

    //? only call the route when the user has recorded a reason
    if (!rejectionReason.trim()) {
      setReasonError(true);
      return;
    }

    setIsRejecting(true);
    try {
      const body = new FormData();
      body.append("applicationId", String(application.id));
      body.append("rejectionReason", rejectionReason.trim());

      const res = await apiFetch("/api/v1/reject-user", {
        method: "POST",
        body,
      });

      if (res.ok) {
        showToast({
          title: "Application Rejected",
          type: "success",
          duration: 3000,
          children: <p>{user.name}'s application was rejected.</p>,
        });
        onRejected();
        return;
      }

      const errorData = await res.json();
      showToast({
        title: "Could not reject",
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
      setIsRejecting(false);
    }
  };

  //? pressing Enter inside the reason input triggers the same reject flow
  const handleReasonKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleReject();
    }
  };

  const buttonClasses =
    "flex-1 py-3.5 rounded-lg text-base font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-modal-title"
    >
      <div
        className="relative w-full max-w-md bg-surface rounded-xl border border-border shadow-outer p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* User info */}
        <div className="text-center mb-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-accent-soft flex items-center justify-center text-lg font-bold text-accent">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h3
            id="verify-modal-title"
            className="mt-3 font-semibold text-ink text-lg"
          >
            {user.name}
          </h3>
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

        {step === "main" && (
          <>
            {/* Approve / Reject buttons — each opens its detail step */}
            <div className="flex gap-3">
              <button
                onClick={() => setStep("approve")}
                disabled={isApproving || isRejecting}
                className={`${buttonClasses} bg-info text-white hover:bg-info/90`}
              >
                Approve
              </button>
              <button
                onClick={() => setStep("reject")}
                disabled={isApproving || isRejecting}
                className={`${buttonClasses} bg-danger text-white hover:bg-danger/90`}
              >
                Reject
              </button>
            </div>
          </>
        )}

        {step === "approve" && (
          <>
            {/* Member record details — required before approving */}
            <div className="mb-4">
              <label
                htmlFor="member-card-number"
                className="block text-sm font-medium text-ink mb-2"
              >
                Card number
              </label>
              <input
                id="member-card-number"
                type="text"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(e.target.value);
                  if (e.target.value.trim() && course.trim())
                    setMemberFieldError(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleApprove();
                }}
                placeholder="Member card number"
                className="w-full py-2.5 px-3 border border-border rounded-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-info focus:ring-1 focus:ring-info"
              />
            </div>
            <div className="mb-4">
              <label
                htmlFor="member-course"
                className="block text-sm font-medium text-ink mb-2"
              >
                Course
              </label>
              <input
                id="member-course"
                type="text"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  if (e.target.value.trim() && cardNumber.trim())
                    setMemberFieldError(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleApprove();
                }}
                placeholder="Course"
                className="w-full py-2.5 px-3 border border-border rounded-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-info focus:ring-1 focus:ring-info"
              />
            </div>
            {memberFieldError && (
              <p className="text-xs text-danger mb-3">
                Card number and course are both required.
              </p>
            )}

            {/* Back / Confirm approve */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setStep("main");
                  setMemberFieldError(false);
                }}
                disabled={isApproving}
                className={`${buttonClasses} border border-border text-ink hover:bg-canvas`}
              >
                Back
              </button>
              <button
                onClick={handleApprove}
                disabled={isApproving}
                className={`${buttonClasses} bg-info text-white hover:bg-info/90`}
              >
                {isApproving ? "Approving…" : "Confirm approve"}
              </button>
            </div>
          </>
        )}

        {step === "reject" && (
          <>
            {/* Rejection reason — required to reject */}
            <div className="mb-4">
              <label
                htmlFor="rejection-reason"
                className="block text-sm font-medium text-ink mb-2"
              >
                Rejection reason
              </label>
              <input
                id="rejection-reason"
                type="text"
                value={rejectionReason}
                onChange={(e) => {
                  setRejectionReason(e.target.value);
                  if (e.target.value.trim()) setReasonError(false);
                }}
                onKeyDown={handleReasonKeyDown}
                placeholder="Why should this application be rejected?"
                className="w-full py-2.5 px-3 border border-border rounded-lg text-sm bg-surface placeholder:text-muted outline-none focus:border-danger focus:ring-1 focus:ring-danger"
              />
              {reasonError && (
                <p className="text-xs text-danger mt-1.5">
                  A rejection reason is required.
                </p>
              )}
            </div>

            {/* Back / Confirm reject */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setStep("main");
                  setReasonError(false);
                }}
                disabled={isRejecting}
                className={`${buttonClasses} border border-border text-ink hover:bg-canvas`}
              >
                Back
              </button>
              <button
                onClick={handleReject}
                disabled={isRejecting}
                className={`${buttonClasses} bg-danger text-white hover:bg-danger/90`}
              >
                {isRejecting ? "Rejecting…" : "Confirm reject"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
