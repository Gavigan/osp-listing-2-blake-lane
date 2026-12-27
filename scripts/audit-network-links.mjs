import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const anchors = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map(match => match[1]);
for (const href of ["https://hggroupus.com/", "https://hggroupus.com/projects/bull-point/", "https://osprealestate.com/osp-construction", "https://osprealestate.com/about/", "https://billygavigan.com/developments/bull-point-plantation/"]) {
  assert.ok(anchors.includes(href), "Missing reciprocal destination: " + href);
}
const nodes = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(match => {
  const schema = JSON.parse(match[1]);
  return schema["@graph"] ?? [schema];
});
const listing = nodes.find(node => node["@type"] === "RealEstateListing");
assert.ok(listing, "Existing listing entity must remain.");
assert.match(html, /Old South Properties/);
assert.match(html, /controll?ing|control|subject to change/i);
assert.match(listing.description, /Pending \(under contract\)/);
assert.ok(!listing.offers, "Pending property must not be represented as an active offer.");
assert.ok(anchors.includes("https://bullpoint.com/real-estate/"), "Pending-property visitors need a path to current properties.");
assert.ok(anchors.includes("https://bullpoint.com/real-estate/custom-homes/"));
assert.doesNotMatch(html, /would%20like%20more%20information%20or%20a%20private%20presentation/);
assert.doesNotMatch(html, /Schedule a private virtual consultation, in-person design meeting or guided site visit/);
const data = JSON.parse(await readFile(new URL("../listing-data.json", import.meta.url), "utf8"));
assert.equal(data.status, "under-contract");
assert.equal(data.links.corporate, "https://hggroupus.com/");
console.log("Listing website network and status audit passed.");
