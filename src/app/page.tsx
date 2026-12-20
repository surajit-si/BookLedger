"use client";

import ActionSection from "./components/ActionSection";
import RefreshButton from "./components/RefreshButton";
import VerifyUserSection from "./components/VerifyUsersSection";

export default function Home() {
  return (
    <>
      <RefreshButton />
      <main className="flex-1 p-8 bg-canvas">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Actions Section */}
          <ActionSection />

          {/* Verify Users Section */}
          <VerifyUserSection />
        </div>
      </main>
    </>
  );
}
