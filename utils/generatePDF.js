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
/*  generateTransferPDF — IT Asset Transfer Receipt                     */
/*  Usage: generateTransferPDF(asset, transferDetails)                  */
/* ================================================================== */
export const generateTransferPDF = (asset, transferDetails = {}) => {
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
  doc.text('IT ASSET TRANSFER RECEIPT', W / 2, 41, { align: 'center' });

  /* ================================================================ */
  /* DOCUMENT NUMBER                                                   */
  /* ================================================================ */
  let y = 52;
  const docNo = `PPG-TR-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${asset.code || 'XXXX'}`;
  doc.setTextColor(...GRAY);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Document No: ${docNo}`, W - 14, y, { align: 'right' });

  /* ================================================================ */
  /* TRANSFER DETAILS BOX                                              */
  /* ================================================================ */
  y += 6;

  // Section header
  doc.setFillColor(...ORANGE);
  doc.rect(14, y, 3, 14, 'F');
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TRANSFER DETAILS', 20, y + 9);

  // Box
  y += 16;
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, W - 28, 28, 3, 3, 'FD');

  // Row 1
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...GRAY);
  doc.text('FROM LOCATION', 20, y + 8);
  doc.text('TO LOCATION', 110, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.setFontSize(9);
  doc.text(transferDetails.fromLocation || 'N/A', 20, y + 15);
  doc.text(transferDetails.toLocation || 'N/A', 110, y + 15);

  // Separator line
  doc.setDrawColor(226, 232, 240);
  doc.line(20, y + 19, W - 20, y + 19);

  // Row 2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAY);
  doc.text('FROM EMPLOYEE', 20, y + 24);
  doc.text('TO EMPLOYEE', 110, y + 24);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...DARK);
  doc.setFontSize(9);
  doc.text(transferDetails.fromEmployee || 'Stock', 20, y + 29.5);
  doc.text(transferDetails.toEmployee || 'Stock', 110, y + 29.5);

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
      ['Storage (SSD/HDD)', `${asset.ssd || ''} ${asset.hdd || ''}`.trim() || '—'],
      ['MAC Address',    asset.mac         || '—'],
      ['Monitor',        asset.monitor     || '—'],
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
  /* TERMS OF TRANSFER                                                 */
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
  doc.text('TERMS OF TRANSFER', 20, y + 9);

  y += 18;

  const terms = [
    '1. This document serves as proof of transfer of the above-listed IT asset between locations.',
    '2. The receiving party acknowledges receipt of the asset in the condition stated.',
    '3. Any discrepancies must be reported to the IT Department immediately.',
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

  // Left signature block — Issuing Party
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(leftX, y, sigW, 36, 2, 2, 'FD');

  doc.setFillColor(...ORANGE);
  doc.rect(leftX, y, sigW, 5, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ISSUING PARTY (FROM)', leftX + sigW / 2, y + 3.5, { align: 'center' });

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

  // Right signature block — Receiving Party
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(rightX, y, sigW, 36, 2, 2, 'FD');

  doc.setFillColor(...DARK);
  doc.rect(rightX, y, sigW, 5, 'F');
  doc.setTextColor(...WHITE);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('RECEIVING PARTY (TO)', rightX + sigW / 2, y + 3.5, { align: 'center' });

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

  doc.save(`Transfer_Receipt_${asset.code || 'Asset'}_${now.toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`);
};
