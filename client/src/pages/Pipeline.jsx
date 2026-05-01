import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import KanbanBoard from "../components/KanbanBoard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import api from "../lib/api";
import { PIPELINE_COLUMNS } from "../utils/constants";

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadLeads() {
    try {
      const { data } = await api.get("/leads?limit=100");
      setLeads(data.items);
    } catch (_error) {
      toast.error("Unable to load pipeline.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  const columns = useMemo(() => {
    return PIPELINE_COLUMNS.reduce((accumulator, column) => {
      accumulator[column.id] = leads.filter((lead) => lead.status === column.id);
      return accumulator;
    }, {});
  }, [leads]);

  async function handleDragEnd(result) {
    if (!result.destination || result.destination.droppableId === result.source.droppableId) {
      return;
    }

    const leadId = Number(result.draggableId);
    const nextStatus = result.destination.droppableId;
    const previousState = leads;

    setLeads((current) =>
      current.map((lead) =>
        lead.id === leadId ? { ...lead, status: nextStatus } : lead,
      ),
    );

    try {
      await api.patch(`/leads/${leadId}/status`, { status: nextStatus });
      toast.success("Pipeline updated.");
    } catch (_error) {
      setLeads(previousState);
      toast.error("Unable to update pipeline status.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="panel p-6">
        <h1 className="font-display text-4xl text-white">Pipeline</h1>
        <p className="mt-2 text-slate-400">
          Drag clinics between stages to reflect the real state of your sales conversations.
        </p>
      </header>

      {loading ? <LoadingSkeleton className="h-[28rem]" /> : <KanbanBoard columns={columns} onDragEnd={handleDragEnd} />}
    </div>
  );
}

