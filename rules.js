"use strict";
// Parking rules and logic. Replace CENTER and RULES with your city's official data.
// Run "node test.js" after any change.
const RULES_INFO = { sample: true };               // set to false once RULES holds official data
const CENTER = { lat: 51.5074, lng: -0.1278 };     // sample spot: change to your city
const o = (a, b, c, d) => [[CENTER.lat + a, CENTER.lng + b], [CENTER.lat + c, CENTER.lng + d]];
// type: "ok" | "limit" | "no". days: 0=Sun..6=Sat. from/to: hours 0-24 (from > to means overnight).
const RULES = [
  { name: "Main St, north side", p: o(.0006, -.0004, .0006, .0004), type: "no", days: [1,2,3,4,5], from: 8, to: 18, note: "No parking 8am–6pm, Mon–Fri" },
  { name: "Main St, south side", p: o(.0002, -.0004, .0002, .0004), type: "limit", days: [1,2,3,4,5,6], from: 9, to: 18, note: "2-hour limit, 9am–6pm, Mon–Sat" },
  { name: "Park Ave, east side", p: o(-.0006, .0006, -.0001, .0006), type: "ok", days: [], from: 0, to: 0, note: "No restrictions" },
  { name: "Park Ave, west side", p: o(-.0006, -.0006, -.0001, -.0006), type: "no", days: [0,1,2,3,4,5,6], from: 0, to: 24, note: "No parking at any time (fire hydrant)" },
  { name: "Oak Lane", p: o(-.0010, -.0004, -.0010, .0004), type: "no", days: [0,1,2,3,4,5,6], from: 18, to: 8, note: "Residents’ permit only, 6pm–8am" }
];
function status(r, d = new Date()) {
  if (r.type === "ok" || !r.days.includes(d.getDay())) return "ok";
  const m = d.getHours() * 60 + d.getMinutes(), f = r.from * 60, e = r.to * 60;
  const inside = f < e ? (m >= f && m < e) : (m >= f || m < e);
  return inside ? r.type : "ok";
}
function xy(a, b) { return [(b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180) * 111320, (b[0] - a[0]) * 110540]; }
function distSeg(pt, a, b) {
  const [bx, by] = xy(a, b), [px, py] = xy(a, pt), l = bx * bx + by * by;
  const t = l ? Math.max(0, Math.min(1, (px * bx + py * by) / l)) : 0;
  return Math.hypot(px - t * bx, py - t * by);
}
// All rules within the GPS uncertainty (25 m minimum, 60 m maximum), nearest first.
function findNearby(pt, accuracy, list = RULES) {
  const radius = Math.max(25, Math.min(accuracy || 0, 60));
  return list.map(r => ({ r, d: distSeg(pt, r.p[0], r.p[1]) })).filter(x => x.d <= radius).sort((a, b) => a.d - b.d);
}
function validateRules(list) {
  const bad = [];
  list.forEach((r, i) => {
    const ok = r && r.name && Array.isArray(r.p) && r.p.length === 2 && r.p.every(q => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite)) &&
      ["ok", "limit", "no"].includes(r.type) && Array.isArray(r.days) && Number.isFinite(r.from) && Number.isFinite(r.to) && r.note;
    if (!ok) bad.push(i);
  });
  return bad;
}
if (typeof module !== "undefined") module.exports = { RULES, CENTER, status, distSeg, findNearby, validateRules };
