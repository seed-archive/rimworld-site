/**
 * The colony map's tables for one set of DLC, as the page fetched them (`rw colony-data`). True when it reads.
 * @param {number} packs
 * @param {Uint8Array | number[]} bytes
 * @returns {boolean}
 */
export function colonyData(packs, bytes) {
    const val2 = +packs;
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.colonyData(val2, ptr0, len0);
    return ret !== 0;
}

/**
 * What a click reads, empty for an id past the last tile: `[biome, corners, hilliness, map seed, elevation (m),
 * average temperature (°C), rainfall (mm), swampiness, latitude, longitude, lowest and highest temperature of the
 * year, three stone types (an index into the page's list, −1 for none), then the twelve twelfths' average
 * temperatures]`; latitude and longitude as the game's `LongLatOf` gives them.
 * @param {string} seed
 * @param {number} coverage
 * @param {number} id
 * @returns {Float64Array}
 */
export function globeCell(seed, coverage, id) {
    const val2 = +coverage;
    const val3 = +id;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeCell(ptr0, len0, val2, val3);
    var v4 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v4;
}

/**
 * Six corner ids a tile, counter-clockwise seen from outside; a five-cornered tile repeats its last.
 * @param {number} coverage
 * @returns {Uint32Array}
 */
export function globeCellCorners(coverage) {
    const ret = wasm.globeCellCorners(coverage);
    var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * @param {string} seed
 * @param {number} coverage
 * @param {number} layer
 * @returns {Uint8Array}
 */
export function globeColors(seed, coverage, layer) {
    const val2 = +coverage;
    const val3 = +layer;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeColors(ptr0, len0, val2, val3);
    var v4 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v4;
}

/**
 * Three numbers a corner, xyz on the unit sphere, north at +y.
 * @param {number} coverage
 * @returns {Float32Array}
 */
export function globeCorners(coverage) {
    const ret = wasm.globeCorners(coverage);
    var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * The factions step's data for one set of DLC (the packs bit mask), as the page fetched it: a static file the
 * RimWorld generator writes for each set whose world is Tested against a save (the game's tables as numbers and
 * strings, no field names). Fetched only when that set is chosen, so the WebAssembly stays small. True when it
 * reads.
 * @param {number} packs
 * @param {Uint8Array | number[]} bytes
 * @returns {boolean}
 */
export function globeFactionData(packs, bytes) {
    const val2 = +packs;
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeFactionData(val2, ptr0, len0);
    return ret !== 0;
}

/**
 * The world's factions, one a line, by tabs: the def's name, the faction's name, its world map icon (empty when
 * none) and its colour as `#rrggbb`.
 * @param {string} seed
 * @param {number} coverage
 * @returns {string}
 */
export function globeFactions(seed, coverage) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +coverage;
        const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.globeFactions(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * The coastal landmarks' water (islands, bays, fjords…, which the game draws as a mask in the tile's own ground):
 * 14 numbers a landmark as `globeLandmarkSprites`, the cell in the site's mask sheet. Empty without Odyssey or
 * before the set's data.
 * @param {string} seed
 * @param {number} coverage
 * @returns {Float32Array}
 */
export function globeLandmarkMasks(seed, coverage) {
    const val2 = +coverage;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeLandmarkMasks(ptr0, len0, val2);
    var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * The landmarks' pictures: 14 numbers a landmark, the quad's corners on the unit
 * sphere then the column and row of its 128-pixel cell in the site's landmark sheet. Empty without Odyssey or
 * before the set's data.
 * @param {string} seed
 * @param {number} coverage
 * @returns {Float32Array}
 */
export function globeLandmarkSprites(seed, coverage) {
    const val2 = +coverage;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeLandmarkSprites(ptr0, len0, val2);
    var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * The world's lines through tile centres: `count`, then `count` pairs `tile,
 * kind`, the kind that of the segment leaving the tile, the last tile's the segment it ends. Kinds 0–3 the rivers,
 * HugeRiver, LargeRiver, River, Creek; 4–8 kept for the roads (DirtPath, DirtRoad, StoneRoad, AncientAsphaltRoad,
 * AncientAsphaltHighway), not generated yet; 255 a segment not drawn, which gives a branch its direction into
 * the stem. With `mouths` not 0, a river's segment from the sea takes the kind 9 + its kind (9–12), so the page
 * may draw the mouth wider; left out, it is 0.
 * @param {string} seed
 * @param {number} coverage
 * @param {number} mouths
 * @returns {Uint32Array}
 */
export function globeLines(seed, coverage, mouths) {
    const val2 = +coverage;
    const val3 = +mouths;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeLines(ptr0, len0, val2, val3);
    var v4 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v4;
}

/**
 * The orbit settlements' names, one a line in `globeOrbitTowns`' order.
 * @param {string} seed
 * @param {number} coverage
 * @returns {string}
 */
export function globeOrbitNames(seed, coverage) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +coverage;
        const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.globeOrbitNames(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Odyssey's orbit settlements, three numbers each: faction (an index into `globeFactions`' lines, after the
 * surface's factions), latitude and longitude in degrees; empty without Odyssey or before the set's data is in.
 * Their names, one a line in the same order, are `globeOrbitNames`.
 * @param {string} seed
 * @param {number} coverage
 * @returns {Float64Array}
 */
export function globeOrbitTowns(seed, coverage) {
    const val2 = +coverage;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeOrbitTowns(ptr0, len0, val2);
    var v3 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v3;
}

/**
 * The rivers as the game draws them: triangles, three vertices each, four numbers a vertex,
 * xyz on the unit sphere (lifted about 1e-4) and the opacity 0–1. Pass 0 the border, 1 the water.
 * @param {string} seed
 * @param {number} coverage
 * @param {number} pass
 * @returns {Float32Array}
 */
export function globeRiverMesh(seed, coverage, pass) {
    const val2 = +coverage;
    const val3 = +pass;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeRiverMesh(ptr0, len0, val2, val3);
    var v4 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v4;
}

/**
 * The roads as `globeLines` gives lines: `count`, then `count` pairs `tile, kind`, kinds 4–8 for DirtPath,
 * DirtRoad, StoneRoad, AncientAsphaltRoad, AncientAsphaltHighway (the road defs' order, plus 4). Empty for a set
 * of DLC not ported yet. A line is one kind; one that joins a better road begins with a hidden segment (255).
 * @param {string} seed
 * @param {number} coverage
 * @returns {Uint32Array}
 */
export function globeRoads(seed, coverage) {
    const val2 = +coverage;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeRoads(ptr0, len0, val2);
    var v3 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * The world map's hill sprites: 14 numbers a sprite, the quad's four corners on the
 * unit sphere (texture u, v = 0 0, 0 1, 1 1, 1 0, v up), then the column and row of its 64-pixel cell in the
 * site's hill sheet.
 * @param {string} seed
 * @param {number} coverage
 * @returns {Float32Array}
 */
export function globeSprites(seed, coverage) {
    const val2 = +coverage;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeSprites(ptr0, len0, val2);
    var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * What is on a tile beyond its ground, one line a thing, by tabs, in the game's English labels:
 * `settlement	name	faction name`, `landmark	name	kind`, `mutator	label	description	def`, `road	def`, `pollution	0..1`, and last
 * `geysers	a,b,…`: the steam geysers its colony map would try to place, one count a side of
 * `colony::map::MAP_SIDES` (the game's map sizes, then the development ones). Empty before the set's data.
 * @param {string} seed
 * @param {number} coverage
 * @param {number} tile
 * @returns {string}
 */
export function globeTileFeatures(seed, coverage, tile) {
    let deferred4_0;
    let deferred4_1;
    try {
        const val2 = +coverage;
        const val3 = +tile;
        const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.globeTileFeatures(ptr0, len0, val2, val3);
        deferred4_0 = ret[0];
        deferred4_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * The settlements' names, one a line in `globeTowns`' order (the game's name grammar).
 * @param {string} seed
 * @param {number} coverage
 * @returns {string}
 */
export function globeTownNames(seed, coverage) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +coverage;
        const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.globeTownNames(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * The settlements, five numbers each in add order: the tile, the faction (an index into `globeFactions`),
 * whether it is that faction's first, and the tile centre's latitude and longitude in the globe's frame (degrees,
 * `asin(y)` and `atan2(x, z)`). Empty for a set of DLC not ported yet.
 * @param {string} seed
 * @param {number} coverage
 * @returns {Float64Array}
 */
export function globeTowns(seed, coverage) {
    const val2 = +coverage;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.globeTowns(ptr0, len0, val2);
    var v3 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v3;
}

/**
 * The world's named features (islands, seas, mountain ranges, biome regions…), one line a feature in the order the
 * game adds them: `kind	name	latitude	longitude	size`, the centre of the tile its label stands on (degrees in the
 * globe's frame, as `globeTowns`) and the label's longest span in tiles (0 for a feature one tile deep). Empty
 * before the set's data, whose grammar names them.
 * @param {string} seed
 * @param {number} coverage
 * @returns {string}
 */
export function globeWorldFeatures(seed, coverage) {
    let deferred3_0;
    let deferred3_1;
    try {
        const val2 = +coverage;
        const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.globeWorldFeatures(ptr0, len0, val2);
        deferred3_0 = ret[0];
        deferred3_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Layer 0: 1 on the cells of an Ancient Danger's rect, 0 elsewhere. Layer 1: the defensible spots, 1 in a half
 * ring of rock, 2 in a nearly closed one (`colony::defence`). Layer 2: the snow at the start, 0 none, 1 to 4 by
 * depth, a quarter each (`colony::snow`). Layer 3: 1 rock rubble, 2 a rock chunk (`colony::chunks`).
 * @param {string} seed
 * @param {number} _world
 * @param {number} layer
 * @param {number} x0
 * @param {number} y0
 * @param {number} step
 * @param {number} size
 * @returns {Uint8Array}
 */
export function overlay(seed, _world, layer, x0, y0, step, size) {
    const val2 = +_world;
    const val3 = +layer;
    const val4 = +x0;
    const val5 = +y0;
    const val6 = +step;
    const val7 = +size;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.overlay(ptr0, len0, val2, val3, val4, val5, val6, val7);
    var v8 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v8;
}

/**
 * Every place of the map, three numbers each: `kind, x, y`. Kind 0 a steam geyser (the centre of its 2 × 2),
 * kind 1 an Ancient Danger (its rect's centre).
 * @param {string} seed
 * @param {number} _world
 * @returns {Float32Array}
 */
export function places(seed, _world) {
    const val2 = +_world;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.places(ptr0, len0, val2);
    var v3 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * What a click reads: `[terrain class]`, 0 outside the map.
 * @param {string} seed
 * @param {number} _world
 * @param {number} x
 * @param {number} y
 * @returns {Float64Array}
 */
export function point(seed, _world, x, y) {
    const val2 = +_world;
    const val3 = +x;
    const val4 = +y;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.point(ptr0, len0, val2, val3, val4);
    var v5 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v5;
}

/**
 * The chart: `steps + 1` pairs `total wealth, points`, the colony's parts grown in the same shares from 0 to
 * `max_total`.
 * @param {number} items
 * @param {number} buildings
 * @param {number} creatures
 * @param {number} colonists
 * @param {number} day
 * @param {number} difficulty
 * @param {number} adapt_days
 * @param {number} max_total
 * @param {number} steps
 * @returns {Float64Array}
 */
export function threatCurve(items, buildings, creatures, colonists, day, difficulty, adapt_days, max_total, steps) {
    const ret = wasm.threatCurve(items, buildings, creatures, colonists, day, difficulty, adapt_days, max_total, steps);
    var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v1;
}

/**
 * A colony's threat points: `[points, minimum's low, minimum's high, adapt days, storyteller wealth, maximum]`;
 * `points` is the raw value clamped to the minimum's high end and the maximum. `difficulty` 0 Peaceful .. 5 Losing
 * is fun.
 * @param {number} items
 * @param {number} buildings
 * @param {number} creatures
 * @param {number} colonists
 * @param {number} day
 * @param {number} difficulty
 * @param {number} adapt_days
 * @returns {Float64Array}
 */
export function threatPoints(items, buildings, creatures, colonists, day, difficulty, adapt_days) {
    const ret = wasm.threatPoints(items, buildings, creatures, colonists, day, difficulty, adapt_days);
    var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v1;
}

/**
 * Every threshold, four numbers each: `points, earliest day, colonists needed, the total wealth where the points
 * reach it (−1: not below a million)`; `factor` scales the points (Randy's 0.5 or 1.5, else 1).
 * @param {number} items
 * @param {number} buildings
 * @param {number} creatures
 * @param {number} colonists
 * @param {number} day
 * @param {number} difficulty
 * @param {number} adapt_days
 * @param {number} factor
 * @returns {Float64Array}
 */
export function threatThresholds(items, buildings, creatures, colonists, day, difficulty, adapt_days, factor) {
    const ret = wasm.threatThresholds(items, buildings, creatures, colonists, day, difficulty, adapt_days, factor);
    var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v1;
}

/**
 * `size`² terrain classes: the top-left pixel centred at (`x0`, `y0`), `step` cells a pixel, rows going down; all
 * 0 until the page has handed in the set's tables.
 * @param {string} seed
 * @param {number} _world
 * @param {number} x0
 * @param {number} y0
 * @param {number} step
 * @param {number} size
 * @returns {Uint8Array}
 */
export function tile(seed, _world, x0, y0, step, size) {
    const val2 = +_world;
    const val3 = +x0;
    const val4 = +y0;
    const val5 = +step;
    const val6 = +size;
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.tile(ptr0, len0, val2, val3, val4, val5, val6);
    var v7 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v7;
}

/**
 * The colony map as one world: `kind, x0, y0, x1, y1`, a square of the map size in cells.
 * @param {string} seed
 * @returns {Float64Array}
 */
export function worlds(seed) {
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.worlds(ptr0, len0);
    var v2 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v2;
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./rimworld_bg.js": import0,
    };
}

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

function getArrayU32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedFloat32ArrayMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('rimworld_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
