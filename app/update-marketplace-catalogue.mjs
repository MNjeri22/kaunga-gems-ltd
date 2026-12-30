import { readFileSync, writeFileSync } from "node:fs";
import { validatePublicRecord } from "./marketplace-publishing.mjs";

const catalogueUrl = new URL("./marketplace-catalogue.json", import.meta.url);
const action = process.env.MARKETPLACE_ACTION;
const payload = (process.env.MARKETPLACE_PAYLOAD ?? "").trim();
const { listings: previous } = JSON.parse(readFileSync(catalogueUrl, "utf8"));
let listings;

if (action === "publish") {
  const listing = validatePublicRecord(JSON.parse(payload));
  listings = [...previous.filter(({ id }) => id !== listing.id), listing];
} else if (action === "unpublish") {
  if (!/^[A-Za-z0-9-]{1,40}$/.test(payload)) throw new Error("Enter the listing reference to unpublish.");
  listings = previous.filter(({ id }) => id !== payload);
} else {
  throw new Error("Choose publish or unpublish.");
}

listings.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
writeFileSync(catalogueUrl, JSON.stringify({ listings }, null, 2) + "\n");
