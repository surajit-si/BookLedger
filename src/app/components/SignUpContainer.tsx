"use client";

import { Eye } from "lucide-react";

interface SignUpContainerProps {
  onClose?: () => void;
  onSignInClick?: () => void;
}

export default function SignUpContainer({ onClose, onSignInClick }: SignUpContainerProps) {
  return (
    <div className="bg-surface rounded-xl border border-border shadow-xl p-6 w-full max-w-md mx-auto relative">
      {onClose && (
        <button
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-muted hover:text-ink transition-colors"  
          onClick={onClose}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      <h2 className="text-xl font-bold text-ink mb-6 text-center">Create account</h2>
      <form className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-2">Name *</label>
          <input
            type="text"
            placeholder="Enter your full name"
            className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent focus:ring-1 focus:ring-accent outline-none"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-ink mb-2">Phone *</label>
            <input
              type="tel"
              placeholder="Enter phone number"
              className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent focus:ring-1 focus:ring-accent outline-none"
            />
          </div>
          <div className="flex-1 relative">
            <label className="block text-sm font-medium text-ink mb-2">Password *</label>
            <input
              type="password"
              placeholder="Create a password"
              className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent focus:ring-1 focus:ring-accent outline-none pr-10"
            />
            <Eye className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted cursor-pointer" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-2">Email *</label>
          <input
            type="email"
            placeholder="Enter email address"
            className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent focus:ring-1 focus:ring-accent outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-2">Address *</label>
          <input
            type="text"
            placeholder="Enter address"
            className="w-full py-3 px-4 border border-border rounded-xl focus:border-accent focus:ring-1 focus:ring-accent outline-none"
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
          onClick={onSignInClick}
        >
          Sign in
        </span>
      </p>
    </div>
  );
}