"use client";

import { useState, useEffect, useRef } from "react";
import { User } from "lucide-react";
import { handleClickOutside } from "../../utils/clickOutside";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { userType } from "@/store/slice/userSlice";
import { useToast } from "../hooks/useToast";
import { apiFetch } from "@/app/hooks/apiFetch";

export function HeaderDropdown() {
  const user = useSelector((s: RootState) => s.userReducer) as userType | null;

  const { show: showToast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleLogout = async () => {
    setIsOpen(false);
    const res = await apiFetch("/api/v1/logout-user", { method: "POST" });
    if (!res.ok) {
      showToast({
        title: "Logout failed",
        type: "danger",
        children: <p>Something went wrong. Please try again.</p>,
        duration: 3000,
      });
      return;
    }

    showToast({
      title: "Logout Successful",
      type: "success",
      children: <p>Reloading in 1 sec.</p>,
      duration: 1200,
    });

    setTimeout(() => {
      window.location.reload();
    }, 1500);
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
        {user == null || user == undefined || user.name == null ? (
          <User className="w-6 h-6 text-accent" />
        ) : (
          <span className="w-6 h-6 text-accent font-bold flex justify-center items-center">
            {user.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 mt-4 w-60 bg-surface border border-border rounded-xl shadow-xl overflow-hidden p-6 text-center z-50"
        >
          <div className="w-16 h-16 rounded-full bg-accent-soft flex items-center justify-center mb-3 mx-auto">
            {user == null || user == undefined || user.name == null ? (
              <User className="w-10 h-10 text-accent" />
            ) : (
              <span className="w-10 h-10 text-accent font-bold flex justify-center items-center border-accent border-2 rounded-full">
                {user.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {user ? (
            <p className="font-medium text-ink mb-3">{user.name}</p>
          ) : (
            <p className="font-medium text-ink mb-3">Guest</p>
          )}

          {user == null || user == undefined ? (
            <div className="guestDropdownButtonContainer">
              <button
                className="w-full py-3 border-2 border-accent text-accent bg-transparent rounded-lg font-medium hover:bg-accent hover:text-white transition-colors text-sm mb-1.5 cursor-pointer"
                onClick={() => {
                  router.push("/sign-in");
                  setIsOpen(false);
                }}
              >
                Sign In
              </button>
              <button
                className="w-full py-3 mt-3 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors text-sm shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                onClick={() => {
                  router.push("/sign-up");
                  setIsOpen(false);
                }}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div className="userDropdownButtonContainer">
              <button
                className="w-full py-3 border-2 bg-danger rounded-lg font-medium text-white transition-colors text-sm mb-1.5 cursor-pointer"
                onClick={() => {
                  handleLogout();
                }}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
