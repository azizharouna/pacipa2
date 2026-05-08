/**
 * PACIPA Dashboard Logic
 * Handles UI interactions, rendering, and animations.
 */

// ── Init ─────────────────────────────────────────────────────────────────────
window.addEventListener('load', () => {
    // Date
    const now = new Date();
    document.getElementById('topbar-date').textContent =
        now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    document.getElementById('report-date').textContent =
        now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    document.getElementById('sync-time').textContent =
        `Sync: ${now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;

    renderRegions();
    renderAgents();
    renderFeed();
    initTrendChart();
    initPieChart();

    // Animate KPIs
    animateCounter('kpi-beneficiaires', 0, 2847, 1500);
    animateCounter('kpi-collectes', 0, 1203, 1200);
    animateCounter('kpi-perimetre', 0, 127, 1000);
    animateCounter('kpi-pending', 0, 43, 800);

    // Simulate live feed
    setInterval(addLiveFeedItem, 15000);
});

function animateCounter(id, from, to, duration) {
    const el = document.getElementById(id);
    const start = performance.now();
    function update(time) {
        const elapsed = time - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(from + (to - from) * eased);
        el.textContent = val.toLocaleString('fr-FR');
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

function renderRegions() {
    const max = REGIONS[0].count;
    document.getElementById('region-list').innerHTML = REGIONS.map(r => `
<div class="region-item">
<div class="region-dot" style="background:${r.color}"></div>
<div style="flex:1">
<div style="display:flex;justify-content:space-between">
  <span class="region-name">${r.name}</span>
  <span class="region-count">${r.count}</span>
</div>
<div class="region-bar-bg">
  <div class="region-bar" style="width:${(r.count / max * 100)}%;background:${r.color}"></div>
</div>
<div style="font-size:9px;color:var(--slate-light);margin-top:2px">${r.agents} agents actifs</div>
</div>
</div>
`).join('');
}

function renderAgents() {
    document.getElementById('agents-tbody').innerHTML = AGENTS.map(a => `
<tr>
<td style="font-weight:700">${a.name}</td>
<td>${a.region}</td>
<td style="font-weight:700;color:var(--forest-mid)">${a.collectes}</td>
<td style="color:${a.pending > 0 ? 'var(--gold)' : 'var(--forest-light)'};font-size:11px">${a.pending > 0 ? `${a.pending} en attente` : '✓ Sync'}</td>
<td><span class="status-pill ${a.status}">${a.status === 'active' ? 'Actif' : a.status === 'pending' ? 'Sync en cours' : 'Hors ligne'}</span></td>
</tr>
`).join('');
}

function renderFeed() {
    document.getElementById('activity-feed').innerHTML = FEED.map((f, i) => `
<div class="feed-item">
<div class="feed-dot-col">
<div class="feed-dot" style="background:${f.color}"></div>
${i < FEED.length - 1 ? '<div class="feed-line"></div>' : ''}
</div>
<div class="feed-content">
<div class="feed-title">${f.type} enregistré</div>
<div class="feed-meta">👤 ${f.agent} · 📍 ${f.region}</div>
</div>
<div class="feed-time">${f.time}</div>
</div>
`).join('');
}

function addLiveFeedItem() {
    const types = ['Bénéficiaire', 'Périmètre irrigué', 'Élevage', 'Marché'];
    const agents = ['Mariama H.', 'Amadou M.', 'Fatouma O.', 'Ibrahim M.', 'Halima Z.'];
    const regions = ['Agadez', 'Tahoua', 'Zinder', 'Maradi', 'Dosso'];
    const colors = ['#2D6A4F', '#40916C', '#F4A261', '#8B4513'];
    const idx = Math.floor(Math.random() * 4);
    const newItem = {
        type: types[idx],
        agent: agents[Math.floor(Math.random() * agents.length)],
        region: regions[Math.floor(Math.random() * regions.length)],
        time: 'À l\'instant',
        color: colors[idx]
    };
    FEED.unshift(newItem);
    FEED.pop();
    renderFeed();
}

// ── Interactions ──────────────────────────────────────────────────────────────
function setFilter(btn, period) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function refreshData() {
    const now = new Date();
    document.getElementById('sync-time').textContent =
        `Sync: ${now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    // Flash KPIs
    document.querySelectorAll('.kpi-value').forEach(el => {
        el.style.transition = 'color 0.3s';
        el.style.color = 'var(--forest-light)';
        setTimeout(() => el.style.color = 'var(--slate)', 600);
    });
}

function openModal() {
    document.getElementById('modal').classList.add('open');
}
function closeModal() {
    document.getElementById('modal').classList.remove('open');
}
document.getElementById('modal').addEventListener('click', e => {
    if (e.target === document.getElementById('modal')) closeModal();
});

function downloadReport() {
    // In production: generate real PDF with jsPDF or server-side
    const blob = new Blob([`RAPPORT BANQUE MONDIALE - PACIPA
IDA Credit #76070 - Phase 1 (2025-2030)
Date: ${new Date().toLocaleDateString('fr-FR')}

=== INDICATEURS PDO ===
PDO-1: Bénéficiaires directs: 2,847 / 2,000,000 (0.14%)
- Femmes: 38.2% (objectif: 40%)
- Jeunes: 29.1% (objectif: 30%)
PDO-2: Hectares irrigués aménagés: 847 ha / 18,100 ha
PDO-3: Personnes résilience renforcée: 4,200 / 3,000,000

=== COUVERTURE ===
Régions: 7/8
Agents déployés: 38
Collectes totales: 1,203
Taux sync: 96.4%

=== COMPOSANTE 1 - AGRICULTURE ===
Bénéficiaires semences améliorées: 1,240
Accès irrigation: 847 (29.8%)

=== COMPOSANTE ELEVAGE ===
Éleveurs enregistrés: 312
Accès vétérinaire: 60.6%

Rapport généré automatiquement par PACIPA Field Monitor
`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PACIPA_Rapport_BM_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    closeModal();
}
