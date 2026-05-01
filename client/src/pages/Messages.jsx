import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import MessageGenerator from "../components/MessageGenerator";
import LoadingSkeleton from "../components/LoadingSkeleton";
import api from "../lib/api";

export default function Messages() {
  const [templates, setTemplates] = useState({ defaults: {}, saved: [] });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [{ data: templateData }, { data: historyData }] = await Promise.all([
        api.get("/messages/templates"),
        api.get("/messages/history?limit=20"),
      ]);
      setTemplates(templateData);
      setHistory(historyData);
    } catch (_error) {
      toast.error("Unable to load messaging workspace.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-32" />
        <LoadingSkeleton className="h-[32rem]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="panel p-6">
        <h1 className="font-display text-4xl text-white">Messages</h1>
        <p className="mt-2 text-slate-400">
          Generate personalized WhatsApp pitches, save your best prompts, and reuse winning messaging angles.
        </p>
      </header>

      <MessageGenerator
        defaults={templates.defaults}
        savedTemplates={templates.saved}
        onTemplatesRefresh={loadData}
        history={history}
      />
    </div>
  );
}

