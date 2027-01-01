"use strict";

const config = window.STORY_CONFIG;
const screen = document.getElementById("screen");
const sceneController = window.SceneController;
const answerStore = window.AnswerStore;
const welcomeLayer = document.getElementById("welcome-layer");
const startButton = document.getElementById("start-button");
const listenButton = document.getElementById("listen-button");
const restartButton = document.getElementById("restart-button");
const movementStatus = document.getElementById("movement-status");
const sceneHeading = document.getElementById("scene-heading");
const audioControls = document.getElementById("audio-controls");
const playPauseButton = document.getElementById("play-pause-button");
const timeline = document.getElementById("timeline");
const timeReadout = document.getElementById("time-readout");
const volume = document.getElementById("volume");
const skipButton = document.getElementById("skip-button");
const lyricBox = document.getElementById("lyric-box");
const lyricLine = document.getElementById("lyric-line");
const endingCard = document.getElementById("ending-card");
const answerResult = document.getElementById("answer-result");
const audio = new Audio();
const state = {
  mode: "story",
  source: "none",
  running: false,
  paused: false,
  time: 0,
  previewValue: 0,
  previewStarted: 0,
  lastLyric: "",
  lyrics: [],
  raf: 0
};

audio.preload = "none";
audio.volume = Number(volume.value);

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const min = Math.floor(safe / 60);
  const sec = String(safe % 60).padStart(2, "0");
  return min + ":" + sec;
}

function displayDuration() {
  return formatTime(config.duration);
}

function parseLrc(source) {
  const lines = [];
  source.split(/\r?\n/).forEach(function (line) {
    const matches = Array.from(line.matchAll(/\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g));
    const text = line.replace(/\[[^\]]*\]/g, "").trim();
    if (!text || !matches.length) return;
    matches.forEach(function (match) {
      const fraction = match[3] ? Number("0." + match[3]) : 0;
      lines.push({ time: Number(match[1]) * 60 + Number(match[2]) + fraction, text: text });
    });
  });
  return lines.sort(function (a, b) { return a.time - b.time; });
}

fetch(config.lyrics, { cache: "no-store" })
  .then(function (response) { return response.ok ? response.text() : ""; })
  .then(function (source) { state.lyrics = parseLrc(source); })
  .catch(function () { state.lyrics = []; });

function cueAt(time) {
  let cue = config.cues[0];
  for (let i = 1; i < config.cues.length; i += 1) {
    if (time < config.cues[i].time) break;
    cue = config.cues[i];
  }
  return cue;
}

function showCue(cue) { sceneController.show(cue); }

function normalizedAudioTime() {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    return audio.currentTime * config.duration / audio.duration;
  }
  return audio.currentTime;
}

function currentTime() {
  if (state.source === "audio") return normalizedAudioTime();
  if (state.source === "preview" && state.running && !state.paused) {
    return Math.min(config.duration, state.previewValue + (performance.now() - state.previewStarted) / 1000);
  }
  return state.time;
}

function updateLyrics(songSeconds) {
  let line = null;
  for (let i = 0; i < state.lyrics.length; i += 1) {
    if (songSeconds < state.lyrics[i].time) break;
    line = state.lyrics[i];
  }
  const text = line ? line.text : "";
  if (text !== state.lastLyric) {
    state.lastLyric = text;
    lyricLine.textContent = text;
  }
  lyricBox.hidden = !text || state.mode !== "story";
  if (state.mode === "listen") lyricBox.hidden = !text;
}

function paint() {
  if (!state.running || state.paused) {
    state.raf = 0;
    return;
  }
  const time = Math.min(config.duration, Math.max(0, currentTime()));
  state.time = time;
  if (state.mode === "story") showCue(cueAt(time));
  const songSeconds = state.source === "audio" ? audio.currentTime : time;
  updateLyrics(songSeconds);
  timeline.value = String(time);
  timeReadout.textContent = formatTime(time) + " / " + displayDuration();
  endingCard.hidden = state.mode !== "story" || time < config.choiceTime;
  if (time >= config.duration || (state.source === "audio" && audio.ended)) {
    finishStory();
    return;
  }
  state.raf = requestAnimationFrame(paint);
}

function updatePlaybackButton() {
  playPauseButton.textContent = state.paused ? "ادامه" : "مکث";
  playPauseButton.setAttribute("aria-label", state.paused ? "ادامه‌ی آهنگ" : "مکث آهنگ");
}

function switchToPreview(message) {
  if (!state.running || state.source === "preview") return;
  state.time = Math.max(0, state.time);
  state.source = "preview";
  state.previewValue = state.time;
  state.previewStarted = performance.now();
  state.paused = false;
  updatePlaybackButton();
  movementStatus.textContent = message;
  if (!state.raf) state.raf = requestAnimationFrame(paint);
}

audio.addEventListener("error", function () {
  switchToPreview("فایل MP3 هنوز در پوشه‌ی audio نیست؛ پیش‌نمایش بی‌صدا ادامه دارد.");
});

audio.addEventListener("ended", function () {
  if (state.source === "audio") finishStory();
});

async function startExperience(mode) {
  if (state.running) return;
  state.mode = mode;
  state.running = true;
  state.paused = false;
  state.time = 0;
  state.previewValue = 0;
  state.lastLyric = "";
  state.source = "audio";
  sceneController.setMode(mode);
  welcomeLayer.hidden = true;
  audioControls.hidden = false;
  endingCard.hidden = true;
  answerResult.textContent = "";
  document.querySelectorAll("[data-answer]").forEach(function (option) { option.disabled = false; });
  lyricBox.hidden = true;
  timeline.value = "0";
  timeReadout.textContent = "۰:۰۰ / " + displayDuration();
  audio.volume = Number(volume.value);
  audio.src = config.audio;
  audio.currentTime = 0;
  if (mode === "listen") {
    screen.dataset.scene = "event";
    sceneHeading.textContent = "فقط گوش دادن";
    movementStatus.textContent = "آهنگ و شعر هم‌زمان نمایش داده می‌شوند.";
  } else {
    showCue(config.cues[0]);
  }
  updatePlaybackButton();
  try {
    await audio.play();
  } catch (error) {
    state.source = "preview";
    state.previewStarted = performance.now();
    state.previewValue = 0;
    movementStatus.textContent = "فایل MP3 هنوز در پوشه‌ی audio نیست؛ پیش‌نمایش بی‌صدا ادامه دارد.";
  }
  if (!state.raf) state.raf = requestAnimationFrame(paint);
}

function pauseExperience() {
  if (!state.running) return;
  if (state.source === "audio") {
    if (state.paused) audio.play().catch(function () { switchToPreview("پخش آهنگ در دسترس نیست؛ پیش‌نمایش ادامه دارد."); });
    else audio.pause();
  }
  if (state.source === "preview") {
    if (state.paused) state.previewStarted = performance.now();
    else {
      state.previewValue = currentTime();
      state.time = state.previewValue;
    }
  }
  state.paused = !state.paused;
  updatePlaybackButton();
  if (!state.paused && !state.raf) state.raf = requestAnimationFrame(paint);
}

function seekTo(time) {
  const target = Math.max(0, Math.min(config.duration, Number(time)));
  state.time = target;
  if (state.source === "audio") {
    const trackLength = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : config.duration;
    audio.currentTime = target * trackLength / config.duration;
  } else if (state.source === "preview") {
    state.previewValue = target;
    state.previewStarted = performance.now();
  }
  if (state.mode === "story") showCue(cueAt(target));
  timeline.value = String(target);
  timeReadout.textContent = formatTime(target) + " / " + displayDuration();
  endingCard.hidden = state.mode !== "story" || target < config.choiceTime;
  if (target >= config.duration) finishStory();
}

function finishStory() {
  if (!state.running) return;
  state.time = config.duration;
  state.running = false;
  state.paused = true;
  if (state.source === "audio") audio.pause();
  state.source = "none";
  cancelAnimationFrame(state.raf);
  state.raf = 0;
  timeline.value = String(config.duration);
  timeReadout.textContent = displayDuration() + " / " + displayDuration();
  endingCard.hidden = state.mode !== "story";
  if (state.mode === "story") showCue(config.cues[config.cues.length - 1]);
  updatePlaybackButton();
}

function resetExperience() {
  state.running = false;
  state.paused = false;
  state.source = "none";
  state.time = 0;
  state.previewValue = 0;
  state.lastLyric = "";
  cancelAnimationFrame(state.raf);
  state.raf = 0;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  welcomeLayer.hidden = false;
  audioControls.hidden = true;
  endingCard.hidden = true;
  lyricBox.hidden = true;
  answerResult.textContent = "";
  document.querySelectorAll("[data-answer]").forEach(function (option) { option.disabled = false; });
  sceneController.reset();
  sceneHeading.textContent = "";
  movementStatus.textContent = "سجاد کنار ورودی ایستاده است.";
  startButton.disabled = false;
  listenButton.disabled = false;
  timeline.value = "0";
  timeReadout.textContent = "۰:۰۰ / " + displayDuration();
  updatePlaybackButton();
}

startButton.addEventListener("click", function () { startExperience("story"); });
listenButton.addEventListener("click", function () { startExperience("listen"); });
restartButton.addEventListener("click", resetExperience);
playPauseButton.addEventListener("click", pauseExperience);
volume.addEventListener("input", function () { audio.volume = Number(volume.value); });
timeline.addEventListener("input", function () { if (state.running) seekTo(timeline.value); });
skipButton.addEventListener("click", function () {
  const next = config.cues.find(function (cue) { return cue.time > state.time + 0.1; });
  seekTo(next ? next.time : config.duration);
});

answerStore.bind(answerResult);
sceneController.reset();
timeline.max = String(config.duration);
updatePlaybackButton();
