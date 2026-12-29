(function () {
  var blocco = document.getElementById("video-presentazione");
  if (!blocco) return;

  var video = blocco.querySelector("video");
  var palco = blocco.querySelector(".video-palco");
  var copertina = blocco.querySelector(".video-copertina");
  var avvio = blocco.querySelector(".video-avvio");
  var comandi = blocco.querySelector(".video-comandi");
  var playPausa = blocco.querySelector(".video-play");
  var avanzamento = blocco.querySelector(".video-avanzamento");
  var audio = blocco.querySelector(".video-audio");
  if (!video || !palco || !comandi || !playPausa || !avanzamento || !audio) return;

  video.controls = false;
  video.removeAttribute("controls");
  blocco.classList.add("video-pronto");
  if (avvio) avvio.hidden = false;
  comandi.hidden = false;

  function formatoTempo(secondi) {
    if (!isFinite(secondi) || secondi < 0) return "0:00";
    var m = Math.floor(secondi / 60);
    var s = Math.floor(secondi % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function aggiornaPlay() {
    var inCorso = !video.paused && !video.ended;
    playPausa.textContent = inCorso ? "Pausa" : "Riproduci";
    playPausa.setAttribute("aria-label", inCorso ? "Pausa" : "Riproduci");
    if (avvio) avvio.hidden = inCorso;
    if (copertina) copertina.hidden = inCorso || video.currentTime > 0;
  }

  function aggiornaAudio() {
    var muto = video.muted || video.volume === 0;
    audio.textContent = muto ? "Attiva audio" : "Disattiva audio";
    audio.setAttribute("aria-label", muto ? "Attiva audio" : "Disattiva audio");
    audio.setAttribute("aria-pressed", muto ? "true" : "false");
  }

  function aggiornaAvanzamento() {
    var durata = video.duration;
    if (isFinite(durata) && durata > 0) {
      avanzamento.max = String(durata);
      avanzamento.value = String(video.currentTime);
      avanzamento.setAttribute(
        "aria-valuetext",
        formatoTempo(video.currentTime) + " di " + formatoTempo(durata),
      );
    }
  }

  function avvia() {
    var play = video.play();
    if (play && typeof play.catch === "function") play.catch(function () {});
  }

  function commutaPlay() {
    if (video.paused || video.ended) avvia();
    else video.pause();
  }

  playPausa.addEventListener("click", commutaPlay);
  if (avvio) avvio.addEventListener("click", commutaPlay);
  palco.addEventListener("click", function (evento) {
    if (evento.target === video || evento.target === copertina) commutaPlay();
  });

  avanzamento.addEventListener("input", function () {
    var valore = Number(avanzamento.value);
    if (isFinite(valore)) video.currentTime = valore;
  });

  audio.addEventListener("click", function () {
    video.muted = !video.muted;
    aggiornaAudio();
  });

  video.addEventListener("play", aggiornaPlay);
  video.addEventListener("pause", aggiornaPlay);
  video.addEventListener("ended", aggiornaPlay);
  video.addEventListener("timeupdate", aggiornaAvanzamento);
  video.addEventListener("durationchange", aggiornaAvanzamento);
  video.addEventListener("loadedmetadata", aggiornaAvanzamento);
  video.addEventListener("volumechange", aggiornaAudio);

  aggiornaPlay();
  aggiornaAudio();
  aggiornaAvanzamento();
})();
