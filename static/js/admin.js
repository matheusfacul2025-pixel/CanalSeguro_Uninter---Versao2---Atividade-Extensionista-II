(() => {
    "use strict";

    const STORAGE_KEY = "denuncias";
    const container = document.getElementById("denunciasContainer");
    const filtroTipo = document.getElementById("filtroTipo");
    const filtroData = document.getElementById("filtroData");
    const buscaInput = document.getElementById("buscaInput");
    const totalExibido = document.getElementById("totalExibido");
    const btnCarregarDemo = document.getElementById("btnCarregarDemo");
    const btnLimparDemo = document.getElementById("btnLimparDemo");

    const totalDenuncias = document.getElementById("totalDenuncias");
    const denunciasHoje = document.getElementById("denunciasHoje");
    const denunciasSemana = document.getElementById("denunciasSemana");
    const tiposMaisFrequentes = document.getElementById("tiposMaisFrequentes");

    const modalBody = document.getElementById("modal-body");
    const modalElement = document.getElementById("modalDenuncia");
    const modal = modalElement ? new bootstrap.Modal(modalElement) : null;

    let all = [];
    let chartTiposRef = null;
    let chartStatusRef = null;
    let chartTimelineRef = null;
    const infoTipos = document.getElementById("infoTipos");
    const infoStatus = document.getElementById("infoStatus");
    const infoTimeline = document.getElementById("infoTimeline");

    function loadAll() {
        all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    }

    function parseDate(dateStr) {
        const d = new Date(dateStr);
        return Number.isNaN(d.getTime()) ? null : d;
    }

    function isFromPeriod(itemDate, period) {
        if (!itemDate) return false;
        const now = new Date();
        if (period === "hoje") {
            return itemDate.toDateString() === now.toDateString();
        }
        if (period === "semana") {
            const sevenDaysAgo = new Date(now);
            sevenDaysAgo.setDate(now.getDate() - 7);
            return itemDate >= sevenDaysAgo;
        }
        if (period === "mes") {
            return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
        }
        return true;
    }

    function renderStats(items) {
        totalDenuncias.textContent = String(items.length);
        denunciasHoje.textContent = String(items.filter((i) => isFromPeriod(parseDate(i.data_envio), "hoje")).length);
        denunciasSemana.textContent = String(items.filter((i) => isFromPeriod(parseDate(i.data_envio), "semana")).length);

        const typeCount = items.reduce((acc, item) => {
            const k = item.tipo_situacao || "Não informado";
            acc[k] = (acc[k] || 0) + 1;
            return acc;
        }, {});
        const top = Object.entries(typeCount).sort((a, b) => b[1] - a[1])[0];
        tiposMaisFrequentes.textContent = top ? top[0] : "-";
    }

    function renderCharts(items) {
        if (typeof Chart === "undefined") return;
        if (chartTiposRef) chartTiposRef.destroy();
        if (chartStatusRef) chartStatusRef.destroy();
        if (chartTimelineRef) chartTimelineRef.destroy();

        const byType = {};
        const byStatus = {};
        const byTimeline = {
            Hoje: 0,
            "Últimos 7 dias": 0,
            "Últimos 30 dias": 0,
            "Mais de 30 dias": 0
        };
        const now = new Date();

        items.forEach((item) => {
            const type = item.tipo_situacao || "Não informado";
            const status = item.status || "Pendente";
            const date = parseDate(item.data_envio);
            const diffDays = date ? Math.floor((now - date) / (1000 * 60 * 60 * 24)) : 0;

            byType[type] = (byType[type] || 0) + 1;
            byStatus[status] = (byStatus[status] || 0) + 1;
            if (diffDays <= 0) byTimeline.Hoje += 1;
            else if (diffDays <= 7) byTimeline["Últimos 7 dias"] += 1;
            else if (diffDays <= 30) byTimeline["Últimos 30 dias"] += 1;
            else byTimeline["Mais de 30 dias"] += 1;
        });

        const palette = ["#FFC107", "#4F46E5", "#10B981", "#EF4444", "#8B5CF6", "#0EA5E9", "#F97316"];
        const total = items.length || 1;
        const withPercent = (count) => `${count} (${Math.round((count / total) * 100)}%)`;
        const commonOptions = {
            responsive: true,
            maintainAspectRatio: true,
            animation: false,
            plugins: {
                legend: { position: "bottom" },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${ctx.label}: ${withPercent(ctx.raw)}`
                    }
                }
            }
        };

        chartTiposRef = new Chart(document.getElementById("chartTipos"), {
            type: "pie",
            data: {
                labels: Object.keys(byType),
                datasets: [{ data: Object.values(byType), backgroundColor: palette }]
            },
            options: commonOptions
        });

        chartStatusRef = new Chart(document.getElementById("chartStatus"), {
            type: "pie",
            data: {
                labels: Object.keys(byStatus),
                datasets: [{ data: Object.values(byStatus), backgroundColor: palette }]
            },
            options: commonOptions
        });

        chartTimelineRef = new Chart(document.getElementById("chartTimeline"), {
            type: "pie",
            data: {
                labels: Object.keys(byTimeline),
                datasets: [{ data: Object.values(byTimeline), backgroundColor: palette }]
            },
            options: commonOptions
        });

        if (infoTipos) {
            infoTipos.innerHTML = Object.entries(byType)
                .map(([k, v]) => `<span class="me-3"><strong>${k}:</strong> ${withPercent(v)}</span>`)
                .join("");
        }
        if (infoStatus) {
            infoStatus.innerHTML = Object.entries(byStatus)
                .map(([k, v]) => `<span class="me-3"><strong>${k}:</strong> ${withPercent(v)}</span>`)
                .join("");
        }
        if (infoTimeline) {
            infoTimeline.innerHTML = Object.entries(byTimeline)
                .map(([k, v]) => `<span class="me-3"><strong>${k}:</strong> ${withPercent(v)}</span>`)
                .join("");
        }
    }

    function renderList(items) {
        totalExibido.textContent = `${items.length} denúncia(s)`;

        if (!items.length) {
            container.innerHTML = '<div class="alert alert-light border text-center">Nenhuma denúncia encontrada.</div>';
            return;
        }

        container.innerHTML = items
            .map((item) => {
                const data = parseDate(item.data_envio);
                const when = data ? data.toLocaleString("pt-BR") : "Data indisponível";
                return `
                    <article class="card shadow-sm mb-3">
                        <div class="card-body">
                            <div class="d-flex flex-wrap justify-content-between gap-2 mb-2">
                                <h4 class="h6 mb-0 fw-bold">${item.tipo_situacao || "Não informado"}</h4>
                                <span class="badge bg-warning text-dark">${item.status || "Pendente"}</span>
                            </div>
                            <p class="small text-muted mb-2">${when}</p>
                            <p class="mb-3">${(item.descricao || "").slice(0, 180)}...</p>
                            <button class="btn btn-sm btn-outline-dark" data-id="${item.id}">Ver detalhes</button>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    function applyFilters() {
        const tipo = filtroTipo.value;
        const data = filtroData.value;
        const q = buscaInput.value.trim().toLowerCase();

        const filtered = all.filter((item) => {
            const itemDate = parseDate(item.data_envio);
            const byTipo = !tipo || item.tipo_situacao === tipo;
            const byData = !data || isFromPeriod(itemDate, data);
            const byBusca = !q || (item.descricao || "").toLowerCase().includes(q);
            return byTipo && byData && byBusca;
        });

        renderList(filtered);
    }

    function refreshView() {
        loadAll();
        renderStats(all);
        renderCharts(all);
        applyFilters();
    }

    container.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-id]");
        if (!btn || !modal) return;
        const item = all.find((d) => String(d.id) === btn.dataset.id);
        if (!item) return;
        modalBody.innerHTML = `
            <div class="mb-2"><strong>Tipo:</strong> ${item.tipo_situacao || "-"}</div>
            <div class="mb-2"><strong>Quando:</strong> ${item.quando || "-"}</div>
            <div class="mb-2"><strong>Onde:</strong> ${item.onde || "-"}</div>
            <div class="mb-2"><strong>Status:</strong> ${item.status || "Pendente"}</div>
            <hr />
            <p class="mb-0">${item.descricao || "Sem descrição."}</p>
        `;
        modal.show();
    });

    [filtroTipo, filtroData].forEach((el) => el.addEventListener("change", applyFilters));
    buscaInput.addEventListener("input", applyFilters);

    if (btnCarregarDemo) {
        btnCarregarDemo.addEventListener("click", () => {
            if (typeof window.seedDenunciasDemo === "function") {
                window.seedDenunciasDemo(true);
                refreshView();
                alert("Dados demo carregados com sucesso (29 registros).");
            }
        });
    }

    if (btnLimparDemo) {
        btnLimparDemo.addEventListener("click", () => {
            if (!window.confirm("Deseja limpar todas as denúncias da base local?")) return;
            if (typeof window.clearDenunciasDemo === "function") {
                window.clearDenunciasDemo();
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }
            refreshView();
        });
    }

    refreshView();
})();
