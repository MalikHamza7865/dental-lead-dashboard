const test = require("node:test");
const assert = require("node:assert/strict");

const {
  buildLeadDedupeKey,
  inferAreaFromAddress,
  prepareLeadPayload,
} = require("../utils/leadUtils");

test("inferAreaFromAddress maps known Lahore areas", () => {
  assert.equal(inferAreaFromAddress("Clinic 17, DHA Phase 5, Lahore"), "DHA");
  assert.equal(inferAreaFromAddress("MM Alam Road, Gulberg"), "Gulberg");
  assert.equal(inferAreaFromAddress("Unknown"), "Other");
});

test("buildLeadDedupeKey normalizes clinic, address, and source", () => {
  const key = buildLeadDedupeKey({
    clinic_name: " Smile Hub ",
    address: " DHA Phase 6 ",
    source: "Google Maps",
  });

  assert.equal(key, "smile hub|dha phase 6|google maps");
});

test("prepareLeadPayload transforms imported leads into DB payloads", () => {
  const payload = prepareLeadPayload(
    {
      name: "Smile Hub",
      address: "DHA Lahore",
      phone: "03001234567",
      website_url: "https://smilehub.example",
      category: "Dental clinic",
      rating: "4.8",
    },
    { defaultSource: "Google Maps" },
  );

  assert.equal(payload.clinic_name, "Smile Hub");
  assert.equal(payload.source, "Google Maps");
  assert.equal(payload.area, "DHA");
  assert.equal(payload.status, "new");
  assert.equal(payload.phone, "03001234567");
  assert.equal(payload.website_url, "https://smilehub.example");
  assert.match(payload.notes, /Category: Dental clinic/);
});
