"use client";

import { useState, useEffect, useRef } from "react";
import { User } from "lucide-react";
import { handleClickOutside } from "./clickOutside";
import { useRouter } from "next/navigation";

export function HeaderDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    document.addEventListener("mousedown", (event) => {
      handleClickOutside(dropdownRef.current, setIsOpen, event);
    });
    return () => document.removeEventListener("mousedown", () => {});
  }, [isOpen, dropdownRef]);

  return (
    <div
      ref={dropdownRef}
      className="relative cursor-pointer select-none"
      onClick={() => setIsOpen(!isOpen)}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          handleToggle();
        }}
        className="w-8 h-8 rounded-full bg-surface p-1 flex items-center justify-center border-2 border-accent"
      >
        <User className="w-6 h-6 text-accent" />
      </div>
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 mt-4 w-60 bg-surface border border-border rounded-xl shadow-xl overflow-hidden p-6 text-center z-50"
        >
          <div className="w-16 h-16 rounded-full bg-accent-soft flex items-center justify-center mb-3 mx-auto">
            <User className="w-10 h-10 text-accent" />
          </div>
          <p className="font-medium text-ink mb-3">Guest</p>
          <button
            className="w-full py-3 border-2 border-accent text-accent bg-transparent rounded-lg font-medium hover:bg-accent hover:text-white transition-colors text-sm mb-1.5 cursor-pointer"
            onClick={() => {
              router.push("/sign-in");
            }}
          >
            Sign In
          </button>
          <button
            className="w-full py-3 mt-3 bg-accent text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors text-sm shadow-sm"
            onClick={() => {
              router.push("/sign-up");
            }}
          >
            Sign Up
          </button>
        </div>
      )}
    </div>
  );
}
