(function () {
  var modulo = document.getElementById("autovalutazione-modulo");
  if (!modulo) return;

  var PUNTI = { pronto: 2, parziale: 1, preparare: 0 };
  var ETICHETTE = { pronto: "Pronto", parziale: "Parziale", preparare: "Da preparare" };
  var TOTALE = 12;
  var MASSIMO = TOTALE * 2;

  var FASCE = {
    attesa: {
      etichetta: "In attesa delle risposte",
      testo:
        "Segna ogni voce con Pronto, Parziale o Da preparare. Il punteggio da 0 a 100 si aggiorna subito, su questo dispositivo.",
    },
    pronto: {
      etichetta: "Pronto per l'istruttoria",
      testo:
        "Le voci segnate coprono contratto, SAL, quadro economico e documenti. Il passo successivo è la pagina Offerta, con prezzo su richiesta.",
    },
    quasi: {
      etichetta: "Quasi allineato",
      testo:
        "La commessa è in ordine su gran parte delle voci. Restano pochi atti o flussi da chiudere prima della richiesta a banca o finanziatore.",
    },
    parziale: {
      etichetta: "Preparazione parziale",
      testo:
        "Una parte delle voci è pronta. Le priorità sotto indicano gli atti e i flussi da completare per l'istruttoria.",
    },
    preparare: {
      etichetta: "Da preparare",
      testo:
        "Diverse voci operative restano da allestire. Parti dalle priorità sotto, poi apri la pagina Offerta per il fascicolo a pagamento.",
    },
  };

  function fascia(punteggio, segnate) {
    if (segnate === 0) return FASCE.attesa;
    if (punteggio >= 90) return FASCE.pronto;
    if (punteggio >= 70) return FASCE.quasi;
    if (punteggio >= 40) return FASCE.parziale;
    return FASCE.preparare;
  }

  function testoVuoto(segnate) {
    if (segnate === 0) {
      return "Segna le voci per vedere le priorità. Compaiono prima gli atti da preparare, poi quelli parziali.";
    }
    if (segnate < TOTALE) {
      return "Le voci già segnate risultano pronte. Completa le voci ancora aperte per chiudere la lettura.";
    }
    return "Le dodici voci risultano pronte. Resta da aprire la pagina Offerta e da chiedere il preventivo.";
  }

  function aggiorna() {
    var voci = modulo.querySelectorAll("[data-voce]");
    var punti = 0;
    var segnate = 0;
    var aperte = [];

    voci.forEach(function (voce, ordine) {
      var scelto = voce.querySelector("input[type='radio']:checked");
      if (!scelto) return;
      var stato = scelto.value;
      punti += PUNTI[stato] || 0;
      segnate += 1;
      if (stato === "preparare" || stato === "parziale") {
        aperte.push({
          stato: stato,
          peso: stato === "preparare" ? 2 : 1,
          ordine: ordine,
          priorita: voce.getAttribute("data-priorita") || "",
        });
      }
    });

    var punteggio = Math.round((punti / MASSIMO) * 100);
    var banda = fascia(punteggio, segnate);
    aperte.sort(function (a, b) {
      return b.peso - a.peso || a.ordine - b.ordine;
    });
    aperte = aperte.slice(0, 4);

    var fasciaEl = document.getElementById("esito-fascia");
    var punteggioEl = document.getElementById("esito-punteggio");
    var testoEl = document.getElementById("esito-testo");
    var segnateEl = document.getElementById("esito-segnate");
    var barra = document.getElementById("esito-barra");
    var metro = document.getElementById("esito-metro");
    var vuoto = document.getElementById("priorita-vuoto");
    var elenco = document.getElementById("priorita-elenco");

    if (fasciaEl) fasciaEl.textContent = banda.etichetta;
    if (punteggioEl) punteggioEl.textContent = String(punteggio);
    if (testoEl) testoEl.textContent = banda.testo;
    if (segnateEl) {
      segnateEl.textContent =
        "Voci segnate: " +
        segnate +
        " su " +
        TOTALE +
        ". Il punteggio usa tutte e dodici le voci: quelle ancora aperte restano a zero finché le segni.";
    }
    if (barra) barra.style.width = punteggio + "%";
    if (metro) metro.setAttribute("aria-valuenow", String(punteggio));

    var servizio = document.querySelector("a[href^='/richiesta/?formula=fascicolo']");
    var strumento = document.querySelector("a[href^='/richiesta/?formula=strumento']");
    var query =
      "&punteggio=" +
      encodeURIComponent(String(punteggio)) +
      "&fascia=" +
      encodeURIComponent(banda.etichetta) +
      "&segnate=" +
      encodeURIComponent(String(segnate));
    if (servizio) servizio.setAttribute("href", "/richiesta/?formula=fascicolo" + query);
    if (strumento) strumento.setAttribute("href", "/richiesta/?formula=strumento" + query);
    try {
      sessionStorage.setItem(
        "fascicolo-autovalutazione",
        JSON.stringify({
          punteggio: punteggio,
          fascia: banda.etichetta,
          segnate: segnate,
        }),
      );
    } catch (errore) {
      /* la lettura resta sul dispositivo */
    }

    if (elenco && vuoto) {
      elenco.innerHTML = "";
      if (aperte.length === 0) {
        vuoto.hidden = false;
        vuoto.textContent = testoVuoto(segnate);
        elenco.classList.add("hidden");
      } else {
        vuoto.hidden = true;
        elenco.classList.remove("hidden");
        aperte.forEach(function (voce) {
          var item = document.createElement("li");
          var stato = document.createElement("span");
          stato.className = "font-semibold";
          stato.textContent = ETICHETTE[voce.stato] + ".";
          item.appendChild(stato);
          item.appendChild(document.createTextNode(" " + voce.priorita));
          elenco.appendChild(item);
        });
      }
    }
  }

  modulo.addEventListener("change", aggiorna);
  modulo.addEventListener("reset", function () {
    window.setTimeout(aggiorna, 0);
  });
  aggiorna();
})();
