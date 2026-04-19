(() => {
    "use strict";

    const users = {
        aluno: { password: "aluno123", userType: "aluno" },
        admin: { password: "admin123", userType: "admin" }
    };

    const form = document.getElementById("loginForm");
    const errorMessage = document.getElementById("error-message");
    const errorText = document.getElementById("error-text");

    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!form.checkValidity()) {
            form.classList.add("was-validated");
            return;
        }

        const username = String(document.getElementById("username").value || "").trim();
        const password = String(document.getElementById("password").value || "");
        const userType = String(document.getElementById("user_type").value || "");
        const user = users[username];

        if (!user || user.password !== password || user.userType !== userType) {
            errorText.textContent = "Usuário, senha ou tipo de acesso inválidos.";
            errorMessage.classList.remove("d-none");
            return;
        }

        localStorage.setItem("auth_token", `token_${Date.now()}`);
        localStorage.setItem("user_type", userType);
        localStorage.setItem("username", username);
        errorMessage.classList.add("d-none");

        window.location.href = userType === "admin" ? "admin.html" : "index.html";
    });
})();
