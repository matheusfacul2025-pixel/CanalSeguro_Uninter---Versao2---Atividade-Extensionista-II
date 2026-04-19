(function () {
    "use strict";

    function logout() {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user_type");
        localStorage.removeItem("username");
        window.location.href = "login.html";
    }

    window.logout = logout;
})();
