(() => {
    "use strict";

    const form = document.getElementById("denunciaForm");
    if (!form) return;

    const successMessage = document.getElementById("successMessage");
    const errorMessage = document.getElementById("error-message");
    const errorText = document.getElementById("error-text");
    const contadorDescricao = document.getElementById("descricaoContador");
    const descricao = form.querySelector("textarea[name='descricao']");
    const btnLimpar = document.getElementById("btnLimparForm");

    const outroTipo = document.getElementById("outro_tipo");
    const outroLocal = document.getElementById("outro_local");
    const contatoInput = document.getElementById("contato");
    const descricaoVitima = document.getElementById("descricao_vitima");
    const descricaoAgressor = document.getElementById("descricao_agressor");

    function toggleConditionalField(radioName, radioValue, field) {
        const selected = form.querySelector(`input[name="${radioName}"]:checked`);
        const show = selected && selected.value === radioValue;
        field.classList.toggle("d-none", !show);
        if (!show) field.value = "";
    }

    function getDenuncias() {
        return JSON.parse(localStorage.getItem("denuncias") || "[]");
    }

    function setDenuncias(items) {
        localStorage.setItem("denuncias", JSON.stringify(items));
    }

    form.addEventListener("change", () => {
        toggleConditionalField("tipo_situacao", "Outro", outroTipo);
        toggleConditionalField("onde", "Outro local", outroLocal);
        toggleConditionalField("deseja_contato", "Sim", contatoInput);
        toggleConditionalField("sabe_vitima", "Sim", descricaoVitima);
        toggleConditionalField("sabe_agressor", "Sim", descricaoAgressor);
    });

    if (descricao && contadorDescricao) {
        descricao.addEventListener("input", () => {
            contadorDescricao.textContent = String(descricao.value.length);
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!form.checkValidity()) {
            form.classList.add("was-validated");
            return;
        }

        try {
            const payload = Object.fromEntries(new FormData(form).entries());
            payload.id = Date.now();
            payload.data_envio = new Date().toISOString();
            payload.status = "Pendente";

            const denuncias = getDenuncias();
            denuncias.unshift(payload);
            setDenuncias(denuncias);

            errorMessage.classList.add("d-none");
            successMessage.classList.remove("d-none");
            successMessage.scrollIntoView({ behavior: "smooth", block: "center" });
            form.reset();
            contadorDescricao.textContent = "0";
        } catch (error) {
            errorText.textContent = "Não foi possível enviar sua denúncia agora.";
            errorMessage.classList.remove("d-none");
        }
    });

    if (btnLimpar) {
        btnLimpar.addEventListener("click", () => {
            form.reset();
            form.classList.remove("was-validated");
            contadorDescricao.textContent = "0";
            [outroTipo, outroLocal, contatoInput, descricaoVitima, descricaoAgressor].forEach((el) => {
                if (!el) return;
                el.classList.add("d-none");
                el.value = "";
            });
        });
    }
})();
