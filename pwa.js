(function () {
  var CHIAVE = "fascicolo-invito-app";
  var TRENTA_GIORNI = 30 * 24 * 60 * 60 * 1000;
  var invito = document.getElementById("invito-app");
  var installa = document.getElementById("invito-app-installa");
  var chiudi = document.getElementById("invito-app-chiudi");
  var differito = null;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js", { scope: "/" });
  }

  function dispositivoIos() {
    var ua = navigator.userAgent || "";
    if (/(iPhone|iPad|iPod)/.test(ua)) return true;
    return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }

  function giaApp() {
    if (navigator.standalone === true) return true;
    try {
      return window.matchMedia("(display-mode: standalone)").matches;
    } catch (errore) {
      return false;
    }
  }

  function nascosto() {
    try {
      var valore = localStorage.getItem(CHIAVE);
      if (valore == null || valore === "") return false;
      var quando = Number(valore);
      if (!isFinite(quando)) return false;
      return Date.now() - quando < TRENTA_GIORNI;
    } catch (errore) {
      return false;
    }
  }

  function salvaChiusura() {
    try {
      localStorage.setItem(CHIAVE, String(Date.now()));
    } catch (errore) {
      /* la chiusura resta valida per questa visita */
    }
  }

  function iconaCondividi() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "1.1em");
    svg.setAttribute("height", "1.1em");
    svg.setAttribute("aria-label", "Condividi");
    svg.setAttribute("role", "img");
    svg.setAttribute("focusable", "false");
    var riquadro = document.createElementNS("http://www.w3.org/2000/svg", "path");
    riquadro.setAttribute(
      "d",
      "M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16",
    );
    riquadro.setAttribute("fill", "none");
    riquadro.setAttribute("stroke", "currentColor");
    riquadro.setAttribute("stroke-width", "1.8");
    riquadro.setAttribute("stroke-linecap", "round");
    riquadro.setAttribute("stroke-linejoin", "round");
    var freccia = document.createElementNS("http://www.w3.org/2000/svg", "path");
    freccia.setAttribute("d", "M12 15V3.5M8.2 7.2 12 3.5l3.8 3.7");
    freccia.setAttribute("fill", "none");
    freccia.setAttribute("stroke", "currentColor");
    freccia.setAttribute("stroke-width", "1.8");
    freccia.setAttribute("stroke-linecap", "round");
    freccia.setAttribute("stroke-linejoin", "round");
    svg.appendChild(riquadro);
    svg.appendChild(freccia);
    return svg;
  }

  function preparaIos() {
    if (!invito) return;
    var testo = invito.querySelector("p");
    if (testo) {
      testo.replaceChildren(
        document.createTextNode("Per installare l'app tocca "),
        iconaCondividi(),
        document.createTextNode(" e poi «Aggiungi alla schermata Home»."),
      );
    }
    if (installa) installa.hidden = true;
    invito.classList.add("invito-app-ios");
  }

  function mostra() {
    if (!invito || nascosto() || giaApp()) return;
    invito.hidden = false;
  }

  if (dispositivoIos()) {
    preparaIos();
    mostra();
  } else {
    window.addEventListener("beforeinstallprompt", function (evento) {
      evento.preventDefault();
      differito = evento;
      mostra();
    });
  }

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
      salvaChiusura();
      if (invito) invito.hidden = true;
    });
  }
})();
