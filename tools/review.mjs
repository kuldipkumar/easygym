// Renders every exercise illustration into one HTML page for visual review.
import { writeFileSync } from 'node:fs';
import { EXERCISES } from '../public/data/exercises.js';
import { renderPoses } from '../public/js/figure.js';
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
let html = '<html><body style="font:12px Arial;margin:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px">';
for (const e of EXERCISES) {
  if (only && !only.test(e.muscle + ' ' + e.id)) continue;
  const svgs = renderPoses(e.poses, e.hl || e.muscle, { title: e.name });
  html += `<div style="border:1px solid #ddd;padding:4px"><b>${e.id}</b><div style="display:flex;gap:4px">${svgs.map((s) => `<div style="flex:1">${s}</div>`).join('')}</div></div>`;
}
writeFileSync('/tmp/review.html', html + '</body></html>');
console.log('wrote /tmp/review.html');
