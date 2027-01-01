(function () {
  var CHIAVE = "fascicolo-invito-app";
  var invito = document.getElementById("invito-app");
  var installa = document.getElementById("invito-app-installa");
  var chiudi = document.getElementById("invito-app-chiudi");
  var differito = null;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js", { scope: "/" });
  }

  function nascosto() {
    try {
      return localStorage.getItem(CHIAVE) === "chiuso";
    } catch (errore) {
      return false;
    }
  }

  function mostra() {
    if (!invito || nascosto()) return;
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    invito.hidden = false;
  }

  window.addEventListener("beforeinstallprompt", function (evento) {
    evento.preventDefault();
    differito = evento;
    mostra();
  });

  if (installa) {
    installa.addEventListener("click", function () {
      if (!differito) return;
      differito.prompt();
      differito.userChoice.finally(function () {
        differito = null;
        if (invito) invito.hidden = true;
      });
    });
  }

  if (chiudi) {
    chiudi.addEventListener("click", function () {
      try {
        localStorage.setItem(CHIAVE, "chiuso");
      } catch (errore) {
        /* la chiusura resta valida per questa visita */
      }
      if (invito) invito.hidden = true;
    });
  }
})();
