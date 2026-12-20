"use client";

import { useToast } from "@/app/hooks/useToast";

export default function TextToast() {
  const { show } = useToast();

  const randomType = (): "success" | "danger" =>
    Math.random() > 0.5 ? "success" : "danger";

  const showToast = () => {
    const type = randomType();

    if (type === "success") {
      show({
        title: "Success",
        type: "success",
        duration: 3000,
        children: <p>Everything looks good!</p>,
      });
    } else {
      show({
        title: "Error",
        type: "danger",
        duration: 3000,
        children: <p>Something went wrong.</p>,
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-canvas">
      <button
        onClick={showToast}
        className="px-6 py-3 bg-accent text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
      >
        Show Random Toast
      </button>
    </div>
  );
}
