// ── Charts ────────────────────────────────────────────────────────────────────
function initTrendChart() {
    const labels = [];
    const data = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        labels.push(d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }));
        data.push(Math.floor(20 + Math.random() * 60 + (30 - i) * 1.5));
    }

    new Chart(document.getElementById('trendChart'), {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Collectes',
                data,
                fill: true,
                backgroundColor: 'rgba(64,145,108,0.1)',
                borderColor: '#40916C',
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                tension: 0.4,
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { font: { size: 9 }, maxTicksLimit: 8, color: '#718096' } },
                y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 9 }, color: '#718096' } }
            }
        }
    });
}

function initPieChart() {
    const data = [487, 312, 248, 156];
    const labels = ['Bénéficiaires', 'Périmètres irrigués', 'Élevage', 'Marchés'];
    const colors = ['#2D6A4F', '#40916C', '#F4A261', '#8B4513'];

    new Chart(document.getElementById('pieChart'), {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }]
        },
        options: {
            cutout: '65%',
            responsive: false,
            plugins: { legend: { display: false } }
        }
    });

    document.getElementById('pie-legend').innerHTML = labels.map((l, i) => `
<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
<div style="width:10px;height:10px;border-radius:3px;background:${colors[i]};flex-shrink:0"></div>
<div style="flex:1;font-size:11px;color:var(--slate-mid)">${l}</div>
<div style="font-size:12px;font-weight:700;color:var(--slate)">${data[i]}</div>
</div>
`).join('');
}
