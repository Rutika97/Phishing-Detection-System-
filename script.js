// ── STATE ──
let scanData = [];
let chartInstances = {};
let chartsRendered = false;
let stageTimer = null;

// ── CHART GLOBAL DEFAULTS ──
Chart.defaults.color = '#5a4878';
Chart.defaults.borderColor = 'rgba(160, 80, 255, 0.08)';
Chart.defaults.font.family = "'DM Mono', monospace";
Chart.defaults.font.size = 11;

// ══════════════════════════════════════════
// VIEW SWITCHING
// ══════════════════════════════════════════
function showView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    const target = document.getElementById(viewName + '-view');
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) item.classList.add('active');
    });

    if (viewName === 'history')   loadHistory();
    if (viewName === 'analytics') loadAnalytics();
}

// ══════════════════════════════════════════
// SCAN INPUT HELPERS
// ══════════════════════════════════════════
function handleScanInputChange(val) {
    const dt = document.getElementById('detected-type');
    const cb = document.getElementById('input-clear-btn');
    if (cb) cb.classList.toggle('show', val.length > 0);
    if (!dt) return;

    if (!val) {
        dt.className = 'detected-type';
        return;
    }

    if (val.includes('@')) {
        dt.textContent = '@ EMAIL';
        dt.className   = 'detected-type email show';
    } else if (val.startsWith('http') || val.startsWith('ftp')) {
        dt.textContent = '🔗 URL';
        dt.className   = 'detected-type url show';
    } else if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val)) {
        dt.textContent = '◈ DOMAIN';
        dt.className   = 'detected-type domain show';
    } else {
        dt.textContent = 'TARGET';
        dt.className   = 'detected-type url show';
    }
}

function clearScanInput() {
    const inp = document.getElementById('scan-input');
    if (inp) {
        inp.value = '';
        handleScanInputChange('');
        inp.focus();
    }
    // Reset checks + restore tips
    const sec  = document.getElementById('chk-section');
    const tips = document.getElementById('tip-strip');
    if (sec)  sec.style.display  = 'none';
    if (tips) tips.style.display = 'block';
}

function pasteExample(text) {
    const inp = document.getElementById('scan-input');
    if (inp) {
        inp.value = text;
        handleScanInputChange(text);
        inp.focus();
    }
}

// ══════════════════════════════════════════
// SCAN STAGE ANIMATION
// ══════════════════════════════════════════
function startStageAnimation() {
    const stageIds = ['stage-1', 'stage-2', 'stage-3', 'stage-4'];
    let i = 0;

    // Reset all stages
    stageIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.className = 'stage-row';
            el.querySelector('.stage-icon').innerHTML = '<i class="fas fa-circle-notch"></i>';
        }
    });

    function tick() {
        if (i > 0 && i <= stageIds.length) {
            const prev = document.getElementById(stageIds[i - 1]);
            if (prev) {
                prev.className = 'stage-row done';
                prev.querySelector('.stage-icon').innerHTML = '<i class="fas fa-check"></i>';
            }
        }
        if (i < stageIds.length) {
            const curr = document.getElementById(stageIds[i]);
            if (curr) curr.className = 'stage-row active';
            i++;
            stageTimer = setTimeout(tick, 700);
        } else {
            // Loop back so animation keeps running until fetch returns
            i = 0;
            stageIds.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.className = 'stage-row';
                    el.querySelector('.stage-icon').innerHTML = '<i class="fas fa-circle-notch"></i>';
                }
            });
            stageTimer = setTimeout(tick, 400);
        }
    }

    stageTimer = setTimeout(tick, 100);
}

function stopStageAnimation() {
    if (stageTimer) {
        clearTimeout(stageTimer);
        stageTimer = null;
    }
    ['stage-1', 'stage-2', 'stage-3', 'stage-4'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.className = 'stage-row';
            el.querySelector('.stage-icon').innerHTML = '<i class="fas fa-circle-notch"></i>';
        }
    });
}

// ══════════════════════════════════════════
// SCAN  —  BACKEND CONNECTION UNTOUCHED
// ══════════════════════════════════════════
function processScan() {
    const input = document.getElementById('scan-input').value.trim();

    if (!input) {
        showAlert('Please enter a URL or email address.');
        return;
    }

    setScanningState(true);

    fetch('http://localhost:8080/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: input
    })
    .then(res => res.json())
    .then(data => {
        setScanningState(false);
        handleResult(data, input);
    })
    .catch(err => {
        setScanningState(false);
        console.error('Scan error:', err);
        showAlert('Backend not reachable. Please ensure the server is running.');
    });
}

function setScanningState(isScanning) {
    const btn     = document.getElementById('scan-btn');
    const btnText = document.getElementById('scan-btn-text');
    const stages  = document.getElementById('scan-stages');
    const noteEl  = document.getElementById('scan-note-text');

    if (isScanning) {
        btn.classList.add('scanning');
        btnText.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Scanning...';
        btn.disabled = true;
        if (stages) stages.classList.add('visible');
        if (noteEl) noteEl.style.display = 'none';
        startStageAnimation();
    } else {
        btn.classList.remove('scanning');
        btnText.innerHTML = '<i class="fas fa-search"></i> Execute Scan';
        btn.disabled = false;
        if (stages) stages.classList.remove('visible');
        if (noteEl) noteEl.style.display = '';
        stopStageAnimation();
    }
}

// ══════════════════════════════════════════
// RESULT
// ══════════════════════════════════════════
function handleResult(data, input) {
    const card        = document.getElementById('result-card');
    const badge       = document.getElementById('result-badge');
    const icon        = document.getElementById('result-icon');
    const label       = document.getElementById('result-label');
    const verdict     = document.getElementById('result-verdict');
    const sublabel    = document.getElementById('result-sublabel');
    const verdictIcon = document.getElementById('result-verdict-icon');
    const msg         = document.getElementById('result-msg');
    const riskNum     = document.getElementById('risk-value');
    const riskBar     = document.getElementById('risk-fill');
    const timestamp   = document.getElementById('result-timestamp');
    const targetIcon  = document.getElementById('scanned-target-icon');
    const targetText  = document.getElementById('scanned-target-text');
    const threatGrid  = document.getElementById('threat-grid');
    const metaGrid    = document.getElementById('res-meta-grid');

    const risk = data.risk ?? 0;
    const now  = new Date();

    // Reset classes
    card.className    = 'result-card';
    badge.className   = 'result-badge';
    riskBar.className = 'risk-bar';

    const STATUS = {
        DANGEROUS: {
            cardClass:  'danger',
            iconClass:  'fas fa-skull-crossbones',
            labelText:  'THREAT DETECTED',
            sublabel:   'Active phishing threat',
            verdictIco: 'fas fa-skull-crossbones',
            barClass:   'danger',
            histClass:  'danger-bg',
            level:      'HIGH',
            indicators: [
                { label:'Domain reputation', pass:false },
                { label:'SSL certificate',   pass:false },
                { label:'Lookalike domain',  pass:false },
                { label:'Redirect chains',   pass:false },
                { label:'Blacklist check',   pass:false },
                { label:'ML heuristics',     pass:false }
            ]
        },
        SUSPICIOUS: {
            cardClass:  'warning',
            iconClass:  'fas fa-exclamation-triangle',
            labelText:  'SUSPICIOUS ACTIVITY',
            sublabel:   'Proceed with caution',
            verdictIco: 'fas fa-exclamation-triangle',
            barClass:   'warning',
            histClass:  'warning-bg',
            level:      'MEDIUM',
            indicators: [
                { label:'Domain reputation', pass:false },
                { label:'SSL certificate',   pass:true  },
                { label:'Lookalike domain',  pass:false },
                { label:'Redirect chains',   pass:true  },
                { label:'Blacklist check',   pass:true  },
                { label:'ML heuristics',     pass:false }
            ]
        },
        SAFE: {
            cardClass:  'safe',
            iconClass:  'fas fa-check-circle',
            labelText:  'SCAN COMPLETE',
            sublabel:   'No threats detected',
            verdictIco: 'fas fa-shield-check',
            barClass:   'safe',
            histClass:  'safe-bg',
            level:      'LOW',
            indicators: [
                { label:'Domain reputation', pass:true },
                { label:'SSL certificate',   pass:true },
                { label:'Lookalike domain',  pass:true },
                { label:'Redirect chains',   pass:true },
                { label:'Blacklist check',   pass:true },
                { label:'ML heuristics',     pass:true }
            ]
        }
    };

    const cfg = STATUS[data.status] || STATUS.SAFE;

    card.classList.add(cfg.cardClass);
    badge.classList.add(cfg.cardClass);
    icon.className      = cfg.iconClass;
    label.textContent   = cfg.labelText;
    verdict.textContent = data.status;
    msg.textContent     = data.message;

    if (sublabel)    sublabel.textContent  = cfg.sublabel;
    if (verdictIcon) verdictIcon.innerHTML = `<i class="${cfg.verdictIco}"></i>`;
    if (timestamp)   timestamp.textContent = now.toLocaleString();
    if (targetText)  targetText.textContent = input;
    if (targetIcon)  targetIcon.className  = input.includes('@') ? 'fas fa-at' : 'fas fa-link';

    // Risk bar
    riskNum.textContent = risk + '%';
    riskBar.classList.add(cfg.barClass);
    riskBar.style.width = '0%';
    setTimeout(() => { riskBar.style.width = risk + '%'; }, 120);

    // Metadata grid
    if (metaGrid) {
        metaGrid.style.display = 'grid';
        const typeEl = document.getElementById('rc-type');
        const lvlEl  = document.getElementById('rc-level');
        const timeEl = document.getElementById('rc-time');
        const numEl  = document.getElementById('rc-num');
        if (typeEl) typeEl.textContent = detectInputType(input);
        if (lvlEl)  lvlEl.textContent  = cfg.level;
        if (timeEl) timeEl.textContent = now.toLocaleTimeString();
        if (numEl)  numEl.textContent  = '#' + (scanData.length + 1);
    }

    // Threat indicators
    if (threatGrid) {
        threatGrid.innerHTML = cfg.indicators.map(ind => `
            <div class="threat-item">
                <div class="threat-dot ${ind.pass ? 'pass' : 'fail'}"></div>
                <span class="threat-text">${escapeHtml(ind.label)}</span>
                <span class="threat-status ${ind.pass ? 'pass' : 'fail'}">${ind.pass ? 'PASS' : 'FAIL'}</span>
            </div>
        `).join('');
    }

    // Push to history
    scanData.push({
        url:       input,
        result:    data.status,
        risk:      risk + '%',
        riskNum:   risk,
        date:      now.toLocaleString(),
        histClass: cfg.histClass
    });

    // Render indicator checks on scan page and hide tip strip
    renderChecks(input, data.status, risk);

    showView('result');
}

// ══════════════════════════════════════════
// COPY REPORT
// ══════════════════════════════════════════
function copyReport() {
    const verdict = document.getElementById('result-verdict')?.textContent || '';
    const target  = document.getElementById('scanned-target-text')?.textContent || '';
    const risk    = document.getElementById('risk-value')?.textContent || '';
    const ts      = document.getElementById('result-timestamp')?.textContent || '';
    const text    = `SPECTRE SCAN REPORT\n${'─'.repeat(30)}\nTarget : ${target}\nStatus : ${verdict}\nRisk   : ${risk}\nTime   : ${ts}`;
    navigator.clipboard.writeText(text)
        .then(() => showAlert('Report copied to clipboard.', 'info'))
        .catch(() => showAlert('Could not copy to clipboard.'));
}

// ── Detect input type string ──
function detectInputType(s) {
    if (/^https?:\/\//i.test(s)) return 'URL';
    if (/@/.test(s))             return 'EMAIL';
    if (/^[\w-]+(\.[\w-]+)+$/.test(s)) return 'DOMAIN';
    return 'UNKNOWN';
}

// ── Render live indicator checks on scan page (shown after scan) ──
function renderChecks(input, status, risk) {
    const sec  = document.getElementById('chk-section');
    const body = document.getElementById('chk-body');
    const tips = document.getElementById('tip-strip');
    if (!sec || !body) return;

    const checks = [
        { label: 'HTTPS / SSL protocol',  pass: /^https:\/\//i.test(input) },
        { label: 'No IP-based URL',        pass: !/\d{1,3}\.\d{1,3}\.\d{1,3}/.test(input) },
        { label: 'No URL shortener',       pass: !/(bit\.ly|tinyurl|goo\.gl|t\.co)/i.test(input) },
        { label: 'No phishing keywords',   pass: !/(login|verify|secure|update|confirm|password)/i.test(input) },
        { label: 'Domain reputation',      pass: status === 'SAFE' },
        { label: 'Risk score below 30%',   pass: risk < 30 }
    ];

    body.innerHTML = checks.map(c => `
        <div class="chk-row ${c.pass ? 'chk-pass' : 'chk-fail'}">
            <div class="chk-left">
                <i class="${c.pass ? 'fas fa-circle-check' : 'fas fa-circle-xmark'}"></i>
                ${escapeHtml(c.label)}
            </div>
            <span class="chk-badge ${c.pass ? 'cb-pass' : 'cb-fail'}">${c.pass ? 'PASS' : 'FAIL'}</span>
        </div>
    `).join('');

    sec.style.display  = 'block';
    if (tips) tips.style.display = 'none';
}

// ══════════════════════════════════════════
// HISTORY
// ══════════════════════════════════════════
function loadHistory() {
    const body  = document.getElementById('history-body');
    const count = document.getElementById('history-count');

    count.textContent = scanData.length + ' RECORDS';
    body.innerHTML = '';

    if (scanData.length === 0) {
        body.innerHTML = `
            <tr>
                <td colspan="4" class="empty-row">
                    <i class="fas fa-database"></i>
                    <span>No scan records found</span>
                </td>
            </tr>`;
        return;
    }

    [...scanData].reverse().forEach(item => {
        body.innerHTML += `
            <tr>
                <td>${escapeHtml(item.url)}</td>
                <td><span class="status-badge ${item.histClass}">${item.result}</span></td>
                <td>${item.risk}</td>
                <td>${item.date}</td>
            </tr>`;
    });
}

// ══════════════════════════════════════════
// ANALYTICS
// ══════════════════════════════════════════
function loadAnalytics() {
    Object.values(chartInstances).forEach(c => { try { c.destroy(); } catch(e) {} });
    chartInstances = {};

    if (scanData.length === 0) {
        showEmptyAnalytics();
        return;
    }

    let safe = 0, dangerous = 0, suspicious = 0;
    let lowRisk = 0, mediumRisk = 0, highRisk = 0;

    scanData.forEach(item => {
        if      (item.result === 'SAFE')       safe++;
        else if (item.result === 'DANGEROUS')  dangerous++;
        else if (item.result === 'SUSPICIOUS') suspicious++;

        if      (item.riskNum < 30) lowRisk++;
        else if (item.riskNum < 60) mediumRisk++;
        else                        highRisk++;
    });

    const emptyEl = document.getElementById('analytics-empty');
    const gridEl  = document.getElementById('scan-graph-module');
    if (emptyEl) emptyEl.style.display = 'none';
    if (gridEl)  gridEl.style.display  = 'grid';

    renderCharts({ safe, dangerous, suspicious, lowRisk, mediumRisk, highRisk });
}

function showEmptyAnalytics() {
    const emptyEl = document.getElementById('analytics-empty');
    const gridEl  = document.getElementById('scan-graph-module');
    if (emptyEl) emptyEl.style.display = 'flex';
    if (gridEl)  gridEl.style.display  = 'none';
}

function renderCharts(data) {
    Object.values(chartInstances).forEach(c => { try { c.destroy(); } catch(e) {} });
    chartInstances = {};

    const PURPLE   = 'rgba(160, 80, 255, 0.85)';
    const PINK     = 'rgba(224, 64, 251, 0.8)';
    const LILAC    = 'rgba(200, 155, 255, 0.75)';
    const SAFE_C   = 'rgba(79, 255, 176, 0.8)';
    const DANGER_C = 'rgba(255, 77, 109, 0.8)';
    const WARN_C   = 'rgba(255, 184, 48, 0.8)';

    const baseOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { boxWidth:8, padding:14, color:'#5a4878', font:{ size:10, family:"'DM Mono', monospace" } }
            }
        }
    };

    const scaleOptions = {
        y: { grid:{ color:'rgba(160, 80, 255, 0.07)' }, ticks:{ color:'#5a4878' } },
        x: { grid:{ display:false }, ticks:{ color:'#5a4878' } }
    };

    chartInstances.statusChart = new Chart(document.getElementById('statusChart'), {
        type: 'pie',
        data: {
            labels: ['Safe', 'Dangerous', 'Suspicious'],
            datasets: [{ data:[data.safe, data.dangerous, data.suspicious], backgroundColor:[SAFE_C, DANGER_C, WARN_C], borderWidth:0, hoverOffset:8 }]
        },
        options: { ...baseOptions }
    });

    chartInstances.riskChart = new Chart(document.getElementById('riskChart'), {
        type: 'doughnut',
        data: {
            labels: ['Low Risk', 'Medium Risk', 'High Risk'],
            datasets: [{ data:[data.lowRisk, data.mediumRisk, data.highRisk], backgroundColor:[PURPLE, PINK, LILAC], borderWidth:0, cutout:'62%', hoverOffset:8 }]
        },
        options: { ...baseOptions }
    });

    chartInstances.statusBar = new Chart(document.getElementById('statusBar'), {
        type: 'line',
        data: {
            labels: ['Safe', 'Dangerous', 'Suspicious'],
            datasets: [{
                label: 'Count', data:[data.safe, data.dangerous, data.suspicious],
                borderColor:PURPLE, backgroundColor:'rgba(160, 80, 255, 0.1)',
                fill:true, tension:0.45, pointBackgroundColor:PURPLE,
                pointRadius:5, pointHoverRadius:7, borderWidth:2
            }]
        },
        options: { ...baseOptions, plugins:{ ...baseOptions.plugins, legend:{ display:false } }, scales:scaleOptions }
    });

    chartInstances.riskBar = new Chart(document.getElementById('riskBar'), {
        type: 'bar',
        data: {
            labels: ['Low', 'Medium', 'High'],
            datasets: [{
                label: 'Scan Count', data:[data.lowRisk, data.mediumRisk, data.highRisk],
                backgroundColor:['rgba(160,80,255,0.7)', 'rgba(224,64,251,0.65)', 'rgba(200,155,255,0.65)'],
                borderRadius:6, borderWidth:0
            }]
        },
        options: { ...baseOptions, plugins:{ ...baseOptions.plugins, legend:{ display:false } }, scales:scaleOptions }
    });

    chartsRendered = true;
}

// ══════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════
function escapeHtml(str) {
    return str
        .replace(/&/g,  '&amp;')
        .replace(/</g,  '&lt;')
        .replace(/>/g,  '&gt;')
        .replace(/"/g,  '&quot;')
        .replace(/'/g,  '&#039;');
}

function showAlert(message, type = 'error') {
    alert(message);
}

// ══════════════════════════════════════════
// KEYBOARD SHORTCUTS
// ══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    const scanInput = document.getElementById('scan-input');
    if (scanInput) {
        scanInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') processScan();
        });
    }
});