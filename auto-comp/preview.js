import {reportPages,validate} from './report.js?v=100';

// This document is shared by the on-screen preview and the browser print dialog.
// It contains only the report (never the controls or the page behind the dialog).
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=s=>s.split('-').reverse().join('.');
const title='Isikliku sõiduauto töösõitudeks kasutamise kulude hüvitamise aruanne';
const css=`
*{box-sizing:border-box}html{color-scheme:light}body{margin:0;background:#e4e9e7;color:#172321;font:14px/1.35 system-ui,sans-serif}
article{background:white;margin:8px;padding:18px;border:1px solid #c1ccc8}header{display:flex;justify-content:space-between;gap:12px;color:#42534e;font-size:.88em}
h1{font-size:1.22em;line-height:1.24;margin:14px 0}dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 14px;margin:12px 0}dt{font-size:.82em;color:#465750}dd{margin:0;min-height:1.35em;font-weight:600}
dl>div{border-bottom:1px solid #bac5c1}table{width:100%;border-collapse:collapse;table-layout:fixed;margin:14px 0;font-variant-numeric:tabular-nums}th,td{border:1px solid #aebdb6;padding:4px;text-align:left;vertical-align:top}th{background:#edf1ef;font-weight:600}
.date{width:19%}.met{width:13%}.km{width:12%}.num{text-align:right}td,th,dd,header{overflow-wrap:anywhere}tfoot{font-weight:bold}
.sign{display:flex;justify-content:space-between;gap:10px;border-top:1px solid #8e9e96;padding-top:6px;margin-top:22px}.approval{margin:14px 0 0;padding-top:8px;border-top:1px solid #8e9e96}.approval p{margin:5px 0}h2{font-size:1em;margin:0}
@media screen and (max-width:480px){body{font-size:12px}article{padding:10px;margin:3px}th,td{padding:3px}.date{width:22%}.met{width:14%}.km{width:12%}}
@page{size:A4 portrait;margin:11mm}@media print{body{background:white;color:black;font:9pt/1.18 Arial,sans-serif}article{border:0;margin:0;padding:0;break-after:page}article:last-child{break-after:auto}tr,.sign,.approval{break-inside:avoid}table{margin:3mm 0}td,th{padding:1mm}dl{gap:1mm 5mm}.sign{margin-top:5mm}tfoot{display:table-row-group}}
`;

export function previewDocument(report){
  validate(report);
  const pages=reportPages(report.trips);
  const month=new Intl.DateTimeFormat('et-EE',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(report.month+'-01T00:00:00Z'));
  const field=(label,value)=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
  const sheets=pages.map((rows,i)=>`<article><header><strong>${esc(report.company)}</strong><span>${i+1} / ${pages.length}</span></header>
<h1>${title}</h1><dl>${field('Ees- ja perekonnanimi',report.name)}${field('Ametikoht',report.job)}${field('Osakond',report.department)}${field('Kuupäev',date(report.reportDate))}${field('Sõiduauto mark ja registreerimismärk',report.model+' / '+report.plate)}${field('Kasutamise alus',report.use==='owned'?'Isiklik omand':'Liising')}${field('Aruandekuu',month)}${field('Hüvitise summa (EUR)','')}</dl>
<table><thead><tr><th class="date">Sõidu kuupäev</th><th class="met">Algnäit</th><th class="met">Lõppnäit</th><th class="km">Km</th><th>Sõidu eesmärk</th></tr></thead>
<tbody>${rows.map(r=>`<tr><td>${date(r.date)}</td><td class="num">${esc(r.start)}</td><td class="num">${esc(r.end)}</td><td class="num">${r.km}</td><td>${esc(r.purpose)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Kokku</td><td class="num">${rows.reduce((v,r)=>v+r.km,0)}</td><td>kilomeetrit</td></tr></tfoot></table>
<div class="sign"><span>Töötaja allkiri: __________________</span><span>Kuupäev: ${date(report.reportDate)}</span></div>
<section class="approval"><h2>Täidab osakonna juht</h2><p>Maksta välja hüvitis: ______________ EUR</p><p>Osalise või täieliku keeldumise põhjus: ________________________</p><p>Osakonna juhi nimi, kuupäev ja allkiri: ________________________</p></section></article>`).join('');
  return `<!doctype html><html lang="et"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ETimer · ${report.month}</title><style>${css}</style></head><body>${sheets}</body></html>`;
}
