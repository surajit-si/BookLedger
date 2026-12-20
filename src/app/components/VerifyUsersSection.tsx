"use client";

import { RotateCw, Search } from "lucide-react";
import VerifyUserItems from "./verifyUser/userVerifyItem";
import { useState, useEffect } from "react";
import LoadingSpinner from "./LoadingSpinner";

type VerificationRequest = {
  id: number;
  user_id: number;
  status: string;
  rejection_reason?: string;
  reviewed_by_id?: number;
  applied_at: string;
  reviewed_at?: string;
  createdAt: string;
  updatedAt: string;
  user: {
    name: string;
    email: string | null;
    id: number;
    createdAt: Date;
    address: string;
    phone: string;
  };
};

export default function VerifyUserSection() {
  const [applications, setApplications] = useState<VerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const cancelled = false;

    const load = async () => {
      try {
        const res = await fetch("/api/v1/get-role-pending-applications", {
          credentials: "include",
        });

        if (!res.ok) {
          const errorData = await res.json();
          if (!cancelled) {
            setError(errorData.message || "Failed to fetch applications");
          }
          return;
        }

        const data = await res.json();
        // data structure: { statusCode: 200, data: VerificationRequest[] } from ApiResponse
        if (!cancelled) {
          setApplications(data.data || []);
        }
      } catch {
        if (!cancelled) {
          setError("Something went wrong. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();
  }, [refreshKey]);

  const handleRefresh = () => {
    setIsLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  };

  return (
    <section className="bg-surface p-6 rounded-xl border border-border shadow-outer">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Verify users</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="search"
              placeholder="Search"
              className="w-56 pl-4 pr-10 py-2 border border-border rounded-full text-sm bg-surface placeholder:text-muted outline-none"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          </div>
          <button
            onClick={handleRefresh}
            className="w-10 h-10 border border-border rounded-full flex items-center justify-center text-muted hover:text-accent cursor-pointer hover:border-accent transition-colors"
            aria-label="Refresh"
            title="refresh"
          >
            {/* Refresh button */}
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="space-y-4">
        {isLoading ? (
          <LoadingSpinner className="mt-12" />
        ) : error ? (
          <p className="text-sm text-danger">{error}</p>
        ) : applications.length === 0 ? (
          <p className="text-sm text-muted">No pending applications</p>
        ) : (
          applications.map((app) => (
            <VerifyUserItems
              key={app.id}
              name={app.user.name}
              email={app.status || "Pending"}
            />
          ))
        )}
      </div>
    </section>
  );
}
