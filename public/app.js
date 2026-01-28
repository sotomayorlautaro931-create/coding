const form = document.getElementById("translatorForm");
const resultCard = document.getElementById("resultCard");
const result = document.getElementById("result");
const previewCard = document.getElementById("previewCard");
const videoPlayer = document.getElementById("videoPlayer");

const parseYouTubeId = (url) => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "");
    }
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v");
    }
  } catch (error) {
    return null;
  }
  return null;
};

const updatePreview = (videoId) => {
  if (!videoId) {
    videoPlayer.removeAttribute("src");
    previewCard.hidden = true;
    return;
  }

  videoPlayer.src = `https://www.youtube.com/embed/${videoId}`;
  previewCard.hidden = false;
};

const renderResult = (payload) => {
  const steps = payload.nextSteps
    .map((step) => `<li>${step}</li>`)
    .join("");

  result.innerHTML = `
    <p><strong>ID de proceso:</strong> ${payload.jobId}</p>
    <p><strong>Video:</strong> ${payload.summary.youtubeUrl}</p>
    <p><strong>Idioma detectado:</strong> ${payload.summary.sourceLang}</p>
    <p><strong>Destino:</strong> ${payload.summary.targetLang}</p>
    <p><strong>Subtítulos:</strong> ${payload.summary.includeSubtitles ? "Sí" : "No"}</p>
    <p><strong>Pasos sugeridos:</strong></p>
    <ol>${steps}</ol>
  `;

  resultCard.hidden = false;
};

const simulateTranslation = (payload) =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ok: true,
        jobId: `job_${Date.now()}`,
        summary: payload,
        nextSteps: [
          "1. Descargar el audio del video.",
          "2. Transcribir el audio con un ASR (Whisper, Azure, etc.).",
          "3. Traducir la transcripción a español LATAM.",
          "4. Sintetizar el audio (TTS) con voz LATAM.",
          "5. Generar y sincronizar subtítulos (SRT/VTT).",
          "6. Renderizar el video final con el nuevo audio y/o subtítulos."
        ]
      });
    }, 700);
  });

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
  payload.includeSubtitles = formData.get("includeSubtitles") === "on";

  resultCard.hidden = true;
  result.innerHTML = "";
  previewCard.hidden = true;

  if (!payload.youtubeUrl) {
    result.innerHTML = "<p class=\"error\">Ingresa un enlace de YouTube válido.</p>";
    resultCard.hidden = false;
    return;
  }

  const videoId = parseYouTubeId(payload.youtubeUrl);
  if (!videoId) {
    result.innerHTML = "<p class=\"error\">No pudimos detectar el ID del video. Verifica el enlace.</p>";
    resultCard.hidden = false;
    return;
  }

  updatePreview(videoId);

  try {
    const data = await simulateTranslation(payload);
    renderResult(data);
  } catch (error) {
    result.innerHTML = `<p class="error">${error.message}</p>`;
    resultCard.hidden = false;
  }
});
