import { Download, PencilLine, Plus, Trash2 } from "lucide-react";
import { useDeferredValue, useEffect, useState } from "react";
import toast from "react-hot-toast";

import LeadFormModal from "../components/LeadFormModal";
import LoadingSkeleton from "../components/LoadingSkeleton";
import StatusBadge from "../components/StatusBadge";
import api from "../lib/api";
import {
  AREA_OPTIONS,
  SOURCE_OPTIONS,
  STATUS_OPTIONS,
} from "../utils/constants";
import { buildQueryString, formatDate } from "../utils/formatters";

const filterDefaults = {
  search: "",
  area: "",
  status: "",
  source: "",
  page: 1,
};

export default function Leads() {
  const [filters, setFilters] = useState(filterDefaults);
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeLead, setActiveLead] = useState(null);
  const [saving, setSaving] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const deferredSearch = useDeferredValue(filters.search);

  useEffect(() => {
    loadLeads();
  }, [deferredSearch, filters.area, filters.status, filters.source, filters.page]);

  async function loadLeads() {
    try {
      setLoading(true);
      const query = {
        ...filters,
        search: deferredSearch,
        limit: 10,
      };
      const { data: response } = await api.get(`/leads?${buildQueryString(query)}`);
      setData(response);
    } catch (_error) {
      toast.error("Unable to load leads.");
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((current) => ({
      ...current,
      [name]: value,
      page: name === "page" ? value : 1,
    }));
  }

  function openCreate() {
    setActiveLead(null);
    setModalOpen(true);
  }

  function openEdit(lead) {
    setActiveLead(lead);
    setModalOpen(true);
  }

  async function handleSubmit(payload) {
    try {
      setSaving(true);
      if (activeLead) {
        await api.put(`/leads/${activeLead.id}`, payload);
        toast.success("Lead updated.");
      } else {
        await api.post("/leads", payload);
        toast.success("Lead created.");
      }
      setModalOpen(false);
      await loadLeads();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save lead.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this lead?")) {
      return;
    }

    try {
      await api.delete(`/leads/${id}`);
      toast.success("Lead deleted.");
      await loadLeads();
    } catch (_error) {
      toast.error("Unable to delete lead.");
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await api.patch(`/leads/${id}/status`, { status });
      await loadLeads();
    } catch (_error) {
      toast.error("Unable to update status.");
    }
  }

  async function handleExport() {
    try {
      const query = buildQueryString({
        search: deferredSearch,
        area: filters.area,
        status: filters.status,
        source: filters.source,
      });
      const response = await api.get(`/leads/export/csv?${query}`, {
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "dentleads-lahore.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (_error) {
      toast.error("Unable to export CSV.");
    }
  }

  async function handleDeleteAll() {
    const hasFilters = Boolean(filters.search || filters.area || filters.status || filters.source);
    const confirmationMessage = hasFilters
      ? "Delete all leads matching the current filters?"
      : "Delete ALL leads from the CRM?";

    if (!window.confirm(confirmationMessage)) {
      return;
    }

    try {
      setBulkDeleting(true);
      const query = buildQueryString({
        search: deferredSearch,
        area: filters.area,
        status: filters.status,
        source: filters.source,
      });
      const { data: response } = await api.delete(`/leads${query ? `?${query}` : ""}`);
      toast.success(`${response.deletedCount} lead(s) deleted.`);
      setFilters((current) => ({ ...current, page: 1 }));
      await loadLeads();
    } catch (_error) {
      toast.error("Unable to delete leads.");
    } finally {
      setBulkDeleting(false);
    }
  }

  const totalPages = data.pagination?.totalPages || 1;

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="font-display text-4xl text-white">Leads CRM</h1>
            <p className="mt-2 text-slate-400">
              Search, filter, edit, and export every clinic in your pipeline.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="button-secondary" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </button>
            <button
              type="button"
              className="button-secondary text-rose-200"
              onClick={handleDeleteAll}
              disabled={bulkDeleting}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {bulkDeleting ? "Deleting..." : filters.search || filters.area || filters.status || filters.source ? "Delete Filtered" : "Delete All"}
            </button>
            <button type="button" className="button-primary" onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Lead
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <input
            className="input xl:col-span-2"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search clinic, doctor, area, phone"
          />
          <select className="input" name="area" value={filters.area} onChange={handleFilterChange}>
            <option value="">All Areas</option>
            {AREA_OPTIONS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
          <select className="input" name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select className="input" name="source" value={filters.source} onChange={handleFilterChange}>
            <option value="">All Sources</option>
            {SOURCE_OPTIONS.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="panel overflow-hidden">
        {loading ? (
          <div className="space-y-4 p-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <LoadingSkeleton key={index} className="h-16" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/5 text-slate-300">
                <tr>
                  <th className="px-4 py-4">Clinic</th>
                  <th className="px-4 py-4">Area</th>
                  <th className="px-4 py-4">Contact</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Follow-up</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((lead) => (
                  <tr key={lead.id} className="border-b border-white/5 text-slate-200">
                    <td className="px-4 py-4">
                      <div className="font-medium text-white">{lead.clinic_name}</div>
                      <div className="mt-1 text-xs text-slate-400">{lead.doctor_name || "Doctor not added"}</div>
                      <div className="mt-1 text-xs text-slate-500">{lead.address || "Address missing"}</div>
                    </td>
                    <td className="px-4 py-4">{lead.area}</td>
                    <td className="px-4 py-4">
                      <div>{lead.phone || "No phone"}</div>
                      <div className="mt-1 text-xs text-slate-400">{lead.website_url || "No website"}</div>
                      <div className="mt-1 text-xs text-slate-400">{lead.source}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-3">
                        <StatusBadge status={lead.status} />
                        <select
                          className="input min-w-40"
                          value={lead.status}
                          onChange={(event) => handleStatusChange(lead.id, event.target.value)}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-4">{formatDate(lead.follow_up_date)}</td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="button-secondary px-3 py-2"
                          onClick={() => openEdit(lead)}
                        >
                          <PencilLine className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="button-secondary px-3 py-2 text-rose-200"
                          onClick={() => handleDelete(lead.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 text-sm text-slate-400">
          <span>
            Page {data.pagination?.page || 1} of {totalPages}
          </span>
          <div className="flex gap-3">
            <button
              type="button"
              className="button-secondary px-3 py-2"
              disabled={(data.pagination?.page || 1) <= 1}
              onClick={() =>
                setFilters((current) => ({ ...current, page: Math.max(current.page - 1, 1) }))
              }
            >
              Previous
            </button>
            <button
              type="button"
              className="button-secondary px-3 py-2"
              disabled={(data.pagination?.page || 1) >= totalPages}
              onClick={() =>
                setFilters((current) => ({ ...current, page: Math.min(current.page + 1, totalPages) }))
              }
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <LeadFormModal
        lead={activeLead}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        saving={saving}
      />
    </div>
  );
}
