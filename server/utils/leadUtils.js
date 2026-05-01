const {
  AREA_VALUES,
  SOURCE_VALUES,
  STATUS_VALUES,
} = require("./constants");

function normalizeString(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function sanitizeOptional(value) {
  const cleaned = String(value ?? "").trim();
  return cleaned || null;
}

function inferAreaFromAddress(address) {
  const normalized = normalizeString(address);

  if (!normalized) {
    return "Other";
  }

  if (normalized.includes("dha")) {
    return "DHA";
  }
  if (normalized.includes("gulberg")) {
    return "Gulberg";
  }
  if (normalized.includes("model town")) {
    return "Model Town";
  }
  if (normalized.includes("bahria")) {
    return "Bahria Town";
  }
  if (normalized.includes("johar town")) {
    return "Johar Town";
  }

  return "Other";
}

function buildLeadDedupeKey({ clinic_name, address, source }) {
  return [
    normalizeString(clinic_name),
    normalizeString(address),
    normalizeString(source),
  ].join("|");
}

function prepareLeadPayload(rawLead = {}, options = {}) {
  const clinicName = sanitizeOptional(rawLead.clinic_name || rawLead.name);

  if (!clinicName) {
    return null;
  }

  const address = sanitizeOptional(rawLead.address);
  const source = SOURCE_VALUES.includes(rawLead.source)
    ? rawLead.source
    : options.defaultSource || "Manual";
  const area = AREA_VALUES.includes(rawLead.area)
    ? rawLead.area
    : inferAreaFromAddress(address);
  const status = STATUS_VALUES.includes(rawLead.status)
    ? rawLead.status
    : "new";
  const derivedNotes = [
    sanitizeOptional(rawLead.notes),
    sanitizeOptional(rawLead.category)
      ? `Category: ${sanitizeOptional(rawLead.category)}`
      : null,
    sanitizeOptional(rawLead.rating)
      ? `Rating: ${sanitizeOptional(rawLead.rating)}`
      : null,
    sanitizeOptional(rawLead.reviews)
      ? `Reviews: ${sanitizeOptional(rawLead.reviews)}`
      : null,
    sanitizeOptional(rawLead.plus_code)
      ? `Plus code: ${sanitizeOptional(rawLead.plus_code)}`
      : null,
    sanitizeOptional(rawLead.source_page)
      ? `Source page: ${sanitizeOptional(rawLead.source_page)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    clinic_name: clinicName,
    doctor_name: sanitizeOptional(rawLead.doctor_name),
    phone: sanitizeOptional(rawLead.phone),
    whatsapp: sanitizeOptional(rawLead.whatsapp || rawLead.phone),
    email: sanitizeOptional(rawLead.email),
    address,
    area,
    source,
    status,
    notes: sanitizeOptional(derivedNotes),
    website_url: sanitizeOptional(rawLead.website_url || rawLead.website),
    follow_up_date: sanitizeOptional(rawLead.follow_up_date),
    dedupe_key: buildLeadDedupeKey({
      clinic_name: clinicName,
      address,
      source,
    }),
  };
}

module.exports = {
  buildLeadDedupeKey,
  inferAreaFromAddress,
  normalizeString,
  prepareLeadPayload,
  sanitizeOptional,
};
