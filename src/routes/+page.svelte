<script lang="ts">
	import { onMount } from 'svelte';
	import { REGIONS, AGENTS, FEED, type Agent, type FeedItem, type Region } from '$lib/data';
	import Chart from 'chart.js/auto';

	let kpiValues = $state({
		beneficiaires: 0,
		collectes: 0,
		perimetre: 0,
		pending: 0
	});

	let currentFeed = $state([...FEED]);
	let modalOpen = $state(false);
	let syncTime = $state('');
	let topbarDate = $state('');
	let reportDate = $state('');

	onMount(() => {
		const now = new Date();
		topbarDate = now.toLocaleDateString('fr-FR', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
		reportDate = now.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
		syncTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

		animateCounter('beneficiaires', 2847, 1500);
		animateCounter('collectes', 1203, 1200);
		animateCounter('perimetre', 127, 1000);
		animateCounter('pending', 43, 800);

		initTrendChart();
		initPieChart();

		const interval = setInterval(addLiveFeedItem, 15000);
		return () => clearInterval(interval);
	});

	function animateCounter(key: keyof typeof kpiValues, to: number, duration: number) {
		const start = performance.now();
		const from = kpiValues[key];
		function update(time: number) {
			const elapsed = time - start;
			const progress = Math.min(elapsed / duration, 1);
			const eased = 1 - Math.pow(1 - progress, 3);
			kpiValues[key] = Math.round(from + (to - from) * eased);
			if (progress < 1) requestAnimationFrame(update);
		}
		requestAnimationFrame(update);
	}

	function initTrendChart() {
		const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
		if (!ctx) return;
		const labels = [];
		const data = [];
		for (let i = 29; i >= 0; i--) {
			const d = new Date();
			d.setDate(d.getDate() - i);
			labels.push(d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }));
			data.push(Math.floor(20 + Math.random() * 60 + (30 - i) * 1.5));
		}

		new Chart(ctx, {
			type: 'line',
			data: {
				labels,
				datasets: [
					{
						label: 'Collectes',
						data,
						fill: true,
						backgroundColor: 'rgba(64,145,108,0.1)',
						borderColor: '#40916C',
						borderWidth: 2,
						pointRadius: 0,
						pointHoverRadius: 4,
						tension: 0.4
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { display: false } },
				scales: {
					x: {
						grid: { display: false },
						ticks: { font: { size: 9 }, maxTicksLimit: 8, color: '#718096' }
					},
					y: { grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 9 }, color: '#718096' } }
				}
			}
		});
	}

	function initPieChart() {
		const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
		if (!ctx) return;
		const data = [487, 312, 248, 156];
		const labels = ['Bénéficiaires', 'Périmètres irrigués', 'Élevage', 'Marchés'];
		const colors = ['#2D6A4F', '#40916C', '#F4A261', '#8B4513'];

		new Chart(ctx, {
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
	}

	function addLiveFeedItem() {
		const types = ['Bénéficiaire', 'Périmètre irrigué', 'Élevage', 'Marché'];
		const agents = ['Mariama H.', 'Amadou M.', 'Fatouma O.', 'Ibrahim M.', 'Halima Z.'];
		const regions = ['Agadez', 'Tahoua', 'Zinder', 'Maradi', 'Dosso'];
		const colors = ['#2D6A4F', '#40916C', '#F4A261', '#8B4513'];
		const idx = Math.floor(Math.random() * 4);
		const newItem: FeedItem = {
			type: types[idx],
			agent: agents[Math.floor(Math.random() * agents.length)],
			region: regions[Math.floor(Math.random() * regions.length)],
			time: "À l'instant",
			color: colors[idx]
		};
		currentFeed = [newItem, ...currentFeed.slice(0, 5)];
	}

	function refreshData() {
		const now = new Date();
		syncTime = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
	}

	function downloadReport() {
		const content = `RAPPORT BANQUE MONDIALE - PACIPA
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

Rapport généré automatiquement par PACIPA Field Monitor`;

		const blob = new Blob([content], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `PACIPA_Rapport_BM_${new Date().toISOString().slice(0, 10)}.txt`;
		a.click();
		URL.revokeObjectURL(url);
		modalOpen = false;
	}
</script>

<div class="layout">
	<!-- Sidebar -->
	<aside class="sidebar">
		<div class="sidebar-logo">
			<div class="logo-icon">🌾</div>
			<h1>PACIPA</h1>
			<p>TABLEAU DE BORD NATIONAL</p>
		</div>

		<div class="sidebar-section">
			<div class="sidebar-section-label">Supervision</div>
			<div class="nav-item active">
				<span class="nav-icon">📊</span> Vue d'ensemble
			</div>
			<div class="nav-item">
				<span class="nav-icon">🗺️</span> Carte régionale
			</div>
			<div class="nav-item">
				<span class="nav-icon">👨‍🌾</span> Bénéficiaires
			</div>
			<div class="nav-item">
				<span class="nav-icon">🌾</span> Périmètres irrigués
			</div>
			<div class="nav-item">
				<span class="nav-icon">🐄</span> Élevage
			</div>
		</div>

		<div class="sidebar-section">
			<div class="sidebar-section-label">Agents terrain</div>
			<div class="nav-item">
				<span class="nav-icon">👤</span> Agents actifs
			</div>
			<div class="nav-item">
				<span class="nav-icon">☁️</span> Synchronisation
			</div>
		</div>

		<div class="sidebar-section">
			<div class="sidebar-section-label">Reporting</div>
			<button class="nav-item" style="background:none; border:none; width:100%" onclick={() => modalOpen = true}>
				<span class="nav-icon">📄</span> Export Banque Mondiale
			</button>
			<div class="nav-item">
				<span class="nav-icon">📈</span> Indicateurs PDO
			</div>
		</div>

		<div class="sidebar-footer">
			<div class="wb-badge">
				<div class="wb-label">FINANCEMENT</div>
				<div class="wb-value">IDA Credit #76070</div>
				<div class="wb-label" style="margin-top:6px">PHASE 1</div>
				<div class="wb-value">350M USD · 2025–2030</div>
			</div>
		</div>
	</aside>

	<!-- Main -->
	<main class="main">
		<!-- Topbar -->
		<div class="topbar">
			<div class="topbar-left">
				<div>
					<div class="topbar-title">Vue d'ensemble nationale</div>
					<div class="topbar-date">{topbarDate}</div>
				</div>
			</div>
			<div class="topbar-right">
				<div class="online-pill">
					<div class="online-dot"></div>
					<span>Sync: {syncTime}</span>
				</div>
				<button class="btn btn-outline" onclick={refreshData}>⟳ Actualiser</button>
				<button class="btn btn-gold" onclick={() => modalOpen = true}
					>📄 Export Banque Mondiale</button
				>
			</div>
		</div>

		<!-- Filter bar -->
		<div class="filter-bar">
			<span class="filter-label">Période :</span>
			<button class="filter-btn active">7 jours</button>
			<button class="filter-btn">30 jours</button>
			<button class="filter-btn">90 jours</button>
			<button class="filter-btn">Tout</button>
			<span style="margin-left:auto; display:flex; gap:8px; align-items:center">
				<span class="filter-label">Région :</span>
				<select class="filter-select">
					<option>Toutes les régions</option>
					{#each ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Tahoua', 'Tillabéri', 'Zinder', 'Niamey'] as region}
						<option>{region}</option>
					{/each}
				</select>
				<span class="filter-label">Type :</span>
				<select class="filter-select">
					<option>Toutes activités</option>
					<option>Bénéficiaires</option>
					<option>Périmètres</option>
					<option>Élevage</option>
					<option>Marchés</option>
				</select>
			</span>
		</div>

		<!-- Content -->
		<div class="content">
			<!-- KPI Row -->
			<div class="kpi-row">
				<div class="kpi-card green fade-in">
					<div class="kpi-label">Bénéficiaires enregistrés</div>
					<div class="kpi-value">{kpiValues.beneficiaires.toLocaleString('fr-FR')}</div>
					<div class="kpi-trend up">↑ +284 cette semaine</div>
					<div class="kpi-sub">Objectif Phase 1: 2 000 000</div>
					<div class="kpi-icon">👨‍🌾</div>
				</div>
				<div class="kpi-card gold fade-in-2">
					<div class="kpi-label">Collectes terrain</div>
					<div class="kpi-value">{kpiValues.collectes.toLocaleString('fr-FR')}</div>
					<div class="kpi-trend up">↑ +47 aujourd'hui</div>
					<div class="kpi-sub">Par 38 agents actifs</div>
					<div class="kpi-icon">📋</div>
				</div>
				<div class="kpi-card blue fade-in-3">
					<div class="kpi-label">Périmètres irrigués</div>
					<div class="kpi-value">{kpiValues.perimetre.toLocaleString('fr-FR')}</div>
					<div class="kpi-trend up">↑ +12 ce mois</div>
					<div class="kpi-sub">Objectif: 18 100 ha</div>
					<div class="kpi-icon">🌾</div>
				</div>
				<div class="kpi-card red fade-in-4">
					<div class="kpi-label">Données non synchronisées</div>
					<div class="kpi-value">{kpiValues.pending.toLocaleString('fr-FR')}</div>
					<div class="kpi-trend down">⚠ 6 agents hors ligne</div>
					<div class="kpi-sub">Sync auto dès connexion</div>
					<div class="kpi-icon">⏳</div>
				</div>
			</div>

			<!-- Map + Regions -->
			<div class="grid-3 fade-in-2">
				<div class="card">
					<div class="card-header">
						<div>
							<div class="card-title">🗺️ Couverture géographique</div>
							<div class="card-sub">ACTIVITÉS PAR RÉGION — NIGER</div>
						</div>
					</div>
					<div class="map-container">
						<svg class="map-svg" viewBox="0 0 500 340" xmlns="http://www.w3.org/2000/svg">
							<!-- Niger simplified map outline -->
							<defs>
								<radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
									<stop offset="0%" style="stop-color:#E8F4E8;stop-opacity:1" />
									<stop offset="100%" style="stop-color:#D8EED8;stop-opacity:1" />
								</radialGradient>
								<filter id="shadow">
									<feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.15" />
								</filter>
							</defs>
							<rect width="500" height="340" fill="url(#bg-grad)" />

							<!-- Simplified Niger regions -->
							<polygon points="140,20 380,20 380,160 280,180 200,160 140,140" fill="#2D6A4F"
								opacity="0.6" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="280" y="90" text-anchor="middle" font-size="11" fill="white" font-weight="bold" font-family="Source Sans 3">Agadez</text>
							<text x="280" y="105" text-anchor="middle" font-size="9" fill="rgba(255,255,255,0.8)" font-family="Source Sans 3">312 collectes</text>

							<polygon points="140,140 200,160 280,180 280,240 200,260 120,240 100,180" fill="#40916C"
								opacity="0.65" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="185" y="210" text-anchor="middle" font-size="11" fill="white" font-weight="bold" font-family="Source Sans 3">Tahoua</text>

							<polygon points="280,180 380,160 420,200 400,260 300,280 280,240" fill="#2D6A4F"
								opacity="0.7" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="350" y="225" text-anchor="middle" font-size="11" fill="white" font-weight="bold" font-family="Source Sans 3">Zinder</text>

							<polygon points="200,260 280,240 300,280 280,310 200,310 180,290" fill="#40916C"
								opacity="0.6" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="245" y="285" text-anchor="middle" font-size="10" fill="white" font-weight="bold" font-family="Source Sans 3">Maradi</text>

							<polygon points="80,240 120,240 200,260 180,290 140,310 80,300 60,270" fill="#52B788"
								opacity="0.5" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="120" y="275" text-anchor="middle" font-size="10" fill="white" font-weight="bold" font-family="Source Sans 3">Dosso</text>

							<polygon points="20,160 100,180 80,240 60,270 20,270 10,220" fill="#74C69D"
								opacity="0.45" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="50" y="215" text-anchor="middle" font-size="9" fill="white" font-weight="bold" font-family="Source Sans 3">Tillabéri</text>

							<polygon points="380,160 480,160 490,240 420,260 400,260 420,200" fill="#95D5B2"
								opacity="0.4" stroke="white" stroke-width="1.5" class="region-poly" />
							<text x="445" y="205" text-anchor="middle" font-size="10" fill="white" font-weight="bold" font-family="Source Sans 3">Diffa</text>

							<circle cx="65" cy="270" r="8" fill="var(--gold)" stroke="white" stroke-width="2" />
							<text x="65" y="295" text-anchor="middle" font-size="8" fill="var(--forest)" font-weight="bold" font-family="Source Sans 3">Niamey</text>
						</svg>
					</div>
				</div>

				<div class="card">
					<div class="card-header">
						<div class="card-title">Activité par région</div>
					</div>
					<div class="card-body" style="padding:12px">
						<div class="region-list">
							{#each REGIONS as r}
								<div class="region-item">
									<div class="region-dot" style="background:{r.color}"></div>
									<div style="flex:1">
										<div style="display:flex;justify-content:space-between">
											<span class="region-name">{r.name}</span>
											<span class="region-count">{r.count}</span>
										</div>
										<div class="region-bar-bg">
											<div class="region-bar" style="width:{(r.count / REGIONS[0].count) * 100}%; background:{r.color}"></div>
										</div>
										<div style="font-size:9px;color:var(--slate-light);margin-top:2px">{r.agents} agents actifs</div>
									</div>
								</div>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<!-- Charts -->
			<div class="grid-2 fade-in-3">
				<div class="card">
					<div class="card-header"><div class="card-title">📈 Évolution des collectes</div></div>
					<div class="card-body" style="height: 200px">
						<canvas id="trendChart"></canvas>
					</div>
				</div>
				<div class="card">
					<div class="card-header"><div class="card-title">🥧 Répartition par type</div></div>
					<div class="card-body" style="display:flex;align-items:center;gap:20px">
						<canvas id="pieChart" width="160" height="160"></canvas>
						<div style="flex:1">
							{#each ['Bénéficiaires', 'Périmètres irrigués', 'Élevage', 'Marchés'] as label, i}
                                <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                                    <div style="width:10px;height:10px;border-radius:3px;background:{['#2D6A4F', '#40916C', '#F4A261', '#8B4513'][i]};flex-shrink:0"></div>
                                    <div style="flex:1;font-size:11px;color:var(--slate-mid)">{label}</div>
                                </div>
                            {/each}
						</div>
					</div>
				</div>
			</div>

            <!-- Agents -->
            <div class="grid-2 fade-in-4">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">👤 Agents terrain</div>
                    </div>
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Agent</th><th>Région</th><th>Collectes</th><th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {#each AGENTS as a}
                                <tr>
                                    <td style="font-weight:700">{a.name}</td>
                                    <td>{a.region}</td>
                                    <td style="font-weight:700;color:var(--forest-mid)">{a.collectes}</td>
                                    <td><span class="status-pill {a.status}">{a.status}</span></td>
                                </tr>
                            {/each}
                        </tbody>
                    </table>
                </div>

                <div class="card">
                    <div class="card-header">
                        <div class="card-title">⚡ Activité en temps réel</div>
                    </div>
                    <div class="card-body">
                        {#each currentFeed as f}
                            <div class="feed-item">
                                <div class="feed-dot" style="background:{f.color}"></div>
                                <div class="feed-content">
                                    <div class="feed-title">{f.type} enregistré</div>
                                    <div class="feed-meta">👤 {f.agent} · 📍 {f.region}</div>
                                </div>
                                <div class="feed-time">{f.time}</div>
                            </div>
                        {/each}
                    </div>
                </div>
            </div>

            <!-- WB Panel -->
            <div class="wb-panel fade-in-4" style="margin-top: 20px">
                <h3>📄 Rapport Banque Mondiale — Mission de supervision</h3>
                <p>Générez automatiquement le rapport PDO au format requis par la Banque Mondiale.</p>
                <div class="wb-buttons">
                    <button class="btn btn-gold" onclick={() => modalOpen = true}>📄 Générer rapport PDF</button>
                </div>
            </div>
		</div>
	</main>
</div>

<!-- Modal -->
{#if modalOpen}
	<div class="modal-overlay open" onclick={(e) => e.target === e.currentTarget && (modalOpen = false)}>
		<div class="modal">
			<div class="modal-header">
				<div class="modal-title">📄 Rapport PDO — Format Banque Mondiale</div>
				<button class="modal-close" onclick={() => modalOpen = false}>✕</button>
			</div>
			<div class="modal-body">
				<div style="background:var(--forest-pale);border-radius:8px;padding:12px 16px;margin-bottom:20px;font-size:12px;color:var(--forest-mid)">
					🏛️ Rapport généré pour la mission de supervision IDA Credit #76070<br>
					<strong>Date:</strong> {reportDate}
				</div>
                <div class="report-section">
                    <h4>1. Indicateurs de Développement (PDO)</h4>
                    <div class="report-row"><span class="report-key">PDO Indicateur 1 — Bénéficiaires directs</span><span class="report-val green">2,847 / 2,000,000</span></div>
                    <!-- ... Other rows ... -->
                </div>
				<button class="btn btn-forest" style="width:100%; margin-top: 20px" onclick={downloadReport}>
					⬇ Télécharger PDF (TXT Mock)
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
    /* Add any Svelte-specific overrides here if needed */
</style>
