"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { redirect, useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter();
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch("/api/v1/create-user", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setSuccessMessage("Account created successfully!");
        setErrorMessage("");
        setTimeout(() => {
          redirect("/sign-in");
        }, 1000);
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.error || "Error creating account");
        setSuccessMessage("");
      }
    } catch {
      setErrorMessage("Error creating account. Please try again.");
      setSuccessMessage("");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-canvas">
      <div className="bg-surface rounded-xl border border-border shadow-outer w-full max-w-md p-6 relative">
        <button
          className="absolute top-4 right-4 w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted hover:text-ink transition-colors"
          onClick={() => router.push("/")}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <h2 className="text-xl font-bold text-ink mb-6 text-center">
          Create account
        </h2>

        {successMessage && (
          <p className="mb-4 text-sm text-green-600 text-center font-medium">
            {successMessage}
          </p>
        )}

        {errorMessage && (
          <p className="mb-4 text-sm text-red-600 text-center font-medium">
            {errorMessage}
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Name *
            </label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent outline-none bg-surface"
              required
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-ink mb-2">
                Phone *
              </label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent outline-none bg-surface"
                required
              />
            </div>
            <div className="flex-1 relative">
              <label className="block text-sm font-medium text-ink mb-2">
                Password *
              </label>
              <div className="relative flex items-center">
                <input
                  required
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent outline-none bg-surface pr-10"
                />
                <Eye className="absolute right-3 top-9.5 w-4 h-4 text-muted cursor-pointer" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent outline-none bg-surface"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-2">
              Address *
            </label>
            <input
              required
              type="text"
              name="address"
              placeholder="Enter address"
              className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent outline-none bg-surface"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 mt-2 bg-accent text-white rounded-xl font-medium hover:bg-opacity-90 transition-colors text-base"
          >
            Sign up
          </button>
        </form>

        <p className="mt-6 text-sm text-muted text-center">
          Already have an account?{" "}
          <span
            className="text-accent cursor-pointer hover:underline font-medium"
            onClick={() => router.push("/sign-in")}
          >
            Sign in
          </span>
        </p>
      </div>
    </div>
  );
}
