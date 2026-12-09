import assert from "node:assert/strict";

globalThis.window = { WAGO_CONFIG: { apiBase: "https://registry.test" } };
const { loadRegistry } = await import("../assets/js/api.js");
const { filterPackages, searchFilters, searchRows, searchScreen } = await import("../assets/js/screens.js");
const { state } = await import("../assets/js/state.js");

const packages = [
    { id: "github.com/test/first", description: "Shared", category: "wasi", license: "MIT", verified: true },
    { id: "github.com/test/second", description: "Shared", category: "wasi", license: "Apache-2.0" },
    { id: "github.com/test/third", category: "compression", license: "Apache-2.0" },
    { id: "github.com/test/fourth" },
];
globalThis.fetch = async (url) => Response.json(url === "/data/packages.json"
    ? { packages: [packages[2]], stats: [], categories: [{ key: "wasi", label: "WASI", count: 186 }] }
    : { packages });

const registry = await loadRegistry();
const search = { ...state, registry };
assert.deepEqual(registry.categories.map(({ key, count }) => [key, count]), [["compression", 1], ["wasi", 2]]);
assert.doesNotMatch(searchScreen(search), /BSD-3-Clause|>186</);
assert.match(searchScreen(search), /data-act="filter-license" data-arg="MIT"/);
assert.deepEqual(filterPackages({ ...search, licenses: { MIT: true } }).map((p) => p.id), [packages[0].id]);
assert.deepEqual(
    filterPackages({ ...search, licenses: { "Apache-2.0": true }, cats: { wasi: true } }).map((p) => p.id),
    [packages[1].id],
);

const scoped = searchFilters({ ...search, query: "Shared", licenses: { MIT: true } });
assert.match(scoped, /data-arg="wasi"[\s\S]*?<span style="flex:1">WASI<\/span>\s*<span[^>]*>1<\/span>/);
assert.match(scoped, /data-arg="compression"[\s\S]*?<span style="flex:1">Compression<\/span>\s*<span[^>]*>0<\/span>/);
assert.deepEqual(filterPackages({ ...search, verified: true }).map((p) => p.id), [packages[0].id]);
assert.match(searchRows({ ...search, verified: true, licenses: { "Apache-2.0": true } }), /No plugins match the selected filters/);

globalThis.fetch = async (url) => url === "/data/packages.json"
    ? Response.json({ packages: [packages[2]], stats: [] })
    : new Response(null, { status: 503 });
const fallback = await loadRegistry();
assert.deepEqual(fallback.categories.map(({ key, count }) => [key, count]), [["compression", 1]]);
assert.doesNotMatch(searchScreen({ ...search, registry: fallback }), /data-arg="MIT"/);
console.log("Search filters reflect live and fallback catalog data.");
