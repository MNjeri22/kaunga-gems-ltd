const repo = "MNjeri22/kaunga-gems-ltd";
const actions = "https://api.github.com/repos/" + repo + "/actions";
const workflow = actions + "/workflows/pages.yml";
const required = ["id", "material", "name", "availability"];
export const publicFields = {
  id: 40, name: 120, form: 120, origin: 120, quantity: 120, specification: 2500,
  category: 120, colour: 120, weight: 120, carat: 120, dimensions: 120,
  cut: 120, clarity: 120, treatment: 120, certification: 120,
};

export function publicationRecord({ id, material, facts }) {
  const record = { id, material, availability: facts.availability };
  for (const field of Object.keys(publicFields)) {
    if (field !== "id" && facts[field] !== undefined) record[field] = facts[field];
  }
  if (facts.images !== undefined) record.images = facts.images;
  return validatePublicRecord(record);
}

export function validatePublicRecord(record) {
  const fields = [...Object.keys(publicFields), "material", "availability", "images"];
  if (!record || typeof record !== "object" || Array.isArray(record)
    || !required.every((field) => Object.hasOwn(record, field))
    || !Object.keys(record).every((field) => fields.includes(field))) {
    throw new Error("Use only the approved public listing fields.");
  }
  if (!/^[A-Za-z0-9-]{1,40}$/.test(record.id) || !["gold", "gemstones"].includes(record.material)
    || !["Available", "Under enquiry", "Sold"].includes(record.availability)) {
    throw new Error("A listing requires a valid reference, material and availability.");
  }
  for (const [field, limit] of Object.entries(publicFields)) {
    const value = record[field];
    if (value === undefined && !required.includes(field)) continue;
    if (typeof value !== "string" || !value.trim() || value.length > limit || /\btest only\b/i.test(value)) {
      throw new Error("An approved listing field is missing, too long, or marked as a test.");
    }
  }
  const images = record.images;
  if (images !== undefined && (!Array.isArray(images) || images.length > 6 || images.some((path) =>
    typeof path !== "string" || path.length > 200 || !/^\/(?!\/)[A-Za-z0-9/_-]+\.(webp|png|jpe?g|avif)$/i.test(path)))) {
    throw new Error("Use up to six approved local image paths.");
  }
  return Object.fromEntries(fields.filter((field) => Object.hasOwn(record, field)).map((field) => [field, record[field]]));
}

function github(url, token, options) {
  return fetch(url, {
    ...options,
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Kaunga-Marketplace-Publisher",
    },
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
}

export async function dispatchPublication(token, publication, payload) {
  const response = await github(workflow + "/dispatches", token, {
    method: "POST",
    body: JSON.stringify({
      ref: "main",
      return_run_details: true,
      inputs: {
        marketplace_action: publication.target === "Published" ? "publish" : "unpublish",
        listing: payload,
        confirm: true,
        publication_request: publication.request,
      },
    }),
  });
  if ([400, 401, 403, 404, 422].includes(response.status)) return { status: "failed" };
  if (!response.ok) return { status: "pending" };
  const run = response.status === 200 ? await response.json() : {};
  return { status: "pending", ...(Number.isSafeInteger(run.workflow_run_id) ? { run: run.workflow_run_id } : {}) };
}

export async function checkPublication(token, publication) {
  const response = await github(publication.run
    ? actions + "/runs/" + publication.run
    : workflow + "/runs?branch=main&event=workflow_dispatch&per_page=100", token);
  if (!response.ok) throw new Error("Could not check GitHub Pages.");
  const data = await response.json();
  const title = "Kaunga listing " + publication.request;
  const run = publication.run ? data : data.workflow_runs?.find((entry) => entry.display_title === title);
  if (!run || run.display_title !== title) return publication;
  const status = run.status === "completed" ? run.conclusion === "success" ? "succeeded" : "failed" : "pending";
  return { ...publication, run: run.id, status };
}
