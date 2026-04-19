(() => {
    "use strict";

    const STORAGE_KEY = "denuncias";
    const SEEDED_FLAG = "denuncias_seeded_v2";
    const LOCAIS = [
        "Sala de aula",
        "Corredor",
        "Pátio",
        "Banheiro",
        "Entrada/saída da escola",
        "Online / Redes sociais"
    ];
    const QUANDO = ["Hoje", "Nesta semana", "Neste mês", "Acontece com frequência"];
    const DESCRICOES = [
        "Relato de apelidos ofensivos e comentários humilhantes durante a aula.",
        "Grupo criou mensagens para ridicularizar colega em rede social.",
        "Aluno foi isolado em atividades em grupo e alvo de piadas.",
        "Empurrões e intimidação no intervalo perto da quadra.",
        "Comentários discriminatórios sobre aparência e origem.",
        "Boatos espalhados para causar medo e exclusão social.",
        "Ameaças verbais recorrentes nos corredores da escola.",
        "Exposição indevida de imagens sem autorização."
    ];

    const TIPO_DISTRIBUICAO = [
        "Bullying verbal",
        "Bullying verbal",
        "Bullying verbal",
        "Bullying verbal",
        "Bullying verbal",
        "Bullying verbal",
        "Bullying verbal",
        "Cyberbullying",
        "Cyberbullying",
        "Cyberbullying",
        "Cyberbullying",
        "Cyberbullying",
        "Bullying físico",
        "Bullying físico",
        "Bullying físico",
        "Bullying físico",
        "Exclusão social",
        "Exclusão social",
        "Exclusão social",
        "Discriminação",
        "Discriminação",
        "Discriminação",
        "Violência psicológica",
        "Violência psicológica",
        "Violência psicológica",
        "Violência psicológica",
        "Violência psicológica",
        "Violência psicológica",
        "Violência psicológica"
    ];

    const STATUS_DISTRIBUICAO = [
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Pendente",
        "Em análise",
        "Em análise",
        "Em análise",
        "Em análise",
        "Em análise",
        "Em análise",
        "Resolvido",
        "Resolvido",
        "Resolvido",
        "Resolvido",
        "Resolvido",
        "Arquivado",
        "Arquivado",
        "Arquivado",
        "Arquivado",
        "Arquivado",
        "Arquivado"
    ];

    function createDate(daysAgo, hour) {
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        date.setHours(hour, 15, 0, 0);
        return date.toISOString();
    }

    function buildFakeDenuncias(total) {
        const rows = [];
        for (let i = 0; i < total; i += 1) {
            const id = 1001 + i;
            const emPicoRecente = i < 6;
            const daysAgo = emPicoRecente ? i : 8 + i * 2;
            rows.push({
                id,
                tipo_situacao: TIPO_DISTRIBUICAO[i] || "Bullying verbal",
                quando: QUANDO[i % QUANDO.length],
                onde: LOCAIS[i % LOCAIS.length],
                com_quem: i % 3 === 0 ? "Comigo" : i % 3 === 1 ? "Com outra pessoa" : "Com um grupo de alunos",
                sabe_vitima: i % 4 === 0 ? "Sim" : "Não",
                descricao_vitima: i % 4 === 0 ? "Aluno(a) da mesma turma." : "",
                sabe_agressor: i % 2 === 0 ? "Sim" : "Não",
                descricao_agressor: i % 2 === 0 ? "Colega identificado(a) pelos relatos." : "",
                descricao: DESCRICOES[i % DESCRICOES.length],
                ja_aconteceu: i % 2 === 0 ? "Sim" : "Não tenho certeza",
                houve_ameaca: i % 5 === 0 ? "Sim" : "Um pouco / Não sei",
                deseja_contato: i % 6 === 0 ? "Sim" : "Não",
                contato: i % 6 === 0 ? `contato${i + 1}@exemplo.com` : "",
                info_adicional: i % 7 === 0 ? "Relato com detalhes adicionais para acompanhamento." : "",
                status: STATUS_DISTRIBUICAO[i] || "Pendente",
                data_envio: createDate(daysAgo, 8 + (i % 10))
            });
        }
        return rows;
    }

    function seedData(forceReplace) {
        const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!forceReplace && Array.isArray(existing) && existing.length > 0) return false;
        if (!forceReplace && localStorage.getItem(SEEDED_FLAG) === "true") return false;

        const fakeDenuncias = buildFakeDenuncias(29);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fakeDenuncias));
        localStorage.setItem(SEEDED_FLAG, "true");
        return true;
    }

    function clearData() {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(SEEDED_FLAG);
    }

    window.seedDenunciasDemo = function seedDenunciasDemo(forceReplace) {
        return seedData(Boolean(forceReplace));
    };

    window.clearDenunciasDemo = clearData;

    seedData(false);
})();
