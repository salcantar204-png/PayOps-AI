
/*
 * PayOps AI Operations Assistant
 * Payment Operations Web Application
 *
 * Synthetic demonstration data only.
 * Botpress operates independently.
 * No real payment processing is performed.
 */

'use strict';

// ===================================================
// 1. ORIGINAL SAMPLE TRANSACTIONS
// ===================================================

const DEFAULT_TRANSACTIONS = [
  {id:'TXN-24091',merchant:'Atlas Media',method:'Card',detail:'International · Online',amount:3000,risk:75,status:'Held',date:'Nov 14, 2026'},
  {id:'TXN-24092',merchant:'Union Retail',method:'Card',detail:'Domestic · In-store',amount:500,risk:0,status:'Settled',date:'Nov 14, 2026'},
  {id:'TXN-24093',merchant:'Orbit Digital',method:'Wallet',detail:'New device',amount:1200,risk:70,status:'Held',date:'Nov 14, 2026'},
  {id:'TXN-24094',merchant:'Elm Supplies',method:'Wallet',detail:'New device',amount:800,risk:45,status:'Settled',date:'Nov 14, 2026'},
  {id:'TXN-24095',merchant:'Northstar LLC',method:'RTP',detail:'New beneficiary',amount:30000,risk:75,status:'Held',date:'Nov 13, 2026'},
  {id:'TXN-24096',merchant:'Sterling Payroll',method:'ACH',detail:'Known beneficiary',amount:30000,risk:25,status:'Settled',date:'Nov 13, 2026'},
  {id:'TXN-24097',merchant:'Crest Financial',method:'Card',detail:'Above transaction limit',amount:11000,risk:0,status:'Rejected',date:'Nov 13, 2026'},
  {id:'TXN-24098',merchant:'Luna Design',method:'Card',detail:'Domestic · Online',amount:760,risk:22,status:'Settled',date:'Nov 12, 2026'},
  {id:'TXN-24099',merchant:'Nova Services',method:'ACH',detail:'Known beneficiary',amount:4500,risk:10,status:'Settled',date:'Nov 12, 2026'},
  {id:'TXN-24100',merchant:'Bright Works',method:'Wallet',detail:'Returning device',amount:215,risk:13,status:'Settled',date:'Nov 12, 2026'},
  {id:'TXN-24101',merchant:'Peak Commerce',method:'Card',detail:'Online · International',amount:1850,risk:68,status:'Settled',date:'Nov 11, 2026'},
  {id:'TXN-24102',merchant:'Greenfield Co.',method:'RTP',detail:'Known beneficiary',amount:9250,risk:18,status:'Settled',date:'Nov 11, 2026'}
];

let transactions = DEFAULT_TRANSACTIONS.map(row => ({...row}));
let importedFilename = '';
let usingImportedData = false;

// ===================================================
// 2. HELPERS
// ===================================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const currency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style:'currency',
    currency:'USD',
    maximumFractionDigits:2
  }).format(amount);

const riskBand = (risk) =>
  risk >= 70 ? 'high' : (risk >= 40 ? 'medium' : 'low');

const icon = (name,cls='') =>
  `<svg class="icon ${cls}"><use href="#i-${name}"/></svg>`;

const safeText = (value) =>
  String(value).replace(/[&<>"']/g, x => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[x]));

let botReady = false;
let toastTimeout;
let reviewed = new Set();
let audit = [];

try {
  reviewed = new Set(JSON.parse(
    localStorage.getItem('payops_demo_reviewed') || '[]'
  ));

  audit = JSON.parse(
    localStorage.getItem('payops_demo_audit') || '[]'
  );
} catch (_) {}

// ===================================================
// 3. LOCAL STATE AND ACTIVITY LOG
// ===================================================

function storeState() {
  try {
    localStorage.setItem(
      'payops_demo_reviewed',
      JSON.stringify([...reviewed])
    );

    localStorage.setItem(
      'payops_demo_audit',
      JSON.stringify(audit)
    );
  } catch (_) {}
}

function addAudit(action, description) {
  audit.unshift({
    action,
    description,
    at:new Date().toLocaleString('en-US')
  });

  audit = audit.slice(0,40);
  storeState();
  renderAudit();
}

function toast(message) {
  const el = $('#toast');

  el.textContent = message;
  el.classList.add('show');

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(
    () => el.classList.remove('show'),
    3200
  );
}

// ===================================================
// 4. BOTPRESS CHAT INTEGRATION
// ===================================================

function openChat() {
  if (
    window.botpress &&
    typeof window.botpress.open === 'function'
  ) {
    try {
      window.botpress.open();
      return;
    } catch (_) {}
  }

  toast(
    'Chat is loading. Check your internet connection and publish your bot in Botpress.'
  );
}

// ===================================================
// 5. TRANSACTION DISPLAY HELPERS
// ===================================================

function paymentTypeIcon(method) {
  return `<span class="tx-icon ${
    method === 'Wallet' ? 'wallet' :
    method === 'ACH' ? 'ach' :
    method === 'RTP' ? 'rtp' : ''
  }">${
    method === 'Card' ? 'C' :
    method === 'Wallet' ? 'W' :
    method === 'ACH' ? 'A' : 'R'
  }</span>`;
}

function statusPill(status) {
  return `<span class="pill ${status.toLowerCase()}">${safeText(status)}</span>`;
}

function riskLabel(risk) {
  return `<span class="risk-score ${riskBand(risk)}">${risk} / 100</span>`;
}

function rowHTML(t, compact=false) {
  if (compact) {
    return `<tr>
      <td>
        <div class="tx-details">
          ${paymentTypeIcon(t.method)}
          <div class="tx-name">
            <strong>${safeText(t.merchant)}</strong>
            <small>${safeText(t.id)}</small>
          </div>
        </div>
      </td>
      <td><strong>${currency(t.amount)}</strong></td>
      <td>${riskLabel(t.risk)}</td>
      <td>${statusPill(t.status)}</td>
    </tr>`;
  }

  return `<tr>
    <td><strong>${safeText(t.id)}</strong></td>
    <td>
      <div class="tx-details">
        ${paymentTypeIcon(t.method)}
        <div class="tx-name">
          <strong>${safeText(t.merchant)}</strong>
          <small>${safeText(t.method)} · ${safeText(t.detail)}</small>
        </div>
      </div>
    </td>
    <td><strong>${currency(t.amount)}</strong></td>
    <td>${riskLabel(t.risk)}</td>
    <td>${statusPill(t.status)}</td>
    <td>${safeText(t.date)}</td>
  </tr>`;
}

// ===================================================
// 6. DASHBOARD STATISTICS
// ===================================================

function renderStats() {
  const total = transactions.reduce(
    (s,t) => s+t.amount,0
  );

  const settled = transactions.filter(
    t => t.status === 'Settled'
  );

  const held = transactions.filter(
    t => t.status === 'Held'
  );

  const flagged = transactions.filter(
    t => t.risk >= 40
  );

  const items = [
    {
      label:'Total sample volume',
      value:currency(total),
      desc:'Across all simulated transactions',
      symbol:'arrows',
      tone:''
    },
    {
      label:'Settled amount',
      value:currency(
        settled.reduce((s,t)=>s+t.amount,0)
      ),
      desc:`${settled.length} sample settled payments`,
      symbol:'check',
      tone:'green'
    },
    {
      label:'Held for review',
      value:String(held.length),
      desc:'Awaiting human attention',
      symbol:'clock',
      tone:'orange'
    },
    {
      label:'Elevated risk',
      value:String(flagged.length),
      desc:'Transactions scored 40 or above',
      symbol:'shield',
      tone:'red'
    }
  ];

  $('#stats-grid').innerHTML = items.map(
    i => `<article class="stat-card">
      <div class="stat-top">
        <span class="stat-label">${i.label}</span>
        <span class="stat-icon ${i.tone}">
          ${icon(i.symbol)}
        </span>
      </div>
      <p class="stat-value">${i.value}</p>
      <div class="stat-foot">${i.desc}</div>
    </article>`
  ).join('');

  $('#recent-tbody').innerHTML =
    transactions.slice(0,5)
      .map(t=>rowHTML(t,true))
      .join('');

  $('#risk-nav-count').textContent =
    String(held.length);
}

// ===================================================
// 7. PAYMENT ACTIVITY CHART
// ===================================================

function renderChart() {
  if (usingImportedData) {
    return renderImportedChart();
  }

  const labels = ['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
  const amounts = [19,35,24,46,38,58,49];

  let svg = '<svg viewBox="0 0 610 230" width="100%" height="100%" role="img" aria-label="Example daily payment volume bar chart">';

  for(let k=0;k<4;k++) {
    const y=30+k*50;

    svg += `<line x1="32" y1="${y}" x2="600" y2="${y}" class="chart-gridline"/>
      <text x="2" y="${y+3}" class="chart-label">${60-k*20}k</text>`;
  }

  amounts.forEach((amt,i)=>{
    const x=59+i*78;
    const y=180-amt*2.42;
    const h=amt*2.42;

    svg += `<rect x="${x}" y="${y}" width="43" height="${h}" rx="5"
      class="chart-bar ${i===5?'peak':''}">
      <title>Example ${labels[i]} volume: $${amt},000</title>
      </rect>
      <text x="${x+21}" y="212" text-anchor="middle"
      class="chart-label">${labels[i]}</text>`;
  });

  svg += '</svg>';

  $('#volume-chart').innerHTML=svg;
}

// ===================================================
// 8. RISK DISTRIBUTION
// ===================================================

function renderRisk() {
  const counts = {
    low:0,
    medium:0,
    high:0
  };

  transactions.forEach(
    t => counts[riskBand(t.risk)]++
  );

  const n = transactions.length;
  const low = n ? counts.low/n*100 : 0;
  const medium = n ? counts.medium/n*100 : 0;

  $('#risk-donut').style.background =
    `conic-gradient(
      #20b68b 0% ${low}%,
      #eab35d ${low}% ${low+medium}%,
      #e77b7e ${low+medium}% 100%
    )`;

  $('#donut-total').textContent=String(n);

  $('#risk-legend').innerHTML = [
    ['Low risk',counts.low,'#20b68b'],
    ['Medium',counts.medium,'#eab35d'],
    ['High',counts.high,'#e77b7e']
  ].map(([name,count,color])=>
    `<div class="legend-item">
      <span class="legend-dot" style="background:${color}"></span>
      ${name}: <strong>${count}</strong>
    </div>`
  ).join('');
}

// ===================================================
// 9. TRANSACTION TABLE AND FILTERING
// ===================================================

function renderTransactions() {
  const search=$('#tx-search').value.toLowerCase().trim();
  const filter=$('#tx-filter').value;

  const matches=transactions.filter(t=>
    (filter==='all'||t.status===filter) &&
    [t.id,t.merchant,t.method,t.detail]
      .some(v=>v.toLowerCase().includes(search))
  );

  $('#transactions-tbody').innerHTML =
    matches.length
      ? matches.map(t=>rowHTML(t)).join('')
      : '<tr><td colspan="6" class="empty-state">No transactions match your filter.</td></tr>';

  $('#tx-table-footer').textContent =
    `Showing ${matches.length} of ${transactions.length} simulated transactions` +
    (usingImportedData
      ? ` · Loaded from ${importedFilename}`
      : ' · Built-in sample data');
}

// ===================================================
// 10. FRAUD REVIEW
// ===================================================

function renderFraud() {
  const queued=transactions.filter(
    t=>t.status==='Held'
  );

  const medium=transactions.filter(
    t=>t.risk>=40&&t.risk<70
  );

  const cards=[
    ['Held items',queued.length],
    ['Medium-risk flagged',medium.length],
    [
      'Demo reviews completed',
      queued.filter(t=>reviewed.has(t.id)).length
    ]
  ];

  $('#review-metrics').innerHTML =
    cards.map(([label,value])=>
      `<div class="metric-card">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>`
    ).join('');

  $('#fraud-list').innerHTML = queued.length
    ? queued.map(t=>
      `<div class="fraud-item">
        <div class="fraud-item-main">
          ${paymentTypeIcon(t.method)}
          <div>
            <div class="fraud-item-title">
              ${safeText(t.merchant)}
              <span style="font-weight:500;color:#a2abbb">
                · ${safeText(t.id)}
              </span>
            </div>
            <div class="fraud-item-desc">
              ${safeText(t.method)} · ${safeText(t.detail)}
              · ${currency(t.amount)}
            </div>
          </div>
        </div>
        <div class="fraud-item-side">
          <span class="score-label">
            ${t.risk} / 100
            <small>Risk score</small>
          </span>
          <button class="review-button"
            data-review-id="${safeText(t.id)}"
            ${reviewed.has(t.id)?'disabled':''}>
            ${reviewed.has(t.id)?'✓ Reviewed':'Mark reviewed'}
          </button>
        </div>
      </div>`
    ).join('')
    : '<p class="empty-state">No held transactions.</p>';

  $$('[data-review-id]').forEach(btn=>
    btn.addEventListener('click',()=>{
      let id=btn.dataset.reviewId;
      reviewed.add(id);

      addAudit(
        'Review note recorded',
        `${id} marked reviewed in local demo. Payment state unchanged.`
      );

      renderFraud();

      toast(`${id} marked reviewed (demo only).`);
    })
  );
}

// ===================================================
// 11. SETTLEMENT REPORT
// ===================================================

function renderSettlements() {
  const settled=transactions.filter(
    t=>t.status==='Settled'
  );

  const total=settled.reduce(
    (s,t)=>s+t.amount,0
  );

  $('#settled-volume').textContent=currency(total);

  $('#settled-count').textContent =
    `${settled.length} settled sample transactions`;

  const types=['Card','Wallet','ACH','RTP'];

  $('#settlement-breakdown').innerHTML =
    types.map(type=>{
      const rows=settled.filter(
        t=>t.method===type
      );

      return `<div class="settle-row">
        <span class="settle-icon">
          ${type==='Card'?'C':type==='Wallet'?'W':type==='ACH'?'A':'R'}
        </span>
        <div class="settle-name">
          <strong>${type} payments</strong>
          <small>${rows.length} settled demo transactions</small>
        </div>
        <strong class="settle-amount">
          ${currency(rows.reduce((s,t)=>s+t.amount,0))}
        </strong>
      </div>`;
    }).join('');
}

// ===================================================
// 12. AUDIT LOG
// ===================================================

function renderAudit() {
  const target=$('#audit-list');

  if(!target) return;

  target.innerHTML=audit.length
    ? audit.map(item=>
      `<div class="audit-item">
        <span class="audit-point">${icon('list')}</span>
        <div>
          <strong>${safeText(item.action)}</strong>
          <p>${safeText(item.description)}</p>
          <time>${safeText(item.at)}</time>
        </div>
      </div>`
    ).join('')
    : '<p class="empty-state">No local activity recorded yet. Try marking a held transaction reviewed or exporting a sample CSV.</p>';
}

// ===================================================
// 13. CSV EXPORT
// ===================================================

function exportCSV(kind) {
  let filename,lines;

  if(kind==='settlement') {
    filename='payops_sample_settlement.csv';

    const groups=['Card','Wallet','ACH','RTP'];

    const settled=transactions.filter(
      t=>t.status==='Settled'
    );

    lines=[
      'Payment Type,Settled Count,Settled Amount USD',
      ...groups.map(g=>{
        const rows=settled.filter(t=>t.method===g);

        return `${g},${rows.length},${
          rows.reduce((s,t)=>s+t.amount,0).toFixed(2)
        }`;
      })
    ];

  } else {
    filename='payops_sample_transactions.csv';

    lines=[
      'Transaction ID,Merchant,Method,Details,Amount USD,Risk Score,Status,Date',
      ...transactions.map(t=>
        [
          t.id,
          t.merchant,
          t.method,
          t.detail,
          t.amount.toFixed(2),
          t.risk,
          t.status,
          t.date
        ].map(x=>
          '"'+String(x).replaceAll('"','""')+'"'
        ).join(',')
      )
    ];
  }

  const blob=new Blob(
    [lines.join('\r\n')],
    {type:'text/csv;charset=utf-8;'}
  );

  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');

  link.href=url;
  link.download=filename;

  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(()=>URL.revokeObjectURL(url),500);

  addAudit(
    'Sample CSV exported',
    filename+' downloaded from demonstration records.'
  );

  toast('Demo CSV downloaded.');
}

// ===================================================
// 14. PAGE NAVIGATION
// ===================================================

const viewTitles={
  dashboard:'Overview',
  transactions:'Transactions',
  fraud:'Fraud review',
  settlements:'Settlements',
  audit:'Activity log',
  assistant:'PayOps AI Assistant'
};

function navigate(view) {
  if(!viewTitles[view]) return;

  $$('.view').forEach(el=>
    el.classList.toggle(
      'active',
      el.id==='view-'+view
    )
  );

  $$('.nav-link').forEach(el=>{
    const active=el.dataset.view===view;

    el.classList.toggle('active',active);

    if(active)
      el.setAttribute('aria-current','page');
    else
      el.removeAttribute('aria-current');
  });

  $('#crumb-title').textContent=viewTitles[view];

  $('.sidebar').classList.remove('open');
  $('#mobile-scrim').classList.remove('show');

  window.scrollTo({
    top:0,
    behavior:'instant'
  });
}

// ===================================================
// 15. BUTTON EVENTS
// ===================================================

function bindActions() {
  $$('[data-view]').forEach(btn=>
    btn.addEventListener(
      'click',
      ()=>navigate(btn.dataset.view)
    )
  );

  $$('[data-chat-open],#sidebar-chat,#header-chat')
    .forEach(btn=>
      btn.addEventListener('click',openChat)
    );

  $$('[data-export]').forEach(btn=>
    btn.addEventListener(
      'click',
      ()=>exportCSV(btn.dataset.export)
    )
  );

  $('#tx-search').addEventListener(
    'input',
    renderTransactions
  );

  $('#tx-filter').addEventListener(
    'change',
    renderTransactions
  );

  // New CSV import functionality
  $('#import-csv').addEventListener(
    'click',
    ()=>$('#csv-file-input').click()
  );

  $('#csv-file-input').addEventListener(
    'change',
    async event=>{
      const file=event.target.files &&
        event.target.files[0];

      event.target.value='';

      if(file)
        await importCSVFile(file);
    }
  );

  // Restore original sample data
  $('#restore-sample').addEventListener(
    'click',
    restoreSampleData
  );

  $('#clear-audit').addEventListener(
    'click',
    ()=>{
      audit=[];
      storeState();
      renderAudit();
      toast('Demo activity log reset.');
    }
  );

  $('#mobile-menu').addEventListener(
    'click',
    ()=>{
      $('#sidebar').classList.toggle('open');
      $('#mobile-scrim').classList.toggle('show');
    }
  );

  $('#mobile-scrim').addEventListener(
    'click',
    ()=>{
      $('#sidebar').classList.remove('open');
      $('#mobile-scrim').classList.remove('show');
    }
  );

  $$('[data-prompt]').forEach(btn=>
    btn.addEventListener('click',async()=>{
      const prompt=btn.dataset.prompt;

      try {
        await navigator.clipboard.writeText(prompt);

        toast(
          'Question copied. Paste it in your Botpress chat.'
        );
      } catch (_) {
        toast('Select and copy the question: '+prompt);
      }

      openChat();
    })
  );
}

// ===================================================
// 16. BOTPRESS INITIALIZATION
// ===================================================

function initBotpressEvents() {
  try {
    if(
      window.botpress &&
      typeof window.botpress.on==='function'
    ) {
      window.botpress.on(
        'webchat:initialized',
        ()=>{
          botReady=true;
          console.log(
            'PayOps Botpress Webchat initialized.'
          );
        }
      );

      window.botpress.on(
        'error',
        e=>console.warn('Botpress Webchat error:',e)
      );
    }
  } catch(e) {
    console.warn(
      'Botpress listener not attached:',
      e
    );
  }
}

// ===================================================
// 17. CSV IMPORT CONFIGURATION
// ===================================================

const CSV_HEADERS=[
  'Transaction ID',
  'Merchant',
  'Method',
  'Details',
  'Amount USD',
  'Risk Score',
  'Status',
  'Date'
];

const IMPORT_STORAGE_KEY =
  'payops_imported_transactions_v1';

const IMPORT_FILENAME_KEY =
  'payops_imported_filename_v1';

const MAX_IMPORT_BYTES=1024*1024;
const MAX_IMPORT_ROWS=500;

const MONTH_NAMES=[
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec'
];

// ===================================================
// 18. CSV TEXT PARSER
// ===================================================

function parseCSVText(text) {
  const rows=[];

  let row=[];
  let field='';
  let inQuotes=false;
  let closedQuote=false;
  let atStart=true;

  text=String(text).replace(/^\uFEFF/, '');

  function pushRow() {
    row.push(field);

    if(row.some(cell=>cell.trim()!==''))
      rows.push(row);

    row=[];
    field='';
    closedQuote=false;
    atStart=true;
  }

  for(let i=0;i<text.length;i++) {
    const c=text[i];

    if(inQuotes) {
      if(c==='"') {
        if(text[i+1]==='"') {
          field+='"';
          i++;
        } else {
          inQuotes=false;
          closedQuote=true;
        }
      } else {
        field+=c;
      }

    } else if(c==='"') {
      if(!atStart || closedQuote)
        throw new Error(
          `Malformed quotes near row ${rows.length+1}.`
        );

      inQuotes=true;
      atStart=false;

    } else if(c===',') {
      row.push(field);
      field='';
      closedQuote=false;
      atStart=true;

    } else if(c==='\r' || c==='\n') {
      if(c==='\r' && text[i+1]==='\n')
        i++;

      pushRow();

    } else {
      if(closedQuote && !/\s/.test(c))
        throw new Error(
          `Unexpected text after closing quote near row ${rows.length+1}.`
        );

      if(!closedQuote) {
        field+=c;

        if(!/\s/.test(c))
          atStart=false;
      }
    }
  }

  if(inQuotes)
    throw new Error(
      'A CSV value has an unclosed quotation mark.'
    );

  if(row.length || field)
    pushRow();

  return rows;
}

// ===================================================
// 19. DATE VALIDATION
// ===================================================

function importDate(value,rowNum) {
  const raw=value.trim();

  let year,month,day;

  const iso=raw.match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  const formatted=raw.match(
    /^([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})$/
  );

  if(iso) {
    year=Number(iso[1]);
    month=Number(iso[2]);
    day=Number(iso[3]);

  } else if(formatted) {
    year=Number(formatted[3]);

    month=MONTH_NAMES.findIndex(
      x=>x.toLowerCase()===
        formatted[1].toLowerCase()
    )+1;

    day=Number(formatted[2]);

  } else {
    throw new Error(
      `Row ${rowNum}: Date must be YYYY-MM-DD or Nov 14, 2026.`
    );
  }

  const date=new Date(
    Date.UTC(year,month-1,day)
  );

  if(
    !Number.isFinite(date.valueOf()) ||
    date.getUTCFullYear()!==year ||
    date.getUTCMonth()!==month-1 ||
    date.getUTCDate()!==day ||
    year<1900 ||
    year>2100
  ) {
    throw new Error(
      `Row ${rowNum}: Invalid date "${raw}".`
    );
  }

  return `${MONTH_NAMES[month-1]} ${day}, ${year}`;
}

function dateUTC(dateText) {
  const match=dateText.match(
    /^([A-Za-z]{3}) (\d{1,2}), (\d{4})$/
  );

  return Date.UTC(
    Number(match[3]),
    MONTH_NAMES.indexOf(match[1]),
    Number(match[2])
  );
}

// ===================================================
// 20. VALIDATE CSV FIELDS
// ===================================================

function cleanCSVField(
  value,name,rowNum,maxLen
) {
  const val=String(value).trim();

  if(!val || val.length>maxLen) {
    throw new Error(
      `Row ${rowNum}: ${name} must contain 1–${maxLen} characters.`
    );
  }

  // Protect exported CSV data against spreadsheet formulas
  if(
    /[\x00-\x1F\x7F]/.test(val) ||
    /^[=+\-@]/.test(val)
  ) {
    throw new Error(
      `Row ${rowNum}: ${name} contains an unsupported character or spreadsheet formula.`
    );
  }

  return val;
}

// ===================================================
// 21. VALIDATE IMPORTED TRANSACTIONS
// ===================================================

function validateCSVRows(rows) {
  if(rows.length<2)
    throw new Error(
      'The CSV needs a header and at least one transaction.'
    );

  const headers=rows[0].map(
    h=>h.trim().toLowerCase()
  );

  const expected=CSV_HEADERS.map(
    h=>h.toLowerCase()
  );

  if(
    headers.length!==expected.length ||
    new Set(headers).size!==expected.length ||
    !expected.every(h=>headers.includes(h))
  ) {
    throw new Error(
      'Incorrect columns. First export a Transactions CSV and use its eight column names.'
    );
  }

  const idx=Object.fromEntries(
    expected.map(h=>[
      h,
      headers.indexOf(h)
    ])
  );

  const values=[];
  const ids=new Set();

  for(let n=1;n<rows.length;n++) {
    if(values.length>=MAX_IMPORT_ROWS)
      throw new Error(
        `The CSV cannot exceed ${MAX_IMPORT_ROWS} transactions.`
      );

    const row=rows[n];
    const rowNum=n+1;

    if(row.length!==expected.length)
      throw new Error(
        `Row ${rowNum}: Expected eight columns, found ${row.length}.`
      );

    const get=h=>
      row[idx[h.toLowerCase()]];

    const id=cleanCSVField(
      get('Transaction ID'),
      'Transaction ID',
      rowNum,
      64
    );

    const merchant=cleanCSVField(
      get('Merchant'),
      'Merchant',
      rowNum,
      100
    );

    const detail=cleanCSVField(
      get('Details'),
      'Details',
      rowNum,
      160
    );

    const methodRaw=get('Method')
      .trim().toLowerCase();

    const method=({
      'card':'Card',
      'wallet':'Wallet',
      'ach':'ACH',
      'rtp':'RTP'
    })[methodRaw];

    if(!method)
      throw new Error(
        `Row ${rowNum}: Method must be Card, Wallet, ACH, or RTP.`
      );

    const amountRaw=get('Amount USD').trim();

    if(!/^\d+(?:\.\d{1,2})?$/.test(amountRaw))
      throw new Error(
        `Row ${rowNum}: Amount USD must be a nonnegative number (up to 2 decimals).`
      );

    const amount=Number(amountRaw);

    if(!Number.isFinite(amount)||amount>1e10)
      throw new Error(
        `Row ${rowNum}: Amount USD is too large.`
      );

    const riskRaw=get('Risk Score').trim();

    if(
      !/^\d{1,3}$/.test(riskRaw) ||
      Number(riskRaw)>100
    ) {
      throw new Error(
        `Row ${rowNum}: Risk Score must be a whole number from 0 to 100.`
      );
    }

    const risk=Number(riskRaw);

    const status=({
      'settled':'Settled',
      'held':'Held',
      'rejected':'Rejected'
    })[get('Status').trim().toLowerCase()];

    if(!status)
      throw new Error(
        `Row ${rowNum}: Status must be Settled, Held, or Rejected.`
      );

    const date=importDate(
      get('Date'),
      rowNum
    );

    if(ids.has(id.toLowerCase()))
      throw new Error(
        `Row ${rowNum}: Duplicate Transaction ID ${id}.`
      );

    ids.add(id.toLowerCase());

    values.push({
      id,
      merchant,
      method,
      detail,
      amount,
      risk,
      status,
      date
    });
  }

  return values;
}

// ===================================================
// 22. UPDATE ALL APPLICATION PAGES
// ===================================================

function refreshDataViews() {
  renderStats();
  renderChart();
  renderRisk();
  renderTransactions();
  renderFraud();
  renderSettlements();
  renderAudit();
}

// ===================================================
// 23. RESTORE PREVIOUSLY IMPORTED DATA
// ===================================================

function loadSavedCSV() {
  try {
    const saved=localStorage.getItem(
      IMPORT_STORAGE_KEY
    );

    if(!saved)
      return;

    const rows=JSON.parse(saved);

    if(
      !Array.isArray(rows) ||
      !rows.length ||
      rows.length>MAX_IMPORT_ROWS
    ) {
      throw new Error('Bad saved data');
    }

    for(const t of rows) {
      if(
        typeof t.id!=='string' ||
        typeof t.merchant!=='string' ||
        !['Card','Wallet','ACH','RTP'].includes(t.method) ||
        typeof t.detail!=='string' ||
        !Number.isFinite(t.amount) ||
        t.amount<0 ||
        !Number.isInteger(t.risk) ||
        t.risk<0 ||
        t.risk>100 ||
        !['Settled','Held','Rejected'].includes(t.status) ||
        typeof t.date!=='string'
      ) {
        throw new Error('Bad saved data');
      }

      importDate(t.date,0);
    }

    transactions=rows;

    importedFilename=
      localStorage.getItem(IMPORT_FILENAME_KEY) ||
      'previous CSV';

    usingImportedData=true;

  } catch(e) {
    console.warn(
      'Discarded invalid stored CSV:',
      e
    );

    try {
      localStorage.removeItem(IMPORT_STORAGE_KEY);
      localStorage.removeItem(IMPORT_FILENAME_KEY);
    } catch(_) {}
  }
}

// ===================================================
// 24. IMPORT A NEW CSV FILE
// ===================================================

async function importCSVFile(file) {
  try {
    if(!/\.csv$/i.test(file.name))
      throw new Error(
        'Please choose a .csv file.'
      );

    if(
      file.size===0 ||
      file.size>MAX_IMPORT_BYTES
    ) {
      throw new Error(
        'CSV must be between 1 byte and 1 MB.'
      );
    }

    const text=await file.text();

    const rows=validateCSVRows(
      parseCSVText(text)
    );

    // Save the new dataset before replacing the current one.
    try {
      localStorage.setItem(
        IMPORT_STORAGE_KEY,
        JSON.stringify(rows)
      );

      localStorage.setItem(
        IMPORT_FILENAME_KEY,
        file.name
      );

    } catch(e) {
      throw new Error(
        'Browser storage is unavailable or full. Use a smaller CSV or allow browser storage.'
      );
    }

    transactions=rows;

    usingImportedData=true;
    importedFilename=file.name;

    // Reset review markings for the new dataset
    reviewed=new Set();

    $('#tx-search').value='';
    $('#tx-filter').value='all';

    addAudit(
      'CSV data imported',
      `${file.name}: ${rows.length} sample transactions loaded. Previous review markings cleared.`
    );

    refreshDataViews();

    toast(
      `${rows.length} transactions imported. Dashboard and reports updated.`
    );

  } catch(e) {
    console.warn(
      'CSV import refused:',
      e
    );

    alert(
      'CSV import failed:\n\n'+
      e.message+
      '\n\nExisting data has not been replaced.'
    );
  }
}

// ===================================================
// 25. RESTORE ORIGINAL SAMPLE DATA
// ===================================================

function restoreSampleData() {
  try {
    localStorage.removeItem(
      IMPORT_STORAGE_KEY
    );

    localStorage.removeItem(
      IMPORT_FILENAME_KEY
    );
  } catch(_) {}

  transactions=DEFAULT_TRANSACTIONS.map(
    t=>({...t})
  );

  usingImportedData=false;
  importedFilename='';
  reviewed=new Set();

  $('#tx-search').value='';
  $('#tx-filter').value='all';

  addAudit(
    'Sample data restored',
    'The 12 built-in sample transactions were restored; review markings cleared.'
  );

  refreshDataViews();

  toast(
    'Original sample transactions restored.'
  );
}

// ===================================================
// 26. CHART FOR IMPORTED CSV DATA
// ===================================================

function renderImportedChart() {
  const maxDate=Math.max(
    ...transactions.map(t=>dateUTC(t.date))
  );

  const oneDay=86400000;
  const base=maxDate-6*oneDay;

  const volumes=Array.from(
    {length:7},
    ()=>0
  );

  transactions.forEach(t=>{
    const index=Math.round(
      (dateUTC(t.date)-base)/oneDay
    );

    if(index>=0&&index<7)
      volumes[index]+=t.amount;
  });

  const maxVal=Math.max(
    1,
    ...volumes
  );

  const axisMax=
    Math.ceil(maxVal/1000)*1000;

  let svg='<svg viewBox="0 0 610 230" width="100%" height="100%" role="img" aria-label="Imported transaction volume over 7 days">';

  for(let k=0;k<4;k++) {
    const y=30+k*50;
    const value=axisMax*(3-k)/3;

    svg+=`<line x1="32" y1="${y}" x2="600" y2="${y}" class="chart-gridline"/>
      <text x="2" y="${y+3}" class="chart-label">
      ${value>=1000
        ? (value/1000).toFixed(value%1000?1:0)+'k'
        : Math.round(value)}
      </text>`;
  }

  volumes.forEach((amount,i)=>{
    const x=59+i*78;
    const h=amount/axisMax*150;
    const y=180-h;

    const date=new Date(base+i*oneDay);

    const label=date.toLocaleDateString(
      'en-US',
      {
        weekday:'short',
        timeZone:'UTC'
      }
    );

    svg+=`<rect x="${x}" y="${y}" width="43"
      height="${h}" rx="5"
      class="chart-bar ${amount===maxVal?'peak':''}">
      <title>${label} ${currency(amount)}</title>
      </rect>
      <text x="${x+21}" y="212"
      text-anchor="middle" class="chart-label">
      ${label}
      </text>`;
  });

  svg+='</svg>';

  $('#volume-chart').innerHTML=svg;
}

// ===================================================
// 27. INITIALIZE APPLICATION
// ===================================================

loadSavedCSV();
refreshDataViews();
bindActions();
initBotpressEvents();
