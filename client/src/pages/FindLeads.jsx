import { Copy, ExternalLink, Import, Search } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import api from "../lib/api";
import { GOOGLE_MAPS_SCRIPT } from "../utils/constants";

export default function FindLeads() {
  const [keyword, setKeyword] = useState("Dentist DHA Lahore");
  const [rawJson, setRawJson] = useState("");
  const [importing, setImporting] = useState(false);

  const parsedItems = useMemo(() => {
    if (!rawJson.trim()) {
      return [];
    }

    try {
      const data = JSON.parse(rawJson);
      return Array.isArray(data) ? data : [];
    } catch (_error) {
      return [];
    }
  }, [rawJson]);

  function openMaps() {
    const url = `https://www.google.com/maps/search/${encodeURIComponent(keyword)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyScript() {
    await navigator.clipboard.writeText(GOOGLE_MAPS_SCRIPT);
    toast.success("Console script copied.");
  }

  async function handleImport() {
    try {
      setImporting(true);
      const payload = JSON.parse(rawJson);
      if (!Array.isArray(payload)) {
        throw new Error("Imported JSON must be an array.");
      }

      const { data } = await api.post("/leads/bulk", { items: payload });
      toast.success(`Imported ${data.imported} leads. Skipped ${data.skipped}.`);
      setRawJson("");
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Unable to import leads.";
      toast.error(message);
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="panel p-6">
        <h1 className="font-display text-4xl text-white">Find Leads</h1>
        <p className="mt-3 text-slate-400">
          Use Google Maps manually, copy structured results, and import them into your CRM without scraping automation.
        </p>

        <div className="mt-8 space-y-4">
          <label>
            <span className="label">Search Keyword</span>
            <input className="input" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="button-primary" onClick={openMaps}>
              <Search className="mr-2 h-4 w-4" />
              Open Google Maps
            </button>
            <button type="button" className="button-secondary" onClick={copyScript}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Console Script
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
          <h2 className="font-display text-2xl text-white">Extraction steps</h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-300">
            <li>1. Open Google Maps search results for your target keyword.</li>
            <li>2. Scroll enough to load the visible clinic list.</li>
            <li>3. Open browser developer tools and switch to the Console tab.</li>
            <li>4. Paste the script below and run it.</li>
            <li>5. Let it click through the currently visible cards and copy pretty JSON automatically.</li>
            <li>6. Paste the copied JSON into the import box below.</li>
          </ol>
          <p className="mt-4 text-sm text-amber-200">
            Tip: this upgraded script tries to collect phone, website, category, rating, and plus code from the detail pane.
            Scroll the list first so Google Maps loads the cards you want scraped.
          </p>
          <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-ink-950/80 p-4 text-xs text-slate-200">
            <code>{GOOGLE_MAPS_SCRIPT}</code>
          </pre>
        </div>
      </section>

      <section className="panel p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-white">Import JSON</h2>
            <p className="mt-2 text-sm text-slate-400">
              Paste the raw array here. The backend infers areas and deduplicates rows automatically.
            </p>
          </div>
          <span className="rounded-full bg-brand-500/15 px-3 py-1 text-sm text-brand-400">
            {parsedItems.length} parsed
          </span>
        </div>

        <label className="mt-6 block">
          <span className="label">Raw JSON Payload</span>
          <textarea
            className="input min-h-[24rem]"
            value={rawJson}
            onChange={(event) => setRawJson(event.target.value)}
            placeholder='[{"name":"Smile Hub","address":"DHA Lahore"}]'
          />
        </label>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="button-primary" onClick={handleImport} disabled={importing}>
            <Import className="mr-2 h-4 w-4" />
            {importing ? "Importing..." : "Import Leads"}
          </button>
          <a
            className="button-secondary"
            href={`https://www.google.com/maps/search/${encodeURIComponent(keyword)}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Open Search Again
          </a>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {parsedItems.slice(0, 6).map((item, index) => (
            <article key={`${item.name}-${index}`} className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="font-medium text-white">{item.name || "Unknown clinic"}</p>
              <p className="mt-2 text-sm text-slate-400">{item.address || "Address missing"}</p>
              <p className="mt-2 text-xs text-slate-500">{item.phone || "Phone not extracted"}</p>
              <p className="mt-1 text-xs text-slate-500">{item.website_url || "Website not extracted"}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
