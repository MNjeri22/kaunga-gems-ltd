import { readFileSync, writeFileSync } from "node:fs";

const catalogueUrl = new URL("./marketplace-catalogue.json", import.meta.url);
const action = process.env.MARKETPLACE_ACTION;
const payload = (process.env.MARKETPLACE_PAYLOAD ?? "").trim();
const limits = { id: 40, name: 100, form: 75, origin: 80, quantity: 80, specification: 500 };
const materials = ["gold", "gemstones"];
const availabilityValues = ["Available", "Under enquiry", "Sold"];
const fields = [...Object.keys(limits), "material", "availability"];

function validReference(value) {
  return typeof value === "string" && /^[A-Za-z0-9-]{1,40}$/.test(value);
}

function approvedListing(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)
      || Object.keys(value).length !== fields.length
      || !fields.every((key) => Object.hasOwn(value, key))) {
    throw new Error("Use the approved listing record copied from the tracker.");
  }
  for (const [field, limit] of Object.entries(limits)) {
    const text = value[field];
    if (typeof text !== "string" || !text.trim() || text.length > limit || /\btest only\b/i.test(text)) {
      throw new Error("An approved listing field is missing, too long, or marked as a test.");
    }
  }
  if (!validReference(value.id) || !materials.includes(value.material) || !availabilityValues.includes(value.availability)) {
    throw new Error("The listing has an invalid reference, material, or availability.");
  }
  const { id, material, name, form, origin, quantity, specification, availability } = value;
  return { id, material, name, form, origin, quantity, specification, availability };
}

function readApprovedRecord(value) {
  try {
    return JSON.parse(value);
  } catch {
    throw new Error("Paste the complete approved listing record from the tracker.");
  }
}

const { listings: previous } = JSON.parse(readFileSync(catalogueUrl, "utf8"));
let listings;

if (action === "publish") {
  const listing = approvedListing(readApprovedRecord(payload));
  listings = [...previous.filter(({ id }) => id !== listing.id), listing];
} else if (action === "unpublish") {
  if (!validReference(payload)) throw new Error("Enter the listing reference to unpublish.");
  listings = previous.filter(({ id }) => id !== payload);
} else {
  throw new Error("Choose publish or unpublish.");
}

listings.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
writeFileSync(catalogueUrl, JSON.stringify({ listings }, null, 2) + "\n");
