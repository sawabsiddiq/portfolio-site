// Joins parts into one shape and shares equal corners. Gives the same result as three's
// mergeGeometries and mergeVertices, which take seconds on a phone for a scene like this.
import * as THREE from "three";

function joinParts(list) {
  const out = new THREE.BufferGeometry(),
    names = Object.keys(list[0].attributes),
    total = list.reduce((n, g) => n + g.attributes.position.count, 0);
  for (const g of list)
    if (g.index || Object.keys(g.attributes).length !== names.length)
      throw new Error("parts need the same attributes and no index");
  for (const name of names) {
    const size = list[0].attributes[name].itemSize,
      all = new Float32Array(total * size);
    let at = 0;
    for (const g of list) {
      all.set(g.attributes[name].array, at);
      at += g.attributes[name].array.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(all, size));
  }
  return out;
}

function shareCorners(geo, tolerance = 1e-4) {
  const names = Object.keys(geo.attributes),
    atts = names.map((n) => geo.attributes[n]),
    old = geo.index,
    n = old ? old.count : atts[0].count,
    wide = atts.reduce((s, a) => s + a.itemSize, 0),
    half = tolerance * 0.5,
    exact = Math.pow(10, Math.log10(1 / tolerance)),
    keys = new Int32Array(n * wide),
    from = new Uint32Array(n),
    index = new Uint32Array(n);
  let bits = 4;
  while (1 << bits < n * 2) bits++;
  const mask = (1 << bits) - 1,
    table = new Int32Array(1 << bits).fill(-1);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const v = old ? old.array[i] : i,
      base = count * wide;
    let k = base,
      h = 0;
    for (const a of atts)
      for (let j = 0, s = a.itemSize, p = v * s; j < s; j++) {
        const q = ~~(a.array[p + j] * exact + half * exact);
        keys[k++] = q;
        h = Math.imul(h ^ q, 0x9e3779b1);
        h ^= h >>> 15;
      }
    let slot = h & mask;
    for (;;) {
      const e = table[slot];
      if (e < 0) {
        table[slot] = count;
        from[count] = v;
        index[i] = count++;
        break;
      }
      let same = true;
      for (let j = 0, o = e * wide; same && j < wide; j++) same = keys[o + j] === keys[base + j];
      if (same) {
        index[i] = e;
        break;
      }
      slot = (slot + 1) & mask;
    }
  }
  const out = new THREE.BufferGeometry();
  names.forEach((name, m) => {
    const { array, itemSize: s } = atts[m],
      kept = new array.constructor(count * s);
    for (let i = 0; i < count; i++)
      for (let j = 0; j < s; j++) kept[i * s + j] = array[from[i] * s + j];
    out.setAttribute(name, new THREE.BufferAttribute(kept, s));
  });
  out.setIndex(new THREE.BufferAttribute(count > 65535 ? index : new Uint16Array(index), 1));
  return out;
}

export { joinParts, shareCorners };
