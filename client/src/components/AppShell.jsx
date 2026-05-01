import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import api from "../lib/api";
import Sidebar from "./Sidebar";

export default function AppShell() {
  const [followUpCount, setFollowUpCount] = useState(0);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    async function loadSummary() {
      try {
        const { data } = await api.get("/stats");
        setFollowUpCount((data.totals?.dueToday || 0) + (data.totals?.overdue || 0));
      } catch (_error) {
        setFollowUpCount(0);
      }
    }

    loadSummary();
  }, []);

  return (
    <div className="min-h-screen bg-aurora">
      <Sidebar
        followUpCount={followUpCount}
        isOpen={navOpen}
        onClose={() => setNavOpen(false)}
        onOpen={() => setNavOpen(true)}
      />
      <main className="min-h-screen px-4 pb-10 pt-20 lg:ml-80 lg:px-8 lg:pt-8">
        <Outlet />
      </main>
    </div>
  );
}

