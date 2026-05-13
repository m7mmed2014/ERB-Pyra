import { useState, useRef } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]';
import { Printer, Plus, Trash2, Download, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session) {
    return { redirect: { destination: '/login', permanent: false } };
  }
  return { props: { user: session.user } };
}

const EMPTY_ROW = {
  name: '',
  qty: '',
  model: '',
  serial: '',
  specs: '',
  condition: 'جديد',
};

export default function CustodyReceipt({ user }) {
  const [receiptNo, setReceiptNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [empCode, setEmpCode] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  });
  const [rows, setRows] = useState([{ ...EMPTY_ROW }, { ...EMPTY_ROW }, { ...EMPTY_ROW }]);
  const printRef = useRef(null);

  const addRow = () => setRows((r) => [...r, { ...EMPTY_ROW }]);
  const removeRow = (i) => setRows((r) => r.filter((_, idx) => idx !== i));
  const updateRow = (i, field, val) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: val } : row)));

  const handlePrint = () => window.print();

  return (
    <>
      <Head>
        <title>إقرار استلام عهدة — Pro Pyramakerz Global</title>
        <meta name="description" content="إقرار استلام عهدة رسمي — شركة برو بيراميكرز جلوبال" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </Head>

      {/* ═══════════════ SCREEN CONTROLS (hidden on print) ═══════════════ */}
      <div className="no-print screen-controls">
        <div className="controls-header">
          <Link href="/" className="back-btn">
            <ArrowRight size={16} />
            العودة للداشبورد
          </Link>
          <h1 className="controls-title">إقرار استلام عهدة</h1>
          <button className="print-btn" onClick={handlePrint}>
            <Printer size={18} />
            طباعة / تصدير PDF
          </button>
        </div>

        {/* receipt meta */}
        <div className="meta-panel">
          <div className="meta-fields">
            <div className="field-group">
              <label>رقم الإقرار</label>
              <input value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} placeholder="مثال: 2024-001" />
            </div>
            <div className="field-group">
              <label>الاسم الكامل</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="اسم الموظف" />
            </div>
            <div className="field-group">
              <label>الكود الوظيفي</label>
              <input value={empCode} onChange={(e) => setEmpCode(e.target.value)} placeholder="EMP-001" />
            </div>
            <div className="field-group">
              <label>تاريخ الاستلام</label>
              <input value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
        </div>

        {/* rows editor */}
        <div className="rows-panel">
          <div className="rows-header">
            <span>بنود العهدة</span>
            <button className="add-row-btn" onClick={addRow}>
              <Plus size={14} />
              إضافة صنف
            </button>
          </div>
          <div className="rows-editor">
            {rows.map((row, i) => (
              <div className="row-card" key={i}>
                <span className="row-num">{i + 1}</span>
                <input className="ri" placeholder="اسم الصنف" value={row.name} onChange={(e) => updateRow(i, 'name', e.target.value)} />
                <input className="ri ri-sm" placeholder="الكمية" value={row.qty} onChange={(e) => updateRow(i, 'qty', e.target.value)} />
                <input className="ri" placeholder="النوع / الموديل" value={row.model} onChange={(e) => updateRow(i, 'model', e.target.value)} />
                <input className="ri" placeholder="السريال" value={row.serial} onChange={(e) => updateRow(i, 'serial', e.target.value)} />
                <input className="ri ri-lg" placeholder="المواصفات" value={row.specs} onChange={(e) => updateRow(i, 'specs', e.target.value)} />
                <select className="ri ri-sm" value={row.condition} onChange={(e) => updateRow(i, 'condition', e.target.value)}>
                  <option value="جديد">جديد</option>
                  <option value="مستعمل">مستعمل</option>
                </select>
                {rows.length > 1 && (
                  <button className="del-row" onClick={() => removeRow(i)}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════ PRINTABLE RECEIPT ═══════════════ */}
      <div className="print-page" ref={printRef} dir="rtl">
        {/* watermark */}
        <div className="watermark" aria-hidden="true">
          <img src="/logo-icon.png" alt="" />
        </div>

        {/* ─── HEADER ─── */}
        <div className="doc-header">
          <div className="logo-wrap">
            <img src="/logo-pyra-print.png" alt="Pro Pyramakerz Global" className="logo-full" />
          </div>
          <div className="header-divider" />
          <div className="receipt-title-block">
            <h1 className="receipt-title">إقرار استلام عهدة</h1>
            <div className="receipt-no">
              رقم الإقرار&nbsp;:{' '}
              <span className="receipt-no-val">( {receiptNo || '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'} )</span>
            </div>
          </div>
        </div>

        {/* ─── EMPLOYEE INFO ─── */}
        <div className="emp-info-section">
          <div className="emp-row">
            <span className="emp-label">الاسم الكامل&nbsp;:&nbsp;</span>
            <span className="emp-val">{fullName}</span>
            <span className="spacer" />
            <span className="emp-label">الكود الوظيفي&nbsp;:&nbsp;</span>
            <span className="emp-val">{empCode}</span>
          </div>
        </div>

        {/* ─── PREAMBLE ─── */}
        <div className="preamble">
          <p>
            أقر وأتعهد بموجب هذا الإقرار بأنني قد استلمت بتاريخ اليوم الموافق&nbsp;
            <strong className="date-inline">{date}</strong>
          </p>
          <p className="company-line">من شركة&nbsp;<strong>برو بيراميكرز جلوبال إتش إيه دي</strong></p>
          <p>العهدة التالية وهي بحالة جيدة وصالحة للاستخدام وتفاصيلها كالتالي&nbsp;:</p>
        </div>

        {/* ─── ITEMS TABLE ─── */}
        <table className="items-table">
          <thead>
            <tr>
              <th className="col-num">م</th>
              <th>اسم الصنف</th>
              <th className="col-sm">الكمية</th>
              <th>النوع / الموديل</th>
              <th>السريال</th>
              <th className="col-lg">المواصفات</th>
              <th className="col-sm">الحالة<br />(جديد / مستعمل)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? 'row-even' : 'row-odd'}>
                <td className="col-num td-center">{i + 1}</td>
                <td>{row.name}</td>
                <td className="td-center">{row.qty}</td>
                <td>{row.model}</td>
                <td className="td-mono">{row.serial}</td>
                <td>{row.specs}</td>
                <td className="td-center">{row.condition}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ─── OBLIGATIONS ─── */}
        <div className="obligations-section">
          <h2 className="obligations-title">أتعهد أنا المستلم بما يلي</h2>
          <ol className="obligations-list">
            <li>أتعهد بالمحافظة التامة على العهدة المذكورة أعلاه، وصيانتها، وعدم تعريضها للتلف أو الفقدان أو السرقة، واستخدامها بعناية فائقة.</li>
            <li>أتعهد باستخدام العهدة للأغراض المخصصة لها فقط، والتي تتعلق بطبيعة عملي / المهمة الموكلة إلي، وعدم استخدامها لأغراض شخصية أو غير مصرح بها.</li>
            <li>أتعهد بعدم التصرف في العهدة بأي شكل من الأشكال، سواء بالبيع أو الإيجار أو الرهن أو الإعارة أو التنازل عنها لأي طرف آخر، إلا بموافقة كتابية مسبقة من الجهة المسلمة للعهدة.</li>
            <li>أتحمل المسؤولية القانونية والجنائية والمدنية الكاملة عن العهدة منذ لحظة استلامها وحتى تسليمها للجهة المسلمة، بما في ذلك مسؤولية أي تلف أو فقدان أو سرقة أو سوء استخدام يلحق بها.</li>
            <li>أتعهد بإعادة العهدة إلى الجهة المسلمة فور طلبها، أو عند انتهاء الغرض من استخدامها، أو عند انتهاء علاقة العمل / التعاقد، أو عند تركي للعمل لأي سبب من الأسباب، وذلك بنفس الحالة التي استلمتها بها، مع مراعاة الاستهلاك الطبيعي الناتج عن الاستخدام المشروع.</li>
            <li>في حالة تلف العهدة أو فقدانها أو سرقتها أو عدم إعادتها لأي سبب، أتعهد بتعويض الجهة المسلمة بقيمتها السوقية أو قيمة إصلاحها، أيهما أعلى، بالإضافة إلى أي أضرار أخرى قد تلحق بالجهة نتيجة لذلك.</li>
            <li>أوافق على أن تقوم الجهة المسلمة بمراجعة وجرد العهدة في أي وقت تراه مناسبًا، وأتعهد بتقديم العهدة للمراجعة فوراً.</li>
          </ol>
        </div>

        {/* ─── LEGAL NOTE ─── */}
        <div className="legal-note">
          يُعتبر هذا الإقرار سندًا قانونيًا ملزمًا، ويجوز للجهة المسلمة للعهدة اتخاذ كافة الإجراءات القانونية اللازمة في حالة الإخلال بأي من التعهدات المذكورة أعلاه، وذلك وفقًا لأحكام القانون المصري.
        </div>

        {/* ─── SIGNATURES ─── */}
        <div className="signatures-section">
          <div className="sig-block">
            <div className="sig-title">توقيع المستلم</div>
            <div className="sig-detail">
              <span className="sig-label">الاسم&nbsp;:</span>
              <span className="sig-val">{fullName}</span>
            </div>
            <div className="sig-detail">
              <span className="sig-label">التوقيع&nbsp;:</span>
              <span className="sig-line" />
            </div>
          </div>

          <div className="sig-block sig-block-center">
            <div className="sig-title">توقيع رئيس فريق تكنولوجيا المعلومات</div>
            <div className="sig-detail">
              <span className="sig-label">الاسم&nbsp;:</span>
              <span className="sig-line" />
            </div>
            <div className="sig-detail">
              <span className="sig-label">التوقيع&nbsp;:</span>
              <span className="sig-line" />
            </div>
          </div>

          <div className="sig-block">
            <div className="sig-title">توقيع المسلم</div>
            <div className="sig-detail">
              <span className="sig-label">الاسم&nbsp;:</span>
              <span className="sig-line" />
            </div>
            <div className="sig-detail">
              <span className="sig-label">التوقيع&nbsp;:</span>
              <span className="sig-line" />
            </div>
            <div className="sig-detail">
              <span className="sig-label">الرقم القومي&nbsp;:</span>
              <span className="sig-line" />
            </div>
          </div>
        </div>

        {/* ─── FOOTER ─── */}
        <div className="doc-footer">
          <div className="footer-logo">
            <img src="/logo-icon-sm.png" alt="Pyramakerz" />
          </div>
          <div className="footer-text">Pro Pyramakerz Global — وحدة تكنولوجيا المعلومات</div>
          <div className="footer-date">{new Date().getFullYear()}</div>
        </div>
      </div>

      <style jsx global>{`
        /* ───── FONT ───── */
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Cairo', 'Segoe UI', sans-serif; background: #f0f4f8; }

        /* ───── SCREEN CONTROLS ───── */
        .screen-controls {
          max-width: 1100px;
          margin: 0 auto;
          padding: 28px 24px 0;
          direction: rtl;
        }
        .controls-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
          gap: 16px;
          flex-wrap: wrap;
        }
        .controls-title {
          font-size: 1.5rem;
          font-weight: 900;
          color: #1e293b;
          letter-spacing: -0.5px;
        }
        .back-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 18px;
          background: white;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s;
          direction: rtl;
        }
        .back-btn:hover { background: #f8fafc; color: #334155; border-color: #cbd5e1; }
        .print-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 26px;
          background: linear-gradient(135deg, #ea580c, #f97316);
          color: white;
          border: none;
          border-radius: 14px;
          font-family: 'Cairo', sans-serif;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(249, 115, 22, 0.35);
          transition: all 0.2s;
          direction: rtl;
        }
        .print-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(249, 115, 22, 0.45); }

        /* meta panel */
        .meta-panel {
          background: white;
          border-radius: 20px;
          padding: 24px 28px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          border: 1.5px solid #f1f5f9;
          margin-bottom: 16px;
        }
        .meta-fields {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 16px;
          direction: rtl;
        }
        .field-group { display: flex; flex-direction: column; gap: 6px; }
        .field-group label {
          font-size: 11px;
          font-weight: 800;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        .field-group input {
          padding: 10px 14px;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-family: 'Cairo', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
          direction: rtl;
          transition: border-color 0.2s;
          outline: none;
          background: #f8fafc;
        }
        .field-group input:focus { border-color: #f97316; background: white; }

        /* rows panel */
        .rows-panel {
          background: white;
          border-radius: 20px;
          padding: 24px 28px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          border: 1.5px solid #f1f5f9;
          margin-bottom: 40px;
          direction: rtl;
        }
        .rows-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
          font-size: 15px;
          font-weight: 900;
          color: #1e293b;
        }
        .add-row-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 16px;
          background: #fff7ed;
          border: 1.5px solid #fed7aa;
          border-radius: 10px;
          color: #ea580c;
          font-family: 'Cairo', sans-serif;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s;
        }
        .add-row-btn:hover { background: #ffedd5; }
        .rows-editor { display: flex; flex-direction: column; gap: 10px; }
        .row-card {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f8fafc;
          border-radius: 14px;
          padding: 10px 14px;
          border: 1.5px solid #f1f5f9;
          flex-wrap: wrap;
        }
        .row-num {
          min-width: 28px;
          height: 28px;
          background: linear-gradient(135deg, #ea580c, #f97316);
          color: white;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ri {
          flex: 1;
          min-width: 100px;
          padding: 8px 12px;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-family: 'Cairo', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          direction: rtl;
          outline: none;
          background: white;
          transition: border-color 0.2s;
        }
        .ri:focus { border-color: #f97316; }
        .ri-sm { flex: 0 0 80px; min-width: 80px; }
        .ri-lg { flex: 2; min-width: 140px; }
        .del-row {
          padding: 7px;
          background: #fef2f2;
          border: none;
          border-radius: 8px;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.15s;
        }
        .del-row:hover { background: #fee2e2; }

        /* ═══════════════════════════════════════════════════════ */
        /* ───────────────── PRINT PAGE ─────────────────────── */
        /* ═══════════════════════════════════════════════════════ */
        .print-page {
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto 60px;
          background: white;
          padding: 14mm 16mm 12mm;
          position: relative;
          overflow: hidden;
          direction: rtl;
          box-shadow: 0 8px 40px rgba(0,0,0,0.12);
          border-radius: 4px;
        }

        /* watermark */
        .watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 320px;
          height: 320px;
          opacity: 0.04;
          pointer-events: none;
          z-index: 0;
        }
        .watermark img { width: 100%; height: 100%; object-fit: contain; }

        /* all inner content above watermark */
        .doc-header, .emp-info-section, .preamble, .items-table,
        .obligations-section, .legal-note, .signatures-section, .doc-footer {
          position: relative;
          z-index: 1;
        }

        /* ─── HEADER ─── */
        .doc-header {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 10px;
          padding-bottom: 12px;
          border-bottom: 3px solid #f97316;
        }
        .logo-wrap { flex-shrink: 0; }
        .logo-full { height: 52px; width: auto; object-fit: contain; }
        .header-divider {
          width: 2px;
          height: 52px;
          background: linear-gradient(to bottom, transparent, #f97316, transparent);
          flex-shrink: 0;
        }
        .receipt-title-block { flex: 1; direction: rtl; text-align: right; }
        .receipt-title {
          font-size: 22px;
          font-weight: 900;
          color: #1e293b;
          letter-spacing: -0.5px;
          line-height: 1.1;
        }
        .receipt-no {
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          margin-top: 4px;
          direction: rtl;
        }
        .receipt-no-val {
          color: #ea580c;
          font-weight: 900;
          font-size: 14px;
        }

        /* ─── EMP INFO ─── */
        .emp-info-section {
          background: linear-gradient(135deg, #fff7ed 0%, #fff 100%);
          border: 1.5px solid #fed7aa;
          border-radius: 10px;
          padding: 10px 16px;
          margin-bottom: 12px;
        }
        .emp-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          direction: rtl;
          font-size: 13px;
        }
        .emp-label { font-weight: 800; color: #ea580c; white-space: nowrap; }
        .emp-val {
          font-weight: 900;
          color: #1e293b;
          min-width: 120px;
          border-bottom: 1.5px solid #cbd5e1;
          padding-bottom: 1px;
        }
        .spacer { flex: 1; min-width: 20px; }

        /* ─── PREAMBLE ─── */
        .preamble {
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          line-height: 1.85;
          margin-bottom: 12px;
          padding: 10px 14px;
          background: #f8fafc;
          border-right: 3px solid #f97316;
          border-radius: 6px;
          direction: rtl;
        }
        .company-line { font-size: 13px; }
        .date-inline {
          color: #ea580c;
          font-weight: 900;
          font-size: 13px;
        }

        /* ─── TABLE ─── */
        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 14px;
          font-size: 11.5px;
          direction: rtl;
        }
        .items-table thead tr {
          background: linear-gradient(135deg, #ea580c, #f97316);
          color: white;
        }
        .items-table th {
          padding: 8px 6px;
          font-weight: 800;
          font-size: 11px;
          text-align: center;
          border: 1px solid #c2410c;
          letter-spacing: 0.2px;
          white-space: nowrap;
        }
        .items-table td {
          padding: 7px 8px;
          border: 1px solid #e2e8f0;
          font-weight: 600;
          color: #1e293b;
          vertical-align: middle;
          min-height: 30px;
          height: 30px;
        }
        .items-table .row-even { background: #ffffff; }
        .items-table .row-odd { background: #fafafa; }
        .col-num { width: 30px; }
        .col-sm { width: 72px; }
        .col-lg { min-width: 100px; }
        .td-center { text-align: center; }
        .td-mono { font-family: 'Courier New', monospace; font-size: 10.5px; }

        /* ─── OBLIGATIONS ─── */
        .obligations-section {
          margin-bottom: 10px;
          direction: rtl;
        }
        .obligations-title {
          font-size: 13px;
          font-weight: 900;
          color: #ea580c;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1.5px dashed #fed7aa;
          display: inline-block;
        }
        .obligations-list {
          list-style: none;
          counter-reset: ob-counter;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .obligations-list li {
          counter-increment: ob-counter;
          font-size: 11px;
          font-weight: 600;
          color: #334155;
          line-height: 1.7;
          padding-right: 24px;
          position: relative;
          direction: rtl;
        }
        .obligations-list li::before {
          content: counter(ob-counter) '.';
          position: absolute;
          right: 0;
          top: 0;
          color: #f97316;
          font-weight: 900;
          font-size: 11px;
          min-width: 18px;
        }

        /* ─── LEGAL NOTE ─── */
        .legal-note {
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 8px;
          padding: 9px 14px;
          font-size: 10.5px;
          font-weight: 700;
          color: #92400e;
          line-height: 1.7;
          margin-bottom: 16px;
          direction: rtl;
        }

        /* ─── SIGNATURES ─── */
        .signatures-section {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
          direction: rtl;
        }
        .sig-block {
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          padding: 12px 14px;
          direction: rtl;
          background: #f8fafc;
        }
        .sig-block-center {
          background: linear-gradient(135deg, #fff7ed, #fff);
          border-color: #fed7aa;
        }
        .sig-title {
          font-size: 11.5px;
          font-weight: 900;
          color: #ea580c;
          margin-bottom: 10px;
          padding-bottom: 6px;
          border-bottom: 1.5px solid #fed7aa;
          text-align: center;
        }
        .sig-detail {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 8px;
          font-size: 11px;
          direction: rtl;
        }
        .sig-label { font-weight: 800; color: #64748b; white-space: nowrap; flex-shrink: 0; }
        .sig-val { font-weight: 900; color: #1e293b; font-size: 12px; }
        .sig-line {
          flex: 1;
          border-bottom: 1.5px solid #cbd5e1;
          height: 18px;
          min-width: 60px;
        }

        /* ─── FOOTER ─── */
        .doc-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 10px;
          border-top: 1.5px solid #f1f5f9;
          direction: rtl;
        }
        .footer-logo img { height: 20px; width: auto; opacity: 0.5; }
        .footer-text {
          font-size: 10px;
          font-weight: 700;
          color: #94a3b8;
          text-align: center;
        }
        .footer-date {
          font-size: 10px;
          font-weight: 700;
          color: #cbd5e1;
        }

        /* ════════════════════ PRINT MEDIA ════════════════════ */
        @media print {
          @page { size: A4; margin: 0; }
          html, body { margin: 0; padding: 0; background: white !important; }
          .no-print { display: none !important; }
          .print-page {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            box-shadow: none;
            border-radius: 0;
            border: none;
            padding: 12mm 14mm 10mm;
          }
          .items-table { page-break-inside: avoid; }
          .signatures-section { page-break-inside: avoid; }
        }
      `}</style>
    </>
  );
}
