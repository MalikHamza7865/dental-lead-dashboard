import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import {
  AREA_OPTIONS,
  SOURCE_OPTIONS,
  STATUS_OPTIONS,
} from "../utils/constants";

const initialForm = {
  clinic_name: "",
  doctor_name: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  area: "Other",
  source: "Manual",
  status: "new",
  notes: "",
  website_url: "",
  follow_up_date: "",
};

export default function LeadFormModal({
  lead,
  open,
  onClose,
  onSubmit,
  saving,
}) {
  const [form, setForm] = useState(initialForm);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setForm(
        lead
          ? {
              ...initialForm,
              ...lead,
              follow_up_date: lead.follow_up_date || "",
            }
          : initialForm,
      );
      setTimeout(() => firstInputRef.current?.focus(), 0);
    }
  }, [lead, open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        className="panel w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-form-title"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 id="lead-form-title" className="font-display text-3xl text-white">
              {lead ? "Edit Lead" : "Add Lead"}
            </h2>
            <p className="text-sm text-slate-400">
              Keep the pipeline clean with complete clinic details.
            </p>
          </div>
          <button
            type="button"
            className="rounded-2xl border border-white/10 p-2 text-slate-200"
            onClick={onClose}
            aria-label="Close lead form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label>
            <span className="label">Clinic Name</span>
            <input
              ref={firstInputRef}
              className="input"
              name="clinic_name"
              value={form.clinic_name}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            <span className="label">Doctor Name</span>
            <input
              className="input"
              name="doctor_name"
              value={form.doctor_name}
              onChange={handleChange}
            />
          </label>
          <label>
            <span className="label">Phone</span>
            <input className="input" name="phone" value={form.phone} onChange={handleChange} />
          </label>
          <label>
            <span className="label">WhatsApp</span>
            <input className="input" name="whatsapp" value={form.whatsapp} onChange={handleChange} />
          </label>
          <label>
            <span className="label">Email</span>
            <input className="input" type="email" name="email" value={form.email} onChange={handleChange} />
          </label>
          <label>
            <span className="label">Website URL</span>
            <input className="input" name="website_url" value={form.website_url} onChange={handleChange} />
          </label>
          <label className="md:col-span-2">
            <span className="label">Address</span>
            <input className="input" name="address" value={form.address} onChange={handleChange} />
          </label>
          <label>
            <span className="label">Area</span>
            <select className="input" name="area" value={form.area} onChange={handleChange}>
              {AREA_OPTIONS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Source</span>
            <select className="input" name="source" value={form.source} onChange={handleChange}>
              {SOURCE_OPTIONS.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Status</span>
            <select className="input" name="status" value={form.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Follow-up Date</span>
            <input
              className="input"
              type="date"
              name="follow_up_date"
              value={form.follow_up_date}
              onChange={handleChange}
            />
          </label>
          <label className="md:col-span-2">
            <span className="label">Notes</span>
            <textarea
              className="input min-h-32"
              name="notes"
              value={form.notes}
              onChange={handleChange}
            />
          </label>
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="button-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button-primary" disabled={saving}>
              {saving ? "Saving..." : lead ? "Save Changes" : "Create Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

