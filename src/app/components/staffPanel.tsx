import ActionSection from "./ActionSection";
import VerifyUserSection from "./VerifyUsersSection";

export default function StaffPanel() {
  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/*? the pending queue is the task — it takes two of three columns */}
      <div className="lg:col-span-2">
        <VerifyUserSection />
      </div>
      {/*? demoted to a side rail; mostly placeholder links until the other sections ship */}
      <ActionSection />
    </div>
  );
}
