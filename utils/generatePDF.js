import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generatePDF = (assets) => {
  const doc = new jsPDF({ orientation: 'landscape' });

  // Header bar
  doc.setFillColor(234, 88, 12);
  doc.rect(0, 0, 297, 20, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('IT Unit — Fleet Report', 14, 13);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleString('en-GB')}`, 200, 13);

  // Stats row
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total Assets: ${assets.length}`, 14, 30);
  doc.text(`Active: ${assets.filter(a => a.status?.includes('Active')).length}`, 70, 30);
  doc.text(`In Stock: ${assets.filter(a => a.status?.includes('Stock')).length}`, 110, 30);
  doc.text(`Maintenance: ${assets.filter(a => a.status?.includes('Maintenance')).length}`, 150, 30);
  doc.text(`Broken: ${assets.filter(a => a.status?.includes('Broken')).length}`, 210, 30);

  autoTable(doc, {
    startY: 38,
    head: [['Code', 'Model', 'Employee', 'Location', 'Status', 'CPU', 'RAM', 'SSD', 'OS', 'MAC']],
    body: assets.map((a) => [
      a.code || '—',
      a.model || '—',
      a.employee || 'Stock',
      a.location || '—',
      a.status || '—',
      a.cpu || '—',
      a.ram || '—',
      a.ssd || a.hdd || '—',
      a.os || '—',
      a.mac || '—',
    ]),
    headStyles: {
      fillColor: [234, 88, 12],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 7.5 },
    alternateRowStyles: { fillColor: [248, 249, 250] },
    columnStyles: {
      0: { cellWidth: 18 },
      4: { cellWidth: 28 },
      9: { cellWidth: 30 },
    },
    margin: { left: 14, right: 14 },
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text(
      `Pro Pyramakerz Global | Page ${i} of ${pageCount}`,
      doc.internal.pageSize.getWidth() / 2,
      doc.internal.pageSize.getHeight() - 6,
      { align: 'center' }
    );
  }

  doc.save(`IT_Unit_Report_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`);
};

/* ================================================================== */
/*  generateHandoverPDF — IT Asset Handover Receipt                     */
/*  Usage: generateHandoverPDF(asset, { name, department, employeeId }) */
/* ================================================================== */
export const generateHandoverPDF = (asset, employee = {}) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  /* ---- BRAND COLORS ---- */
  const ORANGE = [234, 88, 12];
  const DARK   = [15, 23, 42];    // slate-900
  const GRAY   = [100, 116, 139]; // slate-500
  const LIGHT  = [248, 250, 252]; // slate-50
  const WHITE  = [255, 255, 255];

  /* ================================================================ */
  /* HEADER BAND                                                        */
  /* ================================================================ */
  // Top orange bar
  doc.setFillColor(...ORANGE);
  doc.rect(0, 0, W, 28, 'F');

  // Company name
  doc.setTextColor(...WHITE);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('PYRAMAKERZ', 14, 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Pro Pyramakerz Global — IT Department', 14, 18);
  doc.text('www.pyramakerz.com', 14, 23);

  // Date block (top right)
  doc.setFontSize(8);
  doc.text(`Date: ${dateStr}`, W - 14, 12, { align: 'right' });
  doc.text(`Time: ${timeStr}`, W - 14, 18,  { align: 'right' });

  // Document title pill
  doc.setFillColor(...DARK);
  doc.roundedRect(14, 33, W - 28, 12, 3, 3, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('IT ASSET HANDOVER RECEIPT', W / 2, 41, { align: 'center' });

  /* ================================================================ */
  /* DOCUMENT NUMBER                                                   */
  /* ================================================================ */
  let y = 52;
  const docNo = `PPG-IT-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${asset.code || 'XXXX'}`;
  doc.setTextColor(...GRAY);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Document No: ${docNo}`, W - 14, y, { align: 'right' });

  /* ================================================================ */
  /* EMPLOYEE DETAILS BOX                                              */
  /* ================================================================ */
  y += 6;

  // Section header
  doc.setFillColor(...ORANGE);
  doc.rect(14, y, 3, 14, 'F');
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('EMPLOYEE DETAILS', 20, y + 9);

  // Box
  y += 16;
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, W - 28, 28, 3, 3, 'FD');

  // Row 1
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...GRAY);
  doc.text('EMPLOYEE NAME', 20, y + 8);
  doc.text('EMPLOYEE ID', 85, y + 8);
  doc.text('DEPARTMENT', 150, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.setFontSize(9);
  doc.text(employee.name || 'N/A', 20, y + 15);
  doc.text(employee.employeeId || asset.code || 'N/A', 85, y + 15);
  doc.text(employee.department || asset.location || 'N/A', 150, y + 15);

  // Separator line
  doc.setDrawColor(226, 232, 240);
  doc.line(20, y + 19, W - 20, y + 19);

  // Row 2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAY);
  doc.text('HANDOVER DATE', 20, y + 24);
  doc.text('ASSET CODE', 85, y + 24);
  doc.text('STATUS', 150, y + 24);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.setFontSize(9);
  doc.text(dateStr, 20, y + 29.5);

  y += 28;

  /* ================================================================ */
  /* ASSET DETAILS TABLE                                               */
  /* ================================================================ */
  y += 10;

  // Section header
  doc.setFillColor(...ORANGE);
  doc.rect(14, y, 3, 14, 'F');
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('ASSET DETAILS', 20, y + 9);

  y += 16;

  autoTable(doc, {
    startY: y,
    head: [['Field', 'Details']],
    body: [
      ['Asset Code',     asset.code        || '—'],
      ['Device Model',   asset.model       || '—'],
      ['Operating System', asset.os        || '—'],
      ['Processor (CPU)', asset.cpu        || '—'],
      ['Memory (RAM)',   asset.ram         || '—'],
      ['Storage (SSD)',  asset.ssd         || '—'],
      ['Storage (HDD)',  asset.hdd         || '—'],
      ['MAC Address',    asset.mac         || '—'],
      ['Monitor',        asset.monitor     || '—'],
      ['Location',       asset.location    || '—'],
      ['Status',         asset.status      || '—'],
    ],
    headStyles: {
      fillColor: ORANGE,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: DARK,
      cellPadding: 3.5,
    },
    alternateRowStyles: { fillColor: LIGHT },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 55, textColor: GRAY },
      1: { cellWidth: 'auto' },
    },
    margin: { left: 14, right: 14 },
    tableLineColor: [226, 232, 240],
    tableLineWidth: 0.2,
  });

  y = doc.lastAutoTable.finalY + 10;

  /* ================================================================ */
  /* TERMS & CONDITIONS                                                */
  /* ================================================================ */

  // Ensure T&C doesn't overflow — add new page if needed
  if (y > 200) {
    doc.addPage();
    y = 20;
  }

  // Section header
  doc.setFillColor(...ORANGE);
  doc.rect(14, y, 3, 14, 'F');
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TERMS & CONDITIONS OF USAGE', 20, y + 9);

  y += 18;

  const terms = [
    '1. The employee acknowledges receipt of the above-listed IT asset(s) in fully working condition.',
    '2. The asset must be used solely for official company purposes and in accordance with IT policies.',
    '3. The employee is responsible for the safe custody and proper use of the assigned asset at all times.',
    '4. Any damage, loss, or theft must be reported to the IT Department within 24 hours of occurrence.',
    '5. Unauthorized modifications, software installation, or hardware changes are strictly prohibited.',
    '6. The asset remains the property of Pro Pyramakerz Global and must be returned upon request.',
    '7. Upon resignation or termination, the asset must be returned in its original condition.',
    '8. Non-compliance with these terms may result in disciplinary action or financial liability.',
  ];

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GRAY);

  terms.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, W - 28);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 5 + 1;
  });

  /* ================================================================ */
  /* SIGNATURE LINES                                                   */
  /* ================================================================ */
  y += 6;

  if (y > 250) {
    doc.addPage();
    y = 20;
  }

  const sigW  = (W - 42) / 2; // width of each signature block (two side by side with gap)
  const sigGap = 14;
  const leftX  = 14;
  const rightX = 14 + sigW + sigGap;

  // Left signature block — IT Admin
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(leftX, y, sigW, 36, 2, 2, 'FD');

  doc.setFillColor(...ORANGE);
  doc.rect(leftX, y, sigW, 5, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('IT ADMINISTRATOR SIGNATURE', leftX + sigW / 2, y + 3.5, { align: 'center' });

  // Signature line
  doc.setDrawColor(...ORANGE);
  doc.setLineWidth(0.5);
  doc.line(leftX + 8, y + 22, leftX + sigW - 8, y + 22);

  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Signature', leftX + sigW / 2, y + 26, { align: 'center' });
  doc.text('__________________', leftX + 8, y + 32);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.text('Name & Date', leftX + 8, y + 36);

  // Right signature block — Employee
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(rightX, y, sigW, 36, 2, 2, 'FD');

  doc.setFillColor(...DARK);
  doc.rect(rightX, y, sigW, 5, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('EMPLOYEE SIGNATURE', rightX + sigW / 2, y + 3.5, { align: 'center' });

  // Signature line
  doc.setDrawColor(...DARK);
  doc.setLineWidth(0.5);
  doc.line(rightX + 8, y + 22, rightX + sigW - 8, y + 22);

  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Signature', rightX + sigW / 2, y + 26, { align: 'center' });
  doc.text('__________________', rightX + 8, y + 32);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.text('Name & Date', rightX + 8, y + 36);

  /* ================================================================ */
  /* FOOTER                                                            */
  /* ================================================================ */
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageH = doc.internal.pageSize.getHeight();
    const pageW = doc.internal.pageSize.getWidth();

    // Footer line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(14, pageH - 12, pageW - 14, pageH - 12);

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...GRAY);
    doc.text('Pro Pyramakerz Global — Confidential IT Document', 14, pageH - 7);
    doc.text(`Page ${i} of ${pageCount}  |  Doc: ${docNo}`, pageW - 14, pageH - 7, { align: 'right' });
  }
  doc.save(`Handover_Receipt_${asset.code || 'Asset'}_${now.toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`);
};

/* ================================================================== */
/*  generateAcademyPDF — HTML-based print report                       */
/*  Matches the "Technical Inspection Report" design template exactly  */
/*  Usage: generateAcademyPDF(schools) where schools = [{ school, assets, stats }] */
/* ================================================================== */
export const generateAcademyPDF = (schools) => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  /* ── Helpers ── */
  const statusRemarkClass = (status) => {
    if (!status) return 'remark-ok';
    const s = status.toLowerCase();
    if (s.includes('broken') || s.includes('dead') || s.includes('fail')) return 'remark-err';
    if (s.includes('maint') || s.includes('under') || s.includes('damage')) return 'remark-warn';
    if (s.includes('active')) return 'remark-ok';
    return 'remark-ok';
  };

  const statusRemarkText = (asset) => {
    const s = (asset.status || '').toLowerCase();
    if (s.includes('active')) return 'No issues noted';
    if (s.includes('stock')) return 'In stock';
    if (asset.status) return asset.status;
    return 'No issues noted';
  };

  const specTag = (val, warn = false) => {
    if (!val) return '<span style="color:#94a3b8">—</span>';
    const cls = warn ? 'spec-tag spec-tag-warn' : 'spec-tag';
    return `<span class="${cls}">${val}</span>`;
  };

  const isWarnRAM = (ram) => ram && ram.toLowerCase().includes('ddr3');

  /* ── Build school sections ── */
  const schoolSections = schools.map((sc, idx) => {
    const rows = sc.assets.map((a, i) => {
      const remarkClass = statusRemarkClass(a.status);
      const remarkText = statusRemarkText(a);
      const rowBg =
        remarkClass === 'remark-err' ? 'background-color:#fef2f2;' :
        remarkClass === 'remark-warn' ? 'background-color:#fffbeb;' : '';

      return `
        <tr style="${rowBg}">
          <td style="text-align:center;color:#94a3b8;font-weight:700;">${i + 1}</td>
          <td class="device-code">${a.code || '—'}</td>
          <td style="font-weight:600;">${a.model || '—'}</td>
          <td>${specTag(a.cpu)}</td>
          <td>${specTag(a.ram, isWarnRAM(a.ram))}</td>
          <td>${specTag(a.ssd || a.hdd)}</td>
          <td>${a.monitor || '—'}</td>
          <td>${a.vega ? specTag(a.vega) : '<span style="color:#94a3b8;font-style:italic;">—</span>'}</td>
          <td>${a.os ? `<span class="spec-tag" style="font-size:11px;">${a.os}</span>` : '<span style="color:#94a3b8">—</span>'}</td>
          <td class="remark-text ${remarkClass}">${remarkText}</td>
        </tr>`;
    }).join('');

    const pageBreak = idx > 0 ? '<div class="page-break"></div>' : '';

    return `
      ${pageBreak}
      <section class="school-card">
        <h2 class="school-header">
          <i class="fas fa-laptop-code" style="color:var(--primary);"></i>
          ${sc.school}
          <span style="margin-left:auto;font-size:13px;font-weight:500;color:var(--text-muted);">
            ${sc.stats.total} Devices &nbsp;·&nbsp;
            <span style="color:#16a34a;">${sc.stats.active} Active</span>
            ${sc.stats.maintenance > 0 ? `&nbsp;·&nbsp;<span style="color:#d97706;">${sc.stats.maintenance} Maint.</span>` : ''}
            ${sc.stats.broken > 0 ? `&nbsp;·&nbsp;<span style="color:#b91c1c;">${sc.stats.broken} Issues</span>` : ''}
          </span>
        </h2>
        <div class="table-section">
          <table>
            <thead>
              <tr>
                <th style="width:40px;text-align:center;">#</th>
                <th>Device Code</th>
                <th>Model</th>
                <th>CPU</th>
                <th>RAM</th>
                <th>Storage</th>
                <th>Display</th>
                <th>VEGA</th>
                <th>OS</th>
                <th>Inspection Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      </section>`;
  }).join('');

  /* ── Full HTML document ── */
  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Technology Assets Inspection Report | Pyramakerz</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    :root {
      --primary: #f37021;
      --secondary: #1e293b;
      --bg-body: #f4f7f9;
      --bg-card: #ffffff;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --border: #e2e8f0;
      --shadow: 0 4px 20px rgba(0,0,0,0.04);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg-body);
      color: var(--text-main);
      padding: 20px;
      font-size: 14px;
      font-family: 'Inter', sans-serif;
    }
    .report-wrapper {
      max-width: 1250px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 25px;
    }
    /* Export button */
    .export-section { display: flex; justify-content: flex-end; margin-bottom: -15px; }
    .export-btn {
      background-color: var(--secondary);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .export-btn:hover { background-color: #0f172a; transform: translateY(-1px); }
    /* Header */
    .main-header {
      background: var(--bg-card);
      border-radius: 12px;
      box-shadow: var(--shadow);
      border-top: 8px solid var(--primary);
      padding: 30px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header-logo img { height: 55px; object-fit: contain; }
    .header-title {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
    }
    .header-title h1 { font-size: 24px; font-weight: 800; color: var(--secondary); margin: 0; letter-spacing: -0.5px; }
    .header-title p { color: var(--primary); font-weight: 700; margin: 0; font-size: 16px; }
    /* School card */
    .school-card {
      background: var(--bg-card);
      border-radius: 12px;
      box-shadow: var(--shadow);
      overflow: hidden;
      border: 1px solid var(--border);
    }
    .school-header {
      background-color: #f8fafc;
      padding: 20px 40px;
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      color: var(--secondary);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    /* Table */
    .table-section { padding: 15px 40px 30px 40px; overflow-x: auto; }
    table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    th {
      background-color: var(--secondary);
      color: #ffffff;
      padding: 16px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-align: left;
    }
    td { padding: 14px 16px; border-bottom: 1px solid var(--border); font-size: 13px; color: #334155; vertical-align: middle; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background-color: #f8fafc; }
    .device-code { color: var(--primary); font-weight: 800; font-family: monospace; font-size: 14px; }
    .spec-tag {
      background: #f1f5f9; border: 1px solid #e2e8f0; padding: 4px 8px; border-radius: 6px;
      font-size: 12px; font-family: monospace; font-weight: 600; color: var(--secondary); display: inline-block;
    }
    .spec-tag-warn { background: #fff7ed; border: 1px solid #fed7aa; color: #c2410c; }
    .remark-text { font-size: 13px; font-weight: 500; }
    .remark-ok { color: #94a3b8; font-style: italic; }
    .remark-warn { color: #b45309; font-weight: 700; }
    .remark-err { color: #b91c1c; font-weight: 700; }
    /* Footer sign-off */
    .footer-container { display: flex; flex-direction: column; gap: 15px; margin-top: 10px; }
    .signoff-section {
      background: var(--bg-card); border-radius: 12px; padding: 25px;
      text-align: center; box-shadow: var(--shadow); border: 1px solid var(--border);
    }
    .signoff-section p.auth { color: var(--text-muted); margin: 0 0 5px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
    .signoff-section .inspector-name { font-size: 20px; font-weight: 800; color: var(--secondary); margin: 0; }
    .signoff-section .inspector-title { font-size: 13px; color: var(--primary); font-weight: 600; margin-top: 4px; }
    /* Page break */
    .page-break { page-break-before: always; }
    /* Print */
    @media print {
      @page { size: A4 portrait; margin: 8mm; }
      body { background: white; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .export-section { display: none !important; }
      .report-wrapper { gap: 15px; }
      .main-header { border-top: 6px solid var(--primary); box-shadow: none; border: 1px solid #e2e8f0; padding: 15px 25px; }
      .header-logo img { height: 40px; }
      .school-card { box-shadow: none; border: 1px solid #e2e8f0; page-break-inside: avoid; break-inside: avoid; }
      .school-header { padding: 10px 20px; font-size: 16px; }
      .table-section { padding: 10px 20px 15px 20px; }
      th { background-color: #1e293b !important; color: #fff !important; padding: 8px; font-size: 11px; }
      td { padding: 6px 8px; font-size: 11px; }
      .spec-tag { font-size: 10px; padding: 2px 6px; }
      tr { page-break-inside: avoid; break-inside: avoid; }
    }
  </style>
</head>
<body>
<div class="report-wrapper">

  <div class="export-section">
    <button class="export-btn" onclick="window.print()">
      <i class="fas fa-file-pdf"></i> Export to PDF / Print
    </button>
  </div>

  <header class="main-header">
    <div class="header-logo">
      <img src="https://www.pyramakerz.com/assets/img/logo-orange.png" alt="Pyramakerz">
    </div>
    <div class="header-title">
      <h1>Technology Assets Inspection &amp; Verification Report</h1>
      <p>${schools.map(s => s.school).join(' · ')}</p>
      <p style="font-size:13px;color:var(--text-muted);font-weight:500;">${dateStr}</p>
    </div>
  </header>

  ${schoolSections}

  <div class="footer-container">
    <div class="signoff-section">
      <p class="auth">Technical Assessment Conducted By</p>
      <h3 class="inspector-name">Eng. Mohamed Mabrouk</h3>
      <div class="inspector-title">IT Specialist | Pro Pyramakerz Global &copy; 2026</div>
    </div>
  </div>

</div>
</body>
</html>`;

  /* ── Open in new window and trigger print ── */
  const win = window.open('', '_blank', 'width=1300,height=900');
  if (!win) {
    alert('Please allow pop-ups for this site to generate the report.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
};
