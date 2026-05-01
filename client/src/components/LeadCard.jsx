import { MessageCircle, Phone } from "lucide-react";

import { daysSince } from "../utils/formatters";
import StatusBadge from "./StatusBadge";

export default function LeadCard({ lead }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-ink-900/80 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white">{lead.clinic_name}</h3>
          <p className="mt-1 text-sm text-slate-400">{lead.doctor_name || "Doctor not added"}</p>
        </div>
        <StatusBadge status={lead.status} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-300">
        <span className="rounded-full bg-white/5 px-3 py-1">{lead.area}</span>
        <span className="rounded-full bg-white/5 px-3 py-1">{daysSince(lead.createdAt)} days old</span>
      </div>
      <div className="mt-4 space-y-2 text-sm text-slate-300">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-slate-400" />
          <span>{lead.phone || "Phone missing"}</span>
        </div>
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-slate-400" />
          <span>{lead.whatsapp || "WhatsApp missing"}</span>
        </div>
      </div>
    </article>
  );
}

