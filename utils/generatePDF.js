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
/* ================================================================== */
export const generateTransferPDF = (asset, transferDetails = {}) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const H = 297;
  const now = new Date();
  
  // Format Date and Time
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const docNo = `TRF-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  /* ---- COLORS ---- */
  const ORANGE = [234, 88, 12];
  const DARK   = [15, 23, 42];
  const GRAY   = [100, 116, 139];
  const LIGHT  = [248, 250, 252];
  const WHITE  = [255, 255, 255];
  const BORDER = [226, 232, 240];

  /* ------------------------------------------------------------------ */
  /* WATERMARK (Background)                                             */
  /* ------------------------------------------------------------------ */
  doc.setTextColor(245, 247, 250); // Very faint gray
  doc.setFontSize(60);
  doc.setFont('helvetica', 'bold');
  doc.text('INTERNAL TRANSFER', W / 2, H / 2 - 15, { align: 'center', angle: 45 });
  doc.text('PRO PYRAMAKERZ', W / 2, H / 2 + 15, { align: 'center', angle: 45 });

  /* ------------------------------------------------------------------ */
  /* HEADER (Dark Theme)                                                */
  /* ------------------------------------------------------------------ */
  doc.setFillColor(...DARK);
  doc.rect(0, 0, W, 40, 'F');
  
  // Orange accent line
  doc.setFillColor(...ORANGE);
  doc.rect(0, 40, W, 2, 'F');

  // Company Name
  doc.setTextColor(...WHITE);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('PYRAMAKERZ', 15, 20);

  // Subtitle
  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Global IT Infrastructure & Asset Management', 15, 26);
  doc.text('www.pyramakerz.com', 15, 31);

  // Right Side Header (Doc Info)
  doc.setTextColor(...WHITE);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('ASSET TRANSFER', W - 15, 20, { align: 'right' });
  doc.text('RECEIPT', W - 15, 26, { align: 'right' });

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Doc Ref: ${docNo}`, W - 15, 33, { align: 'right' });
  doc.text(`Date: ${dateStr} ${timeStr}`, W - 15, 38, { align: 'right' });

  let y = 52;

  /* ------------------------------------------------------------------ */
  /* TRANSFER ROUTE CARDS (From -> To)                                  */
  /* ------------------------------------------------------------------ */
  const cardW = (W - 35) / 2;
  
  // "FROM" Card
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(15, y, cardW, 35, 3, 3, 'FD');
  
  doc.setFillColor(...ORANGE);
  doc.roundedRect(15, y, cardW, 8, 3, 3, 'F');
  // fix bottom corners of header to be square
  doc.rect(15, y + 5, cardW, 3, 'F'); 
  
  doc.setTextColor(...WHITE);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('ISSUING ORIGIN (FROM)', 15 + cardW / 2, y + 5.5, { align: 'center' });

  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.text('Branch / Location', 20, y + 15);
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.text(transferDetails.fromLocation || 'N/A', 20, y + 20);
  
  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.text('Responsible Employee', 20, y + 27);
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.text(transferDetails.fromEmployee || 'Stock', 20, y + 32);

  // "TO" Card
  const toX = 15 + cardW + 5;
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(toX, y, cardW, 35, 3, 3, 'FD');
  
  doc.setFillColor(...DARK);
  doc.roundedRect(toX, y, cardW, 8, 3, 3, 'F');
  doc.rect(toX, y + 5, cardW, 3, 'F'); 

  doc.setTextColor(...WHITE);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('DESTINATION (TO)', toX + cardW / 2, y + 5.5, { align: 'center' });

  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.text('Branch / Location', toX + 5, y + 15);
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.text(transferDetails.toLocation || 'N/A', toX + 5, y + 20);
  
  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.text('Responsible Employee', toX + 5, y + 27);
  doc.setTextColor(...DARK);
  doc.setFontSize(10);
  doc.text(transferDetails.toEmployee || 'Stock', toX + 5, y + 32);

  y += 45;

  /* ------------------------------------------------------------------ */
  /* ASSET SPECIFICATIONS                                              */
  /* ------------------------------------------------------------------ */
  doc.setTextColor(...DARK);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Asset Specifications', 15, y);
  
  doc.setDrawColor(...ORANGE);
  doc.setLineWidth(0.7);
  doc.line(15, y + 2, 25, y + 2);
  
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [['Specification', 'Details']],
    body: [
      ['Asset Code (ID)',     asset.code        || '—'],
      ['Device Model',   asset.model       || '—'],
      ['Processor (CPU)', asset.cpu        || '—'],
      ['Memory (RAM)',   asset.ram         || '—'],
      ['Storage Space', `${asset.ssd || ''} ${asset.hdd || ''}`.trim() || '—'],
      ['Operating System', asset.os        || '—'],
      ['MAC Address',    asset.mac         || '—'],
      ['Status Before Transfer', asset.status || '—'],
    ],
    headStyles: {
      fillColor: DARK,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: DARK,
      cellPadding: 4,
    },
    alternateRowStyles: { fillColor: LIGHT },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 60, textColor: GRAY },
      1: { cellWidth: 'auto' },
    },
    margin: { left: 15, right: 15 },
    tableLineColor: BORDER,
    tableLineWidth: 0.1,
  });

  y = doc.lastAutoTable.finalY + 15;

  /* ------------------------------------------------------------------ */
  /* TRANSFER PROTOCOL (T&C)                                           */
  /* ------------------------------------------------------------------ */
  if (y > 200) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(...DARK);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Transfer Protocol & Agreement', 15, y);
  
  doc.setDrawColor(...ORANGE);
  doc.setLineWidth(0.7);
  doc.line(15, y + 2, 25, y + 2);
  
  y += 8;

  const terms = [
    '• The receiving party assumes full custody and responsibility for the asset listed above upon signing.',
    '• The asset must be inspected upon arrival; any transit damages must be reported to IT within 24 hours.',
    '• This document invalidates any previous custody receipts for the specified asset code.',
    '• Unauthorized modifications or dismantling of the asset are strictly prohibited under company policy.',
  ];

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105); // slate-600

  terms.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, W - 30);
    doc.text(wrapped, 15, y);
    y += wrapped.length * 5 + 2;
  });

  y += 10;

  /* ------------------------------------------------------------------ */
  /* AUTHORIZATION SIGNATURES                                          */
  /* ------------------------------------------------------------------ */
  if (y > 230) {
    doc.addPage();
    y = 20;
  }

  doc.setFillColor(...LIGHT);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(15, y, W - 30, 45, 3, 3, 'FD');

  const sigBlockW = (W - 40) / 3;

  // 1. IT Admin (Authorizer)
  let sigX = 20;
  doc.setTextColor(...DARK);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('AUTHORIZED BY (IT)', sigX, y + 8);
  
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.5);
  doc.line(sigX, y + 30, sigX + sigBlockW - 10, y + 30);
  
  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Signature & Date', sigX, y + 35);

  // 2. Sender
  sigX += sigBlockW;
  doc.setTextColor(...DARK);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('ISSUING PARTY', sigX, y + 8);
  
  doc.setDrawColor(203, 213, 225);
  doc.line(sigX, y + 30, sigX + sigBlockW - 10, y + 30);
  
  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Signature & Date', sigX, y + 35);

  // 3. Receiver
  sigX += sigBlockW;
  doc.setTextColor(...DARK);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('RECEIVING PARTY', sigX, y + 8);
  
  doc.setDrawColor(203, 213, 225);
  doc.line(sigX, y + 30, sigX + sigBlockW - 10, y + 30);
  
  doc.setTextColor(...GRAY);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Signature & Date', sigX, y + 35);

  /* ------------------------------------------------------------------ */
  /* FOOTER                                                             */
  /* ------------------------------------------------------------------ */
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const pageH = doc.internal.pageSize.getHeight();
    const pageW = doc.internal.pageSize.getWidth();

    doc.setFillColor(...ORANGE);
    doc.rect(0, pageH - 5, pageW, 5, 'F');

    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...WHITE);
    doc.text('PRO PYRAMAKERZ GLOBAL', 15, pageH - 1.5);
    
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${i} of ${pageCount}  •  ${docNo}`, pageW - 15, pageH - 1.5, { align: 'right' });
  }

  doc.save(`Transfer_Receipt_${asset.code || 'Asset'}_${now.toLocaleDateString('en-GB').replace(/\//g, '-')}.pdf`);
};
