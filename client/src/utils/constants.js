export const AREA_OPTIONS = [
  "DHA",
  "Gulberg",
  "Model Town",
  "Bahria Town",
  "Johar Town",
  "Other",
];

export const SOURCE_OPTIONS = ["Google Maps", "PDC", "Referral", "Manual"];

export const STATUS_OPTIONS = [
  "new",
  "contacted",
  "replied",
  "negotiating",
  "converted",
  "rejected",
];

export const STATUS_STYLES = {
  new: "bg-slate-500/20 text-slate-200",
  contacted: "bg-sky-500/20 text-sky-200",
  replied: "bg-yellow-500/20 text-yellow-100",
  negotiating: "bg-orange-500/20 text-orange-100",
  converted: "bg-emerald-500/20 text-emerald-100",
  rejected: "bg-rose-500/20 text-rose-100",
};

export const MESSAGE_TONES = [
  "Formal Urdu/English",
  "Friendly",
  "Short & Direct",
  "Follow-up",
];

export const SERVICE_TYPES = [
  "Website Design",
  "SEO",
  "Website + SEO",
  "Online Booking System",
];

export const PIPELINE_COLUMNS = [
  { id: "new", title: "New" },
  { id: "contacted", title: "Contacted" },
  { id: "replied", title: "Replied" },
  { id: "negotiating", title: "Negotiating" },
  { id: "converted", title: "Converted" },
  { id: "rejected", title: "Rejected" },
];

export const GOOGLE_MAPS_SCRIPT = `async function scrapeGoogleMapsVisibleResults() {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const text = (root, selectors) => {
    for (const selector of selectors) {
      const node = root.querySelector(selector);
      const value = node?.textContent?.trim();
      if (value) return value;
    }
    return "";
  };
  const cleanLabel = (value = "") =>
    value
      .replace(/^(Address|Phone|Website|Plus code|Located in):\\s*/i, "")
      .replace(/^·\\s*/, "")
      .trim();
  const pickDetailValue = (selectors) => {
    for (const selector of selectors) {
      const node = document.querySelector(selector);
      if (!node) continue;
      const value = cleanLabel(node.getAttribute("aria-label") || node.textContent || "");
      if (value) return value;
    }
    return "";
  };

  const cards = [...document.querySelectorAll(".Nv2PK, [role='article']")];
  const extracted = [];

  for (const card of cards) {
    card.scrollIntoView({ behavior: "instant", block: "center" });
    card.click();
    await wait(1400);

    const name =
      text(document, ["h1.DUwDvf", "h1.fontHeadlineLarge"]) ||
      text(card, [".qBF1Pd", ".fontHeadlineSmall"]);

    if (!name) continue;

    const address =
      pickDetailValue([
        "button[data-item-id^='address']",
        "button[data-tooltip='Copy address']",
      ]) ||
      text(card, [".W4Efsd span:last-child", ".fontBodyMedium span:last-child"]);

    const phone = pickDetailValue([
      "button[data-item-id^='phone:tel:']",
      "button[data-tooltip='Copy phone number']",
      "button[aria-label*='Phone:']",
    ]);

    const websiteLink = document.querySelector("a[data-item-id='authority'], a[data-tooltip='Open website']");
    const website_url = websiteLink?.href || "";
    const category = text(document, ["button.DkEaL", ".skqShb .DkEaL", ".fontBodyMedium > span"]);
    const ratingLabel =
      document.querySelector("span[role='img'][aria-label*='star']")?.getAttribute("aria-label") || "";
    const ratingMatch = ratingLabel.match(/[\\d.]+/);
    const rating = ratingMatch ? ratingMatch[0] : "";
    const reviewsText =
      text(document, ["button[aria-label*='reviews']", "button[aria-label*='review']"]) || "";
    const reviewsMatch = reviewsText.match(/[\\d,]+/);
    const reviews = reviewsMatch ? reviewsMatch[0] : "";
    const plus_code = pickDetailValue([
      "button[data-item-id^='oloc']",
      "button[aria-label*='Plus code']",
    ]);

    extracted.push({
      name,
      address,
      phone,
      whatsapp: phone,
      website_url,
      category,
      rating,
      reviews,
      plus_code,
      source_page: location.href,
    });
  }

  const deduped = Array.from(
    new Map(
      extracted.map((item) => [
        [item.name, item.phone || "", item.address || ""].join("|").toLowerCase(),
        item,
      ]),
    ).values(),
  );

  copy(JSON.stringify(deduped, null, 2));
  console.log("Copied leads:", deduped.length);
  console.log(deduped);
}

scrapeGoogleMapsVisibleResults();`;
