(function () {
  var EMAIL = "fascicoloinchiaro.team@gmail.com";
  var CHIAVE = "fascicolo-richiesta";
  var CHIAVE_AUTO = "fascicolo-autovalutazione";
  var FORMULE = {
    fascicolo: "Fascicolo preparato da noi",
    strumento: "Accesso allo strumento",
  };

  function testo(valore) {
    return String(valore || "").replace(/\s+/g, " ").trim();
  }

  function formulaDaValore(valore) {
    if (valore === "strumento" || valore === FORMULE.strumento) return "strumento";
    if (valore === "fascicolo" || valore === FORMULE.fascicolo) return "fascicolo";
    return "";
  }

  function leggiQuery() {
    var params = new URLSearchParams(window.location.search);
    return {
      formula: formulaDaValore(params.get("formula") || ""),
      punteggio: testo(params.get("punteggio")),
      fascia: testo(params.get("fascia")),
      segnate: testo(params.get("segnate")),
    };
  }

  function leggiAuto() {
    try {
      var raw = sessionStorage.getItem(CHIAVE_AUTO);
      return raw ? JSON.parse(raw) : null;
    } catch (errore) {
      return null;
    }
  }

  function salvaAuto(dati) {
    try {
      sessionStorage.setItem(CHIAVE_AUTO, JSON.stringify(dati));
    } catch (errore) {
      /* la visita resta comunque utilizzabile */
    }
  }

  function mostraAutovalutazione(modulo) {
    var box = document.getElementById("riepilogo-autovalutazione");
    var testoEl = document.getElementById("riepilogo-autovalutazione-testo");
    if (!box || !testoEl) return;
    var query = leggiQuery();
    var salvato = leggiAuto() || {};
    var punteggio = query.punteggio || testo(salvato.punteggio);
    var fascia = query.fascia || testo(salvato.fascia);
    var segnate = query.segnate || testo(salvato.segnate);
    if (!punteggio && !fascia) return;
    if (punteggio || fascia) {
      salvaAuto({
        punteggio: punteggio,
        fascia: fascia,
        segnate: segnate,
      });
    }
    var parti = [];
    if (punteggio) parti.push("Punteggio " + punteggio + " su 100");
    if (fascia) parti.push("fascia «" + fascia + "»");
    if (segnate) parti.push("voci segnate " + segnate + " su 12");
    testoEl.textContent =
      "Dall'autovalutazione: " + parti.join(", ") + ". Il riepilogo entra nel messaggio di richiesta.";
    box.hidden = false;
    box.classList.remove("hidden");
    if (modulo && query.formula) {
      var scelta = modulo.querySelector("input[name='formula'][value='" + query.formula + "']");
      if (scelta) scelta.checked = true;
    }
  }

  function avviso(messaggio) {
    var el = document.getElementById("richiesta-avviso");
    if (!el) return;
    el.hidden = !messaggio;
    el.textContent = messaggio || "";
  }

  function corpoMessaggio(dati) {
    var righe = [
      "Richiesta di preventivo — Fascicolo in Chiaro",
      "",
      "Nome e cognome: " + dati.nome,
      "Email: " + dati.email,
      "Impresa o ente: " + dati.impresa,
      "Ruolo: " + dati.ruolo,
      "Formula scelta: " + dati.formulaEtichetta,
      "Descrizione della commessa: " + (dati.commessa || "Indicazione da completare in risposta"),
    ];
    if (dati.punteggio || dati.fascia) {
      righe.push("");
      righe.push("Autovalutazione del fascicolo SAL");
      if (dati.punteggio) righe.push("Punteggio: " + dati.punteggio + " / 100");
      if (dati.fascia) righe.push("Fascia: " + dati.fascia);
      if (dati.segnate) righe.push("Voci segnate: " + dati.segnate + " su 12");
    }
    righe.push("");
    righe.push("Le due formule sono a pagamento, con prezzo su richiesta.");
    return righe.join("\n");
  }

  function mailtoDa(dati) {
    var oggetto =
      dati.formula === "strumento"
        ? "Richiesta: accesso allo strumento"
        : "Richiesta: fascicolo preparato da voi";
    return (
      "mailto:" +
      EMAIL +
      "?subject=" +
      encodeURIComponent(oggetto) +
      "&body=" +
      encodeURIComponent(dati.testo)
    );
  }

  function preparaModulo() {
    var modulo = document.getElementById("richiesta-modulo");
    if (!modulo) return;
    var query = leggiQuery();
    if (query.formula) {
      var scelta = modulo.querySelector("input[name='formula'][value='" + query.formula + "']");
      if (scelta) scelta.checked = true;
    }
    mostraAutovalutazione(modulo);

    modulo.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var nome = testo(modulo.nome.value);
      var email = testo(modulo.email.value);
      var impresa = testo(modulo.impresa.value);
      var ruoloEl = modulo.querySelector("input[name='ruolo']:checked");
      var formulaEl = modulo.querySelector("input[name='formula']:checked");
      var commessa = testo(modulo.commessa.value);
      if (!nome) {
        avviso("Inserisci nome e cognome.");
        modulo.nome.focus();
        return;
      }
      if (!email || email.indexOf("@") < 1 || email.indexOf(".") < 0) {
        avviso("Inserisci un indirizzo email completo.");
        modulo.email.focus();
        return;
      }
      if (!impresa) {
        avviso("Inserisci l'impresa o l'ente.");
        modulo.impresa.focus();
        return;
      }
      if (!ruoloEl) {
        avviso("Scegli il ruolo.");
        return;
      }
      if (!formulaEl) {
        avviso("Scegli la formula.");
        return;
      }
      avviso("");
      var queryOra = leggiQuery();
      var salvato = leggiAuto() || {};
      var dati = {
        nome: nome,
        email: email,
        impresa: impresa,
        ruolo: ruoloEl.value,
        formula: formulaEl.value,
        formulaEtichetta: FORMULE[formulaEl.value],
        commessa: commessa,
        punteggio: queryOra.punteggio || testo(salvato.punteggio),
        fascia: queryOra.fascia || testo(salvato.fascia),
        segnate: queryOra.segnate || testo(salvato.segnate),
      };
      dati.testo = corpoMessaggio(dati);
      dati.mailto = mailtoDa(dati);
      try {
        sessionStorage.setItem(CHIAVE, JSON.stringify(dati));
      } catch (errore) {
        /* il riepilogo resta nel messaggio di posta */
      }
      window.location.href = dati.mailto;
      window.setTimeout(function () {
        window.location.assign("/richiesta/grazie/");
      }, 400);
    });
  }

  var ultimoAvviso = 0;
  var attesaAvviso = 0;

  function copia(valore, esito, messaggio, richiestaManuale) {
    if (attesaAvviso) {
      window.clearTimeout(attesaAvviso);
      attesaAvviso = 0;
    }
    var id = ++ultimoAvviso;
    function conferma() {
      if (id !== ultimoAvviso) return;
      if (!esito) return;
      esito.hidden = false;
      esito.textContent = messaggio;
    }
    conferma();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(valore).then(conferma, function () {
        if (id !== ultimoAvviso) return;
        window.prompt(richiestaManuale, valore);
      });
      return;
    }
    window.prompt(richiestaManuale, valore);
  }

  function preparaGrazie() {
    var blocco = document.getElementById("grazie-riepilogo");
    if (!blocco) return;
    var dati = null;
    try {
      var raw = sessionStorage.getItem(CHIAVE);
      dati = raw ? JSON.parse(raw) : null;
    } catch (errore) {
      dati = null;
    }
    var testoRichiesta =
      (dati && dati.testo) ||
      "Apri la pagina Richiesta, compila il modulo e torna qui per copiare il riepilogo.";
    blocco.textContent = testoRichiesta;
    var mailto = (dati && dati.mailto) || "mailto:" + EMAIL;
    var apri = document.getElementById("apri-email");
    if (apri) apri.setAttribute("href", mailto);
    var esito = document.getElementById("grazie-esito");
    var copiaTesto = document.getElementById("copia-testo");
    var copiaEmail = document.getElementById("copia-email");
    if (copiaTesto) {
      copiaTesto.addEventListener("click", function () {
        copia(
          testoRichiesta,
          esito,
          "Testo copiato. Puoi incollarlo nel messaggio di posta.",
          "Copia il testo:",
        );
      });
    }
    if (copiaEmail) {
      copiaEmail.addEventListener("click", function () {
        copia(EMAIL, esito, "Indirizzo email copiato: " + EMAIL + ".", "Copia l'indirizzo email:");
      });
    }
  }

  preparaModulo();
  preparaGrazie();
})();
