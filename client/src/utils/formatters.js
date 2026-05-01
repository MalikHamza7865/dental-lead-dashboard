export function formatDate(value) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function daysSince(value) {
  if (!value) {
    return 0;
  }

  const createdAt = new Date(value);
  const today = new Date();
  const difference = today.getTime() - createdAt.getTime();
  return Math.max(Math.floor(difference / (1000 * 60 * 60 * 24)), 0);
}

export function buildQueryString(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });
  return query.toString();
}

