import puppeteer from 'puppeteer-core';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 640, height: 360, deviceScaleFactor: 2 });

  // 1. Clinic Consultation Preview
  const clinicHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      body { background: #fdfefe; padding: 20px; color: #1e293b; width: 640px; height: 360px; overflow: hidden; }
      .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #078bde; padding-bottom: 10px; margin-bottom: 12px; }
      .logo-title { font-size: 15px; font-weight: 800; color: #02307d; letter-spacing: 0.5px; }
      .doc-num { font-size: 11.5px; color: #64748b; font-weight: 700; }
      .patient-strip { background: #f0f7ff; border: 1.5px solid #bae6fd; border-radius: 8px; padding: 8px 12px; display: flex; justify-content: space-between; font-size: 11.5px; margin-bottom: 12px; }
      .patient-strip b { color: #0369a1; }
      .grid { display: grid; grid-template-columns: 1.7fr 1.3fr; gap: 12px; font-size: 11.5px; }
      .section-title { font-size: 11px; font-weight: 700; color: #078bde; text-transform: uppercase; margin-bottom: 5px; }
      .box { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 10px; }
      .vitals { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
      .vital-badge { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 3px 8px; border-radius: 5px; font-size: 10.5px; font-weight: 700; }
      .footer-strip { margin-top: 14px; display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; color: #64748b; border-top: 1.5px dashed #cbd5e1; padding-top: 8px; }
      .stamp { border: 2px solid #059669; color: #059669; font-weight: 800; font-size: 10px; padding: 3px 8px; border-radius: 5px; text-transform: uppercase; letter-spacing: 1px; transform: rotate(-2deg); }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <div class="logo-title">PULSEID CLINIC NETWORK &bull; RC-409</div>
        <div style="font-size: 11px; color: #475569; font-weight: 500;">Outpatient Clinical Consultation &middot; Internal Medicine</div>
      </div>
      <div style="text-align: right;">
        <div class="doc-num">CONSULTATION #C-409</div>
        <div style="font-size: 10.5px; color: #059669; font-weight: 700;">&check; PulseID Verified</div>
      </div>
    </div>

    <div class="patient-strip">
      <span>Patient: <b>Ahmed Hassan</b></span>
      <span>National ID: <b>29801******</b></span>
      <span>PulseID: <b>PID-89241-EG</b></span>
      <span>Date: <b>18 Nov 2026</b></span>
    </div>

    <div class="grid">
      <div class="box">
        <div class="section-title">Physician Diagnosis &amp; Clinical Notes</div>
        <div style="font-size: 12px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">
          Dr. Tarek Al-Husseini (Pulmonology Consultant)
        </div>
        <p style="color: #334155; line-height: 1.4; font-size: 11px;">
          Patient presents with recurrent cough and mild exertional dyspnea. Clear chest bilaterally with prolonged expiratory phase. Spirometry requested.
        </p>
        <div style="margin-top: 8px;">
          <span style="font-weight: 700; color: #02307d;">Primary Assessment:</span>
          <span style="background: #eff6ff; color: #1d4ed8; padding: 2px 8px; border-radius: 4px; font-weight: 600; font-size: 11px;">Moderate Bronchial Asthma (J45.40)</span>
        </div>
      </div>

      <div class="box" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div class="section-title">Clinical Vitals Recorded</div>
          <div class="vitals">
            <div class="vital-badge">SpO2: 97%</div>
            <div class="vital-badge">BP: 120/80</div>
            <div class="vital-badge">Pulse: 74 bpm</div>
            <div class="vital-badge">Temp: 36.8°C</div>
          </div>
        </div>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 6px 8px; border-radius: 6px; font-size: 10.5px; color: #475569;">
          Next Scheduled Visit: <b style="color: #02307d;">02 Dec 2026</b>
        </div>
      </div>
    </div>

    <div class="footer-strip">
      <span>Signed electronically via PulseID Biometric Token &middot; SHA-256 Validated</span>
      <div class="stamp">OFFICIALLY VERIFIED</div>
    </div>
  </body>
  </html>
  `;

  await page.setContent(clinicHtml, { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'public/clinic-consultation.png' });
  console.log('Saved public/clinic-consultation.png');

  // 2. Hospital A Discharge Summary Preview
  const hospitalHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      body { background: #ffffff; padding: 20px; color: #0f172a; width: 640px; height: 360px; overflow: hidden; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2.5px solid #dc2626; padding-bottom: 10px; margin-bottom: 12px; }
      .hosp-title { font-size: 15px; font-weight: 800; color: #991b1b; }
      .pdf-badge { background: #dc2626; color: white; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 4px; display: inline-block; margin-left: 6px; }
      .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 8px 12px; font-size: 11px; gap: 6px; margin-bottom: 12px; }
      .meta-grid div span { color: #64748b; display: block; font-size: 10px; }
      .meta-grid div b { color: #1e293b; font-size: 11px; }
      .content-grid { display: grid; grid-template-columns: 1.7fr 1.3fr; gap: 12px; font-size: 11px; }
      .panel { border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 10px; }
      .subhead { font-size: 11px; font-weight: 700; color: #dc2626; text-transform: uppercase; margin-bottom: 5px; }
      .rx-item { background: #f1f5f9; padding: 4px 8px; border-radius: 5px; margin-bottom: 4px; font-size: 10.5px; display: flex; justify-content: space-between; }
      .footer { border-top: 1.5px solid #e2e8f0; padding-top: 8px; margin-top: 14px; display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #64748b; }
      .verified-tag { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 3px 8px; border-radius: 5px; font-weight: 700; font-size: 10px; }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <div class="hosp-title">HOSPITAL A &middot; CAIRO MEDICAL CENTER <span class="pdf-badge">PDF</span></div>
        <div style="font-size: 11px; color: #475569; font-weight: 500;">Inpatient Department &middot; Discharge Summary Report</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 11.5px; font-weight: 700; color: #02307d;">DISCHARGE SUMMARY #DS-2026-88</div>
        <div style="font-size: 10px; color: #64748b;">EHR Interop Protocol v4.0</div>
      </div>
    </div>

    <div class="meta-grid">
      <div><span>Patient Name</span><b>Ahmed Hassan</b></div>
      <div><span>Admission Date</span><b>10 Nov 2026</b></div>
      <div><span>Discharge Date</span><b>14 Nov 2026</b></div>
      <div><span>Ward / Room</span><b>Cardio-Thoracic 4B</b></div>
    </div>

    <div class="content-grid">
      <div class="panel">
        <div class="subhead">Hospital Course &amp; Final Assessment</div>
        <div style="font-size: 12px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">
          Attending: Prof. Dr. Sameh Mansour (Head of Pulmonology)
        </div>
        <p style="color: #334155; line-height: 1.4; font-size: 11px;">
          Patient admitted for acute asthmatic exacerbation. Responded rapidly to bronchodilator therapy, tapering corticosteroids, and oxygen titration. Vital signs fully stabilized.
        </p>
        <div style="margin-top: 8px; font-size: 11px;">
          <span style="font-weight: 700; color: #991b1b;">Final Discharge Diagnosis:</span> Acute Severe Asthma - Resolved
        </div>
      </div>

      <div class="panel">
        <div class="subhead">Discharge Medications</div>
        <div class="rx-item"><span>Budesonide 160mcg</span><b>1 puff bid</b></div>
        <div class="rx-item"><span>Montelukast 10mg</span><b>1 tab nocte</b></div>
        <div class="rx-item"><span>Ventolin PRN</span><b>2 puffs</b></div>
        <div style="margin-top: 8px; font-size: 9.5px; color: #64748b; font-weight: 500;">
          &bull; Ambulatory recovery &bull; Follow-up in 10 days
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Hospital A Records Dept &middot; PulseID Cryptographic Audit Trail Hash: 0x9f4a...e12d</span>
      <span class="verified-tag">&check; HOSPITAL A VERIFIED</span>
    </div>
  </body>
  </html>
  `;

  await page.setContent(hospitalHtml, { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'public/hospital-discharge.png' });
  console.log('Saved public/hospital-discharge.png');

  await browser.close();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
