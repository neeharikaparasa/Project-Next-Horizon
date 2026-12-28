import { saveBlob } from './save.js';

const fileName = (r, ext, t) => `${r.title.replace(/\s+/g, '-')}-${t}.${ext}`;
const NAVY = [23, 32, 58];
// The PDF's built-in font covers Latin text only.
const plain = (v) => String(v ?? '').replace(/₹/g, 'Rs ').replace(/→/g, 'to').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/•/g, '-');
const TINT = { Overdue: [179, 38, 30], Blocked: [179, 38, 30], Completed: [11, 122, 59], Approved: [11, 122, 59], 'In Progress': [29, 88, 184], Pending: [138, 87, 0], 'Due Soon': [138, 87, 0] };

export async function exportPdf(r, t, { save = true } = {}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const d = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), X = 14;
  d.setFillColor(...NAVY); d.rect(0, 0, W, 30, 'F'); d.setTextColor(255); d.setFont('helvetica', 'bold'); d.setFontSize(18); d.text(plain(r.title), X, 14); d.setFont('helvetica', 'normal'); d.setFontSize(10); d.text(plain(`${r.subtitle}. ${r.basis}.`), X, 22);
  const cw = (W - 2 * X) / r.stats.length;
  r.stats.forEach(([l, v], i) => { d.setTextColor(...NAVY); d.setFont('helvetica', 'bold'); d.setFontSize(16); d.text(String(v), X + i * cw, 42); d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(85, 96, 122); d.text(l, X + i * cw, 47); });
  let y = 58;
  const need = (h) => { if (y + h > H - 16) { d.addPage(); y = 18; } };
  for (const s of r.sections) {
    need(22); d.setTextColor(...NAVY); d.setFont('helvetica', 'bold'); d.setFontSize(12); d.text(plain(s.title), X, y); y += 5;
    d.setFont('helvetica', 'normal'); d.setFontSize(9.5);
    if (s.lines || !s.rows.length) { for (const l of s.lines || [s.empty]) { const w = d.splitTextToSize(plain(l), W - 2 * X); need(w.length * 4.4 + 2); d.setTextColor(40, 48, 70); d.text(w, X, y); y += w.length * 4.4 + 1.6; } y += 5; continue; }
    autoTable(d, { startY: y, margin: { left: X, right: X, top: 16, bottom: 14 }, head: [s.cols.map(plain)], body: s.rows.map((x) => x.map(plain)), theme: 'grid', styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 1.8, lineColor: [229, 232, 238], lineWidth: 0.1, textColor: [40, 48, 70], overflow: 'linebreak' }, headStyles: { fillColor: [238, 240, 244], textColor: NAVY, fontStyle: 'bold' }, rowPageBreak: 'avoid', columnStyles: Object.fromEntries(s.cols.flatMap((c, i) => ({ ID: 17, Due: 24, Completed: s.cols[0] === 'ID' ? 24 : 0, Status: 28, Approval: 28, 'Last raised': 25, Reported: 25, Date: 25 }[c] ? [[i, { cellWidth: { ID: 17, Due: 24, Completed: 24, Status: 28, Approval: 28 }[c] || 25 }]] : []))), didParseCell: (c) => { const k = TINT[c.cell.raw]; if (c.section === 'body' && k) { c.cell.styles.textColor = k; c.cell.styles.fontStyle = 'bold'; } } });
    y = d.lastAutoTable.finalY + 10;
  }
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i += 1) { d.setPage(i); d.setFontSize(8); d.setFont('helvetica', 'normal'); d.setTextColor(120); d.text('Project Next Horizon. For internal circulation.', X, H - 7); d.text(`Page ${i} of ${n}`, W - X, H - 7, { align: 'right' }); }
  const blob = d.output('blob');
  if (save) saveBlob(blob, fileName(r, 'pdf', t));
  return blob;
}

export async function exportExcel(r, t, { save = true } = {}) {
  const { default: write } = await import('write-excel-file/browser');
  const cell = (v, o = {}) => ({ value: typeof v === 'number' ? v : String(v ?? ''), type: typeof v === 'number' ? Number : String, wrap: true, alignVertical: 'top', ...o });
  const title = (v) => cell(v, { fontWeight: 'bold', fontSize: 16, textColor: '#17203a', wrap: false });
  const head = (v) => cell(v, { fontWeight: 'bold', backgroundColor: '#17203a', textColor: '#ffffff' });
  const used = new Set(['Summary']);
  const name = (s) => { const b = s.replace(/[\\/?*[\]:]/g, '').slice(0, 28); let n = b, i = 2; while (used.has(n)) { n = `${b} ${i}`.slice(0, 31); i += 1; } used.add(n); return n; };
  const sum = [[title(r.title)], [cell(`${r.subtitle}. ${r.basis}.`, { wrap: false })], [], ...r.stats.map(([l, v]) => [cell(l), cell(v, { fontWeight: 'bold', align: 'left' })])];
  for (const s of r.sections.filter((x) => x.lines)) sum.push([], [cell(s.title, { fontWeight: 'bold', fontSize: 12 })], ...s.lines.map((l) => [cell(l, { columnSpan: 6, height: 16 * Math.ceil(l.length / 115) }), null, null, null, null, null]));
  const sheets = [{ sheet: 'Summary', data: sum, columns: [{ width: 28 }, ...Array(5).fill({ width: 18 })], showGridLines: false }];
  for (const s of r.sections.filter((x) => x.rows)) {
    const width = s.cols.map((c, i) => ({ width: Math.min(60, Math.max(12, String(c).length + 3, ...s.rows.map((x) => String(x[i] ?? '').length + 2))) }));
    sheets.push({ sheet: name(s.title), data: [s.cols.map(head), ...(s.rows.length ? s.rows.map((x) => x.map((v) => cell(v, TINT[v] ? { fontWeight: 'bold', textColor: '#' + TINT[v].map((k) => k.toString(16).padStart(2, '0')).join('') } : { borderColor: '#e5e8ee' }))) : [[cell(s.empty)]])], columns: width, stickyRowsCount: 1 });
  }
  const blob = await write(sheets).toBlob();
  if (save) saveBlob(blob, fileName(r, 'xlsx', t));
  return blob;
}
