const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const build = path.join(__dirname, "..", "build");

test("the published and draft standards indexes contain linked standards", () => {
  for (const prefix of ["", "draft"]) {
    const index = JSON.parse(fs.readFileSync(path.join(build, prefix, "assets/api-standards.json"), "utf8"));
    const entries = Object.values(index).flat();
    assert.ok(entries.length > 0, `${prefix || "published"} standards index is empty`);

    for (const entry of entries) {
      assert.match(entry.id, /^HNZAS_(MUST|MUST_NOT|SHOULD|SHOULD_NOT|MAY)_/);
      assert.ok(entry.content, `Missing content for ${entry.id}`);
      const [route, fragment] = entry.link.split("#");
      assert.equal(fragment, entry.id);
      assert.equal(route.startsWith("/draft/"), prefix === "draft");
      const page = path.join(build, route, "index.html");
      assert.ok(fs.existsSync(page), `Missing page for ${entry.id}: ${route}`);
    }
  }
});

test("the site, API examples and search indexes are generated", () => {
  for (const page of [
    "index.html",
    "draft/index.html",
    "api-specifications/example-agency-specification/index.html",
    "api-specifications/example-fhir-specification/index.html",
  ]) {
    assert.match(fs.readFileSync(path.join(build, page), "utf8"), /<html\b/i);
  }
  for (const index of ["search-index.json", "draft/search-index.json"]) {
    assert.ok(Object.keys(JSON.parse(fs.readFileSync(path.join(build, index), "utf8"))).length > 0);
  }
});
