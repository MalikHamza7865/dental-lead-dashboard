import { Copy, ExternalLink, Save } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import api from "../lib/api";
import { AREA_OPTIONS, MESSAGE_TONES, SERVICE_TYPES } from "../utils/constants";

const initialForm = {
  clinicName: "",
  doctorName: "",
  phone: "",
  area: "DHA",
  serviceType: "Website Design",
  tone: "Formal Urdu/English",
  templateContent: "",
};

export default function MessageGenerator({
  defaults,
  savedTemplates,
  onTemplatesRefresh,
  history,
}) {
  const [form, setForm] = useState(initialForm);
  const [generatedMessage, setGeneratedMessage] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [templateDraft, setTemplateDraft] = useState({
    id: null,
    name: "",
    tone: "Formal Urdu/English",
    content: "",
  });

  const templateOptions = useMemo(
    () =>
      savedTemplates.map((template) => ({
        id: template.id,
        name: template.name,
        tone: template.tone,
        content: template.content,
      })),
    [savedTemplates],
  );

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleGenerate(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      const { data } = await api.post("/messages/generate", form);
      setGeneratedMessage(data.message);
      setWhatsappUrl(data.whatsappUrl || "");
      toast.success("Message generated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to generate message.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(generatedMessage);
    toast.success("Message copied.");
  }

  async function handleTemplateSave() {
    if (!templateDraft.name || !templateDraft.content) {
      toast.error("Template name and content are required.");
      return;
    }

    try {
      if (templateDraft.id) {
        await api.put(`/messages/templates/${templateDraft.id}`, templateDraft);
      } else {
        await api.post("/messages/templates", templateDraft);
      }
      toast.success("Template saved.");
      setTemplateDraft({ id: null, name: "", tone: form.tone, content: generatedMessage || form.templateContent || defaults[form.tone] || "" });
      await onTemplatesRefresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save template.");
    }
  }

  async function handleTemplateDelete(id) {
    if (!window.confirm("Delete this template?")) {
      return;
    }
    try {
      await api.delete(`/messages/templates/${id}`);
      toast.success("Template deleted.");
      await onTemplatesRefresh();
    } catch (error) {
      toast.error("Unable to delete template.");
    }
  }

  function handleTemplateSelect(event) {
    const selectedId = Number(event.target.value);
    const template = templateOptions.find((item) => item.id === selectedId);
    if (!template) {
      setForm((current) => ({ ...current, templateContent: "" }));
      setTemplateDraft({ id: null, name: "", tone: form.tone, content: "" });
      return;
    }

    setForm((current) => ({
      ...current,
      tone: template.tone,
      templateContent: template.content,
    }));
    setTemplateDraft(template);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="panel p-6">
        <div className="mb-6">
          <h2 className="font-display text-3xl text-white">WhatsApp composer</h2>
          <p className="mt-2 text-sm text-slate-400">
            Generate human-sounding outreach copy with saved templates and one-click actions.
          </p>
        </div>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleGenerate}>
          <label>
            <span className="label">Clinic Name</span>
            <input className="input" name="clinicName" value={form.clinicName} onChange={handleChange} required />
          </label>
          <label>
            <span className="label">Doctor Name</span>
            <input className="input" name="doctorName" value={form.doctorName} onChange={handleChange} required />
          </label>
          <label>
            <span className="label">Phone</span>
            <input className="input" name="phone" value={form.phone} onChange={handleChange} />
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
            <span className="label">Service Type</span>
            <select className="input" name="serviceType" value={form.serviceType} onChange={handleChange}>
              {SERVICE_TYPES.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Message Tone</span>
            <select className="input" name="tone" value={form.tone} onChange={handleChange}>
              {MESSAGE_TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {tone}
                </option>
              ))}
            </select>
          </label>
          <label className="md:col-span-2">
            <span className="label">Saved Template</span>
            <select className="input" defaultValue="" onChange={handleTemplateSelect}>
              <option value="">Use default tone template</option>
              {templateOptions.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
          <label className="md:col-span-2">
            <span className="label">Template Override</span>
            <textarea
              className="input min-h-40"
              name="templateContent"
              value={form.templateContent || defaults[form.tone] || ""}
              onChange={handleChange}
            />
          </label>
          <div className="md:col-span-2 flex flex-wrap gap-3">
            <button type="submit" className="button-primary" disabled={submitting}>
              {submitting ? "Generating..." : "Generate Message"}
            </button>
            {generatedMessage ? (
              <>
                <button type="button" className="button-secondary" onClick={handleCopy}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy
                </button>
                {whatsappUrl ? (
                  <a className="button-secondary" href={whatsappUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open WhatsApp
                  </a>
                ) : null}
              </>
            ) : null}
          </div>
        </form>

        <div className="mt-6 rounded-3xl border border-white/10 bg-ink-900/60 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Generated Output</h3>
            <button
              type="button"
              className="button-secondary"
              onClick={() =>
                setTemplateDraft((current) => ({
                  ...current,
                  tone: form.tone,
                  content: generatedMessage || form.templateContent || defaults[form.tone] || "",
                }))
              }
            >
              <Save className="mr-2 h-4 w-4" />
              Use in template editor
            </button>
          </div>
          <textarea
            className="input mt-4 min-h-52"
            value={generatedMessage}
            onChange={(event) => setGeneratedMessage(event.target.value)}
            placeholder="Your outreach draft will appear here."
          />
        </div>
      </section>

      <section className="space-y-6">
        <div className="panel p-6">
          <h3 className="font-display text-2xl text-white">Template library</h3>
          <div className="mt-4 space-y-4">
            <label>
              <span className="label">Template Name</span>
              <input
                className="input"
                value={templateDraft.name}
                onChange={(event) =>
                  setTemplateDraft((current) => ({ ...current, name: event.target.value }))
                }
              />
            </label>
            <label>
              <span className="label">Tone</span>
              <select
                className="input"
                value={templateDraft.tone}
                onChange={(event) =>
                  setTemplateDraft((current) => ({ ...current, tone: event.target.value }))
                }
              >
                {MESSAGE_TONES.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label">Content</span>
              <textarea
                className="input min-h-40"
                value={templateDraft.content}
                onChange={(event) =>
                  setTemplateDraft((current) => ({ ...current, content: event.target.value }))
                }
              />
            </label>
            <button type="button" className="button-primary w-full" onClick={handleTemplateSave}>
              Save Template
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {savedTemplates.map((template) => (
              <article key={template.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-white">{template.name}</h4>
                    <p className="mt-1 text-sm text-slate-400">{template.tone}</p>
                  </div>
                  <button
                    type="button"
                    className="text-sm text-rose-200 hover:text-rose-100"
                    onClick={() => handleTemplateDelete(template.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <h3 className="font-display text-2xl text-white">Latest history</h3>
          <div className="mt-4 space-y-3">
            {history.map((entry) => (
              <article key={entry.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{entry.clinic_name}</p>
                    <p className="text-sm text-slate-400">
                      {entry.doctor_name} · {entry.tone}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button-secondary px-3 py-2"
                    onClick={() => navigator.clipboard.writeText(entry.message)}
                  >
                    Copy
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

