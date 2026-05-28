"use strict";

const state = {
  assets: [],
  audio: null,
  beatMarkers: [],
  waveform: [],
  bpm: null,
  timeline: [],
  selectedAssetId: null,
  selectedClipId: null,
  characters: [],
  characterCues: [],
  pendingCharacterImage: null,
  transcript: "",
  characterCueDuration: 3.2,
  transitionMode: "auto",
  transitionIntensity: 0.55,
  pacingMode: "balanced",
  imageMotion: "kenburns",
  minImageSeconds: 5,
  crop: {
    aspect: "16:9",
    zoom: 1,
    panX: 0,
    panY: 0,
    fillMode: "blur"
  },
  filters: {
    brightness: 100,
    contrast: 108,
    saturation: 112,
    warmth: 6
  },
  effects: {
    intensity: 55,
    active: {
      grain: false,
      lightLeak: false,
      scanlines: false,
      beatFlash: false,
      spotlight: false,
      prism: false
    }
  },
  export: {
    platform: "youtube4k",
    width: 3840,
    height: 2160,
    fps: 30,
    bitrate: 35
  },
  rights: {
    audioMode: "licensed",
    notes: ""
  },
  playback: {
    playing: false,
    time: 0,
    lastTick: 0,
    duration: 12
  },
  exportJob: null
};

const presets = {
  youtube4k: { width: 3840, height: 2160, ratio: "16:9", bitrate: 35 },
  shorts4k: { width: 2160, height: 3840, ratio: "9:16", bitrate: 35 },
  tiktok: { width: 1080, height: 1920, ratio: "9:16", bitrate: 14 },
  reels: { width: 1080, height: 1920, ratio: "9:16", bitrate: 14 },
  feed45: { width: 1080, height: 1350, ratio: "4:5", bitrate: 12 },
  square: { width: 1080, height: 1080, ratio: "1:1", bitrate: 12 }
};

const resolutionDefaults = {
  "3840x2160": { bitrate: 35 },
  "2560x1440": { bitrate: 22 },
  "1920x1080": { bitrate: 14 },
  "1280x720": { bitrate: 8 },
  "2160x3840": { bitrate: 35 },
  "1440x2560": { bitrate: 22 },
  "1080x1920": { bitrate: 14 },
  "720x1280": { bitrate: 8 },
  "1080x1350": { bitrate: 12 },
  "1080x1080": { bitrate: 12 }
};

const dom = {
  addImageBtn: document.querySelector("#addImageBtn"),
  addVideoBtn: document.querySelector("#addVideoBtn"),
  addAudioBtn: document.querySelector("#addAudioBtn"),
  demoBtn: document.querySelector("#demoBtn"),
  imageInput: document.querySelector("#imageInput"),
  videoInput: document.querySelector("#videoInput"),
  audioInput: document.querySelector("#audioInput"),
  characterImageInput: document.querySelector("#characterImageInput"),
  mediaList: document.querySelector("#mediaList"),
  assetCount: document.querySelector("#assetCount"),
  rightsState: document.querySelector("#rightsState"),
  rightsDetail: document.querySelector("#rightsDetail"),
  licenseNotes: document.querySelector("#licenseNotes"),
  autoSyncBtn: document.querySelector("#autoSyncBtn"),
  playBtn: document.querySelector("#playBtn"),
  transportPlay: document.querySelector("#transportPlay"),
  renderBtn: document.querySelector("#renderBtn"),
  playIcon: document.querySelector("#playIcon use"),
  transportIcon: document.querySelector("#transportIcon use"),
  durationStat: document.querySelector("#durationStat"),
  bpmStat: document.querySelector("#bpmStat"),
  syncStat: document.querySelector("#syncStat"),
  canvasShell: document.querySelector("#canvasShell"),
  previewCanvas: document.querySelector("#previewCanvas"),
  emptyOverlay: document.querySelector("#emptyOverlay"),
  timeScrubber: document.querySelector("#timeScrubber"),
  timecode: document.querySelector("#timecode"),
  waveCanvas: document.querySelector("#waveCanvas"),
  timelineRail: document.querySelector("#timelineRail"),
  beatCount: document.querySelector("#beatCount"),
  clipCount: document.querySelector("#clipCount"),
  transitionMode: document.querySelector("#transitionMode"),
  transitionIntensity: document.querySelector("#transitionIntensity"),
  transitionIntensityOut: document.querySelector("#transitionIntensityOut"),
  pacingMode: document.querySelector("#pacingMode"),
  imageMotion: document.querySelector("#imageMotion"),
  manualClipStatus: document.querySelector("#manualClipStatus"),
  manualClipAsset: document.querySelector("#manualClipAsset"),
  manualClipStart: document.querySelector("#manualClipStart"),
  manualClipDuration: document.querySelector("#manualClipDuration"),
  manualClipTransition: document.querySelector("#manualClipTransition"),
  addManualClipBtn: document.querySelector("#addManualClipBtn"),
  updateManualClipBtn: document.querySelector("#updateManualClipBtn"),
  nudgeClipLeftBtn: document.querySelector("#nudgeClipLeftBtn"),
  nudgeClipRightBtn: document.querySelector("#nudgeClipRightBtn"),
  deleteManualClipBtn: document.querySelector("#deleteManualClipBtn"),
  characterName: document.querySelector("#characterName"),
  characterNotes: document.querySelector("#characterNotes"),
  characterImageBtn: document.querySelector("#characterImageBtn"),
  characterImageName: document.querySelector("#characterImageName"),
  addCharacterBtn: document.querySelector("#addCharacterBtn"),
  characterList: document.querySelector("#characterList"),
  transcriptInput: document.querySelector("#transcriptInput"),
  scanCharactersBtn: document.querySelector("#scanCharactersBtn"),
  characterCueCount: document.querySelector("#characterCueCount"),
  cropZoom: document.querySelector("#cropZoom"),
  cropZoomOut: document.querySelector("#cropZoomOut"),
  blankFillMode: document.querySelector("#blankFillMode"),
  cropPanX: document.querySelector("#cropPanX"),
  cropPanXOut: document.querySelector("#cropPanXOut"),
  cropPanY: document.querySelector("#cropPanY"),
  cropPanYOut: document.querySelector("#cropPanYOut"),
  applyCropBtn: document.querySelector("#applyCropBtn"),
  brightness: document.querySelector("#brightness"),
  brightnessOut: document.querySelector("#brightnessOut"),
  contrast: document.querySelector("#contrast"),
  contrastOut: document.querySelector("#contrastOut"),
  saturation: document.querySelector("#saturation"),
  saturationOut: document.querySelector("#saturationOut"),
  warmth: document.querySelector("#warmth"),
  warmthOut: document.querySelector("#warmthOut"),
  effectStrength: document.querySelector("#effectStrength"),
  effectStrengthOut: document.querySelector("#effectStrengthOut"),
  clearEffectsBtn: document.querySelector("#clearEffectsBtn"),
  platformPreset: document.querySelector("#platformPreset"),
  resolutionPreset: document.querySelector("#resolutionPreset"),
  bitrate: document.querySelector("#bitrate"),
  bitrateOut: document.querySelector("#bitrateOut"),
  exportSummary: document.querySelector("#exportSummary"),
  audioPlayer: document.querySelector("#audioPlayer")
};

const previewCtx = dom.previewCanvas.getContext("2d");
const waveCtx = dom.waveCanvas.getContext("2d");
const effectBuffer = document.createElement("canvas");
const effectBufferCtx = effectBuffer.getContext("2d");
const fillBuffer = document.createElement("canvas");
const fillBufferCtx = fillBuffer.getContext("2d");

function icon(name) {
  return `<svg aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatTime(seconds) {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function shortName(name) {
  return name.length > 34 ? `${name.slice(0, 16)}...${name.slice(-12)}` : name;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}

function assetDurationLabel(asset) {
  if (asset.kind === "image") return `${asset.width} x ${asset.height}`;
  if (asset.kind === "video") return `${formatTime(asset.duration)} video`;
  if (asset.kind === "audio") return `${formatTime(asset.duration)} audio`;
  return "";
}

function getVisualAssets() {
  return state.assets.filter((asset) => asset.kind === "image" || asset.kind === "video");
}

function projectDuration() {
  if (state.audio) return state.audio.duration;
  if (state.timeline.length) return Math.max(...state.timeline.map((clip) => clip.end));
  return Math.max(12, getVisualAssets().length * state.minImageSeconds);
}

function applyIconState() {
  const href = state.playback.playing ? "#icon-pause" : "#icon-play";
  dom.playIcon.setAttribute("href", href);
  dom.transportIcon.setAttribute("href", href);
}

function setToast(message) {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function setupEvents() {
  dom.addImageBtn.addEventListener("click", () => dom.imageInput.click());
  dom.addVideoBtn.addEventListener("click", () => dom.videoInput.click());
  dom.addAudioBtn.addEventListener("click", () => dom.audioInput.click());
  dom.demoBtn.addEventListener("click", loadDemoProject);

  document.querySelectorAll("[data-quick]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.quick;
      if (target === "image") dom.imageInput.click();
      if (target === "video") dom.videoInput.click();
      if (target === "audio") dom.audioInput.click();
    });
  });

  dom.imageInput.addEventListener("change", () => {
    addFiles([...dom.imageInput.files], "image");
    dom.imageInput.value = "";
  });
  dom.videoInput.addEventListener("change", () => {
    addFiles([...dom.videoInput.files], "video");
    dom.videoInput.value = "";
  });
  dom.audioInput.addEventListener("change", () => {
    addFiles([...dom.audioInput.files], "audio");
    dom.audioInput.value = "";
  });
  dom.characterImageBtn.addEventListener("click", () => dom.characterImageInput.click());
  dom.characterImageInput.addEventListener("change", async () => {
    const [file] = dom.characterImageInput.files;
    if (file) await setPendingCharacterImage(file);
    dom.characterImageInput.value = "";
  });
  dom.addCharacterBtn.addEventListener("click", addCharacterFromForm);
  dom.characterList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-character]");
    if (!deleteButton) return;
    deleteCharacter(deleteButton.dataset.deleteCharacter);
  });
  dom.transcriptInput.addEventListener("input", () => {
    state.transcript = dom.transcriptInput.value;
  });
  dom.scanCharactersBtn.addEventListener("click", scanCharacterTranscript);

  dom.mediaList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-asset]");
    if (!deleteButton) return;
    deleteAsset(deleteButton.dataset.deleteAsset);
  });

  dom.autoSyncBtn.addEventListener("click", () => {
    if (state.transcript.trim()) scanCharacterTranscript(false);
    autoSyncTimeline();
    renderAll();
    setToast("Smart sync used transcript topics, characters, and beats.");
  });

  dom.playBtn.addEventListener("click", togglePlayback);
  dom.transportPlay.addEventListener("click", togglePlayback);

  dom.timeScrubber.addEventListener("input", () => {
    const duration = projectDuration();
    const value = Number(dom.timeScrubber.value) / 1000;
    seekTo(value * duration);
  });

  dom.timelineRail.addEventListener("click", (event) => {
    const clipElement = event.target.closest("[data-clip-id]");
    if (!clipElement) return;
    selectTimelineClip(clipElement.dataset.clipId);
  });

  dom.transitionMode.addEventListener("change", () => {
    state.transitionMode = dom.transitionMode.value;
    autoSyncTimeline();
    renderAll();
  });
  dom.transitionIntensity.addEventListener("input", () => {
    state.transitionIntensity = Number(dom.transitionIntensity.value) / 100;
    dom.transitionIntensityOut.value = dom.transitionIntensity.value;
    renderPreviewFrame();
  });
  dom.pacingMode.addEventListener("change", () => {
    state.pacingMode = dom.pacingMode.value;
    autoSyncTimeline();
    renderAll();
  });
  dom.imageMotion.addEventListener("change", () => {
    state.imageMotion = dom.imageMotion.value;
    renderPreviewFrame();
    updateExportSummary();
  });

  dom.addManualClipBtn.addEventListener("click", addManualTimelineClip);
  dom.updateManualClipBtn.addEventListener("click", updateSelectedTimelineClip);
  dom.deleteManualClipBtn.addEventListener("click", deleteSelectedTimelineClip);
  dom.nudgeClipLeftBtn.addEventListener("click", () => nudgeSelectedTimelineClip(-0.5));
  dom.nudgeClipRightBtn.addEventListener("click", () => nudgeSelectedTimelineClip(0.5));

  document.querySelectorAll("[data-ratio]").forEach((button) => {
    button.addEventListener("click", () => {
      applyRatioResolution(button.dataset.ratio);
      resizePreviewCanvas();
      renderAll();
    });
  });

  dom.cropZoom.addEventListener("input", () => {
    state.crop.zoom = Number(dom.cropZoom.value) / 100;
    dom.cropZoomOut.value = `${dom.cropZoom.value}%`;
    syncGlobalCropToTimeline();
    renderPreviewFrame();
  });
  dom.blankFillMode.addEventListener("change", () => {
    state.crop.fillMode = dom.blankFillMode.value;
    syncGlobalCropToTimeline();
    renderPreviewFrame();
    updateExportSummary();
  });
  dom.cropPanX.addEventListener("input", () => {
    state.crop.panX = Number(dom.cropPanX.value);
    dom.cropPanXOut.value = dom.cropPanX.value;
    syncGlobalCropToTimeline();
    renderPreviewFrame();
  });
  dom.cropPanY.addEventListener("input", () => {
    state.crop.panY = Number(dom.cropPanY.value);
    dom.cropPanYOut.value = dom.cropPanY.value;
    syncGlobalCropToTimeline();
    renderPreviewFrame();
  });
  dom.applyCropBtn.addEventListener("click", () => {
    syncGlobalCropToTimeline();
    setToast("Crop applied to every visual clip.");
    renderAll();
  });

  ["brightness", "contrast", "saturation", "warmth"].forEach((key) => {
    dom[key].addEventListener("input", () => {
      state.filters[key] = Number(dom[key].value);
      dom[`${key}Out`].value = dom[key].value;
      renderPreviewFrame();
    });
  });

  document.querySelectorAll("[data-effect]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.effect;
      state.effects.active[key] = !state.effects.active[key];
      renderAll();
    });
  });
  dom.effectStrength.addEventListener("input", () => {
    state.effects.intensity = Number(dom.effectStrength.value);
    dom.effectStrengthOut.value = dom.effectStrength.value;
    renderPreviewFrame();
    updateExportSummary();
  });
  dom.clearEffectsBtn.addEventListener("click", () => {
    Object.keys(state.effects.active).forEach((key) => {
      state.effects.active[key] = false;
    });
    renderAll();
    setToast("Effects cleared.");
  });

  dom.platformPreset.addEventListener("change", () => {
    const preset = presets[dom.platformPreset.value];
    state.export.platform = dom.platformPreset.value;
    applyExportResolution(`${preset.width}x${preset.height}`, preset.bitrate);
    dom.bitrate.value = String(preset.bitrate);
    dom.bitrateOut.value = String(preset.bitrate);
    resizePreviewCanvas();
    renderAll();
  });

  dom.resolutionPreset.addEventListener("change", () => {
    applyExportResolution(dom.resolutionPreset.value);
    resizePreviewCanvas();
    renderAll();
  });

  dom.bitrate.addEventListener("input", () => {
    state.export.bitrate = Number(dom.bitrate.value);
    dom.bitrateOut.value = dom.bitrate.value;
    updateExportSummary();
  });

  dom.renderBtn.addEventListener("click", renderVideoFile);

  document.querySelectorAll("[data-audio-mode]").forEach((button) => {
    button.addEventListener("click", async () => {
      document.querySelectorAll("[data-audio-mode]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      state.rights.audioMode = button.dataset.audioMode;
      if (state.rights.audioMode === "safe") {
        await replaceWithSafeBeat();
      }
      applyAudioRightsMode();
      renderAll();
    });
  });

  dom.licenseNotes.addEventListener("input", () => {
    state.rights.notes = dom.licenseNotes.value;
    updateExportSummary();
  });

  dom.audioPlayer.addEventListener("ended", () => {
    pausePlayback();
    seekTo(0);
  });

  window.addEventListener("resize", () => {
    drawWaveform();
    renderTimelineRail();
  });
}

async function addFiles(files, kind) {
  for (const file of files) {
    if (kind === "image") await addImageFile(file);
    if (kind === "video") await addVideoFile(file);
    if (kind === "audio") await addAudioFile(file);
  }
  if (getVisualAssets().length && (state.audio || !state.timeline.length)) {
    autoSyncTimeline();
  }
  renderAll();
}

function deleteAsset(assetId) {
  if (state.exportJob) {
    setToast("Wait for the current render to finish before deleting media.");
    return;
  }

  const asset = state.assets.find((item) => item.id === assetId);
  if (!asset) return;

  if (asset.kind === "video") asset.element.pause();
  if (asset.kind === "audio") {
    dom.audioPlayer.pause();
    dom.audioPlayer.removeAttribute("src");
    dom.audioPlayer.load();
    state.audio = null;
    state.waveform = [];
    state.beatMarkers = [];
    state.bpm = null;
  }

  if (asset.url?.startsWith("blob:")) URL.revokeObjectURL(asset.url);
  state.assets = state.assets.filter((item) => item.id !== assetId);
  state.timeline = state.timeline.filter((clip) => clip.assetId !== assetId);

  if (getVisualAssets().length) autoSyncTimeline();
  else {
    state.timeline = [];
    state.selectedClipId = null;
  }

  state.playback.time = clamp(state.playback.time, 0, projectDuration());
  renderAll();
  setToast(`${asset.kind} removed from the project.`);
}

function loadCharacterImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        file,
        url,
        element: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        name: file.name
      });
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function setPendingCharacterImage(file) {
  if (state.pendingCharacterImage?.url?.startsWith("blob:")) {
    URL.revokeObjectURL(state.pendingCharacterImage.url);
  }
  state.pendingCharacterImage = await loadCharacterImage(file);
  dom.characterImageName.textContent = file.name;
}

async function addCharacterFromForm() {
  const name = dom.characterName.value.trim();
  const notes = dom.characterNotes.value.trim();
  if (!name) {
    setToast("Add a character name first.");
    return;
  }
  if (!state.pendingCharacterImage) {
    setToast("Choose a character image first.");
    return;
  }
  addCharacterProfile(name, notes, state.pendingCharacterImage);
  state.pendingCharacterImage = null;
  dom.characterName.value = "";
  dom.characterNotes.value = "";
  dom.characterImageName.textContent = "No character image selected";
  scanCharacterTranscript(false);
  renderAll();
  setToast(`${name} added to character cues.`);
}

function addCharacterProfile(name, notes, image) {
  const existing = state.characters.find((character) => character.name.toLowerCase() === name.toLowerCase());
  if (existing?.url?.startsWith("blob:")) URL.revokeObjectURL(existing.url);
  const profile = {
    id: existing?.id || uid("character"),
    name,
    notes,
    imageName: image.name,
    url: image.url,
    element: image.element,
    width: image.width,
    height: image.height
  };
  state.characters = existing
    ? state.characters.map((character) => character.id === existing.id ? profile : character)
    : [...state.characters, profile];
  return profile;
}

function deleteCharacter(characterId) {
  const character = state.characters.find((item) => item.id === characterId);
  if (!character) return;
  if (character.url?.startsWith("blob:")) URL.revokeObjectURL(character.url);
  state.characters = state.characters.filter((item) => item.id !== characterId);
  state.characterCues = state.characterCues.filter((cue) => cue.characterId !== characterId);
  renderAll();
  setToast(`${character.name} removed from character cues.`);
}

function scanCharacterTranscript(showToast = true) {
  state.transcript = dom.transcriptInput.value;
  const lines = parseTranscript(state.transcript);
  const duration = projectDuration();
  const cues = [];

  lines.forEach((line) => {
    if (line.time > duration) return;
    state.characters.forEach((character) => {
      if (!characterNameMentioned(line.text, character.name)) return;
      const end = Math.min(duration, line.time + state.characterCueDuration);
      cues.push({
        id: uid("cue"),
        characterId: character.id,
        time: line.time,
        end: Math.min(duration, Math.max(line.time + 1.2, end)),
        line: line.text
      });
    });
  });

  state.characterCues = cues.sort((a, b) => a.time - b.time);
  renderAll();
  if (showToast) setToast(`${state.characterCues.length} character cues created.`);
}

function parseTranscript(transcript) {
  const lines = [];
  let fallbackTime = 0;
  transcript.split(/\r?\n/).forEach((rawLine) => {
    const raw = rawLine.trim();
    if (!raw) return;
    const parsed = parseTimedLine(raw);
    if (parsed) {
      lines.push(parsed);
      fallbackTime = parsed.time + 3;
      return;
    }
    lines.push({ time: fallbackTime, text: raw });
    fallbackTime += 3;
  });
  return lines;
}

function parseTimedLine(line) {
  const match = line.match(/^\s*[\[(]?(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[.,](\d{1,3}))?[\])]?[\s:-]*(.*)$/);
  if (!match) return null;
  const hasHours = typeof match[3] === "string";
  const hours = hasHours ? Number(match[1]) : 0;
  const minutes = hasHours ? Number(match[2]) : Number(match[1]);
  const seconds = hasHours ? Number(match[3]) : Number(match[2]);
  const fraction = match[4] ? Number(`0.${match[4].padEnd(3, "0")}`) : 0;
  const text = (match[5] || "").trim();
  return {
    time: hours * 3600 + minutes * 60 + seconds + fraction,
    text
  };
}

function characterNameMentioned(text, name) {
  const escaped = escapeRegExp(name.trim()).replace(/\s+/g, "\\s+");
  const pattern = new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`, "i");
  return pattern.test(text);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractAssetKeywords(name) {
  return tokenizeTopicText(name.replace(/\.[^.]+$/, ""));
}

function tokenizeTopicText(text) {
  const stopWords = new Set([
    "the", "and", "for", "with", "from", "this", "that", "into", "onto", "video", "image",
    "photo", "scene", "clip", "shot", "demo", "file", "png", "jpg", "jpeg", "mp4", "mov"
  ]);
  return String(text)
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function inferCopyrightRisk(fileName) {
  const name = fileName.toLowerCase();
  return ["copyright", "official", "remix", "label", "spotify", "itunes"].some((term) => name.includes(term));
}

function addImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      state.assets.push({
        id: uid("image"),
        kind: "image",
        name: file.name,
        file,
        url,
        element: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        duration: 0,
        keywords: extractAssetKeywords(file.name),
        licenseStatus: "licensed",
        crop: { ...state.crop }
      });
      resolve();
    };
    img.onerror = reject;
    img.src = url;
  });
}

function addVideoFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.loop = false;
    video.playsInline = true;
    video.preload = "metadata";
    video.addEventListener("loadedmetadata", () => {
      state.assets.push({
        id: uid("video"),
        kind: "video",
        name: file.name,
        file,
        url,
        element: video,
        width: video.videoWidth || 1920,
        height: video.videoHeight || 1080,
        duration: Number.isFinite(video.duration) ? video.duration : 4,
        keywords: extractAssetKeywords(file.name),
        licenseStatus: "licensed",
        crop: { ...state.crop }
      });
      resolve();
    }, { once: true });
    video.onerror = reject;
  });
}

async function addAudioFile(file) {
  const url = URL.createObjectURL(file);
  const buffer = await decodeAudioFile(file);
  const analysis = analyzeAudio(buffer);
  const existingAudio = state.assets.find((asset) => asset.kind === "audio");
  if (existingAudio) {
    URL.revokeObjectURL(existingAudio.url);
    state.assets = state.assets.filter((asset) => asset.id !== existingAudio.id);
  }
  const asset = {
    id: uid("audio"),
    kind: "audio",
    name: file.name,
    file,
    url,
    element: dom.audioPlayer,
    width: 0,
    height: 0,
    duration: buffer.duration,
    buffer,
    licenseStatus: inferCopyrightRisk(file.name) ? "attention" : "licensed"
  };
  state.audio = asset;
  state.assets.push(asset);
  state.waveform = analysis.waveform;
  state.beatMarkers = analysis.beatMarkers;
  state.bpm = analysis.bpm;
  dom.audioPlayer.src = url;
  dom.audioPlayer.load();
  applyAudioRightsMode();
}

async function decodeAudioFile(file) {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const data = await file.arrayBuffer();
  const buffer = await context.decodeAudioData(data);
  await context.close();
  return buffer;
}

function analyzeAudio(buffer) {
  const channel = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;
  const samplesPerFrame = Math.max(256, Math.floor(sampleRate / 60));
  const frames = Math.floor(channel.length / samplesPerFrame);
  const waveform = [];

  let max = 0;
  for (let i = 0; i < frames; i += 1) {
    let sum = 0;
    const offset = i * samplesPerFrame;
    for (let j = 0; j < samplesPerFrame; j += 1) {
      const sample = channel[offset + j] || 0;
      sum += sample * sample;
    }
    const rms = Math.sqrt(sum / samplesPerFrame);
    max = Math.max(max, rms);
    waveform.push(rms);
  }

  const normalized = waveform.map((value) => value / (max || 1));
  const smoothed = normalized.map((value, index, array) => {
    const prev = array[index - 1] || value;
    const next = array[index + 1] || value;
    return (prev + value * 2 + next) / 4;
  });

  const average = smoothed.reduce((sum, value) => sum + value, 0) / (smoothed.length || 1);
  const threshold = Math.min(0.82, Math.max(0.22, average * 1.45));
  const minGap = Math.floor(0.26 * 60);
  const peaks = [];
  let lastPeak = -minGap;

  for (let i = 1; i < smoothed.length - 1; i += 1) {
    const isPeak = smoothed[i] > threshold && smoothed[i] >= smoothed[i - 1] && smoothed[i] > smoothed[i + 1];
    if (isPeak && i - lastPeak >= minGap) {
      peaks.push({ time: i / 60, strength: smoothed[i] });
      lastPeak = i;
    }
  }

  let beatMarkers = peaks.filter((peak) => peak.time > 0.05 && peak.time < buffer.duration - 0.05);
  if (beatMarkers.length < 4) {
    beatMarkers = createFallbackBeats(buffer.duration, 120);
  }

  const intervals = [];
  for (let i = 1; i < beatMarkers.length; i += 1) {
    const gap = beatMarkers[i].time - beatMarkers[i - 1].time;
    if (gap > 0.25 && gap < 1.2) intervals.push(gap);
  }
  intervals.sort((a, b) => a - b);
  const median = intervals[Math.floor(intervals.length / 2)] || 0.5;
  const bpm = Math.round(60 / median);

  const markers = [{ time: 0, strength: 0.7 }, ...beatMarkers];
  if (markers[markers.length - 1].time < buffer.duration) {
    markers.push({ time: buffer.duration, strength: 0.7 });
  }

  return {
    waveform: smoothed,
    beatMarkers: markers,
    bpm
  };
}

function createFallbackBeats(duration, bpm) {
  const gap = 60 / bpm;
  const beats = [];
  for (let time = gap; time < duration; time += gap) {
    beats.push({ time, strength: 0.55 });
  }
  return beats;
}

function autoSyncTimeline() {
  const visuals = getVisualAssets();
  const duration = projectDuration();
  state.playback.duration = duration;
  if (!visuals.length) {
    state.timeline = [];
    return;
  }

  const markers = getUsableBeatMarkers(duration);
  const pace = state.pacingMode === "rapid" ? 2 : state.pacingMode === "phrase" ? 8 : 4;
  const targetClipCount = Math.max(visuals.length, Math.ceil((markers.length - 1) / pace));
  const maxClipsByDuration = Math.max(1, Math.floor(duration / state.minImageSeconds));
  const clipCount = Math.min(targetClipCount, visuals.length, maxClipsByDuration);
  const transcriptLines = parseTranscript(state.transcript);
  const segments = [];

  for (let i = 0; i < clipCount; i += 1) {
    const startIndex = Math.floor((i / clipCount) * (markers.length - 1));
    const endIndex = i === clipCount - 1
      ? markers.length - 1
      : Math.max(startIndex + 1, Math.floor(((i + 1) / clipCount) * (markers.length - 1)));
    const start = i === 0 ? 0 : markers[startIndex].time;
    const end = i === clipCount - 1 ? duration : markers[endIndex].time;
    const asset = selectSmartVisual(visuals, start, end, i, transcriptLines, segments);
    const nextAsset = selectSmartVisual(visuals, end, Math.min(duration, end + state.minImageSeconds), i + 1, transcriptLines, segments, asset.id);
    const strength = markers[startIndex]?.strength || 0.55;
    if (end - start < 0.28) continue;
    segments.push({
      id: uid("clip"),
      assetId: asset.id,
      start,
      end,
      duration: end - start,
      transition: pickTransition(strength, i, asset, nextAsset),
      beatStrength: strength,
      crop: asset.crop ? { ...asset.crop } : { ...state.crop },
      filters: { ...state.filters },
      mediaOffset: asset.kind === "video" ? 0 : 0
    });
  }

  state.timeline = segments;
  if (!state.timeline.some((clip) => clip.id === state.selectedClipId)) {
    state.selectedClipId = state.timeline[0]?.id || null;
  }
}

function getUsableBeatMarkers(duration) {
  let markers = state.beatMarkers.length ? state.beatMarkers : createFallbackBeats(duration, 120);
  markers = markers
    .map((marker) => ({ time: clamp(marker.time, 0, duration), strength: marker.strength || 0.55 }))
    .filter((marker, index, array) => index === 0 || marker.time - array[index - 1].time > 0.08);
  if (!markers.length || markers[0].time !== 0) markers.unshift({ time: 0, strength: 0.7 });
  if (markers[markers.length - 1].time < duration) markers.push({ time: duration, strength: 0.65 });
  return markers;
}

function pickTransition(strength, index, asset, nextAsset) {
  if (state.transitionMode !== "auto") return state.transitionMode;
  if (asset?.kind === "image" && nextAsset?.kind === "image") {
    const imageTransitions = ["fade", "slide", "wipe", "blur", "zoom"];
    return imageTransitions[index % imageTransitions.length];
  }
  if (strength > 0.82) return index % 2 ? "whip" : "glitch";
  if (strength > 0.62) return "zoom";
  return index % 3 === 0 ? "fade" : "match";
}

function selectSmartVisual(visuals, start, end, index, transcriptLines, segments, avoidAssetId = "") {
  const spokenText = transcriptLines
    .filter((line) => line.time >= start - 0.4 && line.time < end + 0.8)
    .map((line) => line.text)
    .join(" ");
  const tokens = tokenizeTopicText(spokenText);
  const characterNames = state.characters
    .filter((character) => characterNameMentioned(spokenText, character.name))
    .flatMap((character) => tokenizeTopicText(character.name));
  const topicTokens = [...tokens, ...characterNames];

  if (topicTokens.length) {
    const scored = visuals
      .map((asset) => {
        const assetTokens = asset.keywords?.length ? asset.keywords : extractAssetKeywords(asset.name);
        const score = assetTokens.reduce((sum, token) => sum + (topicTokens.includes(token) ? 1 : 0), 0);
        const repeatPenalty = asset.id === avoidAssetId || segments.at(-1)?.assetId === asset.id ? 0.35 : 0;
        return { asset, score: score - repeatPenalty };
      })
      .sort((a, b) => b.score - a.score);
    if (scored[0]?.score > 0) return scored[0].asset;
  }

  const fallback = visuals[index % visuals.length];
  if (fallback.id !== avoidAssetId || visuals.length === 1) return fallback;
  return visuals[(index + 1) % visuals.length];
}

function selectRatioButton(ratio) {
  document.querySelectorAll("[data-ratio]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.ratio === ratio);
  });
}

function syncGlobalCropToTimeline() {
  state.assets.forEach((asset) => {
    if (asset.kind === "image" || asset.kind === "video") {
      asset.crop = { ...state.crop };
    }
  });
  state.timeline.forEach((clip) => {
    clip.crop = { ...state.crop };
  });
}

function resetCropFraming() {
  state.crop.zoom = 1;
  state.crop.panX = 0;
  state.crop.panY = 0;
  state.crop.fillMode = state.crop.fillMode || "blur";
  dom.cropZoom.value = "100";
  dom.cropZoomOut.value = "100%";
  dom.cropPanX.value = "0";
  dom.cropPanXOut.value = "0";
  dom.cropPanY.value = "0";
  dom.cropPanYOut.value = "0";
  dom.blankFillMode.value = state.crop.fillMode;
}

function applyRatioResolution(ratio) {
  const longEdge = Math.max(state.export.width, state.export.height);
  const tier = longEdge >= 3000 ? "4k" : longEdge >= 2400 ? "1440" : "1080";
  const ratioResolutions = {
    "16:9": { "4k": "3840x2160", "1440": "2560x1440", "1080": "1920x1080" },
    "9:16": { "4k": "2160x3840", "1440": "1440x2560", "1080": "1080x1920" },
    "1:1": { "4k": "1080x1080", "1440": "1080x1080", "1080": "1080x1080" },
    "4:5": { "4k": "1080x1350", "1440": "1080x1350", "1080": "1080x1350" }
  };
  applyExportResolution(ratioResolutions[ratio]?.[tier] || "1920x1080");
}

function applyExportResolution(value, preferredBitrate) {
  const [width, height] = value.split("x").map(Number);
  const bitrate = preferredBitrate ?? resolutionDefaults[value]?.bitrate ?? state.export.bitrate;
  const nextAspect = ratioFromDimensions(width, height);
  if (nextAspect !== state.crop.aspect) resetCropFraming();
  state.export.width = width;
  state.export.height = height;
  state.export.bitrate = bitrate;
  state.crop.aspect = nextAspect;
  dom.resolutionPreset.value = value;
  dom.bitrate.value = String(bitrate);
  dom.bitrateOut.value = String(bitrate);
  selectRatioButton(state.crop.aspect);
  syncGlobalCropToTimeline();
}

function ratioFromDimensions(width, height) {
  const value = width / height;
  if (Math.abs(value - 16 / 9) < 0.08) return "16:9";
  if (Math.abs(value - 9 / 16) < 0.08) return "9:16";
  if (Math.abs(value - 1) < 0.08) return "1:1";
  return "4:5";
}

function ratioToNumber(ratio) {
  const [w, h] = ratio.split(":").map(Number);
  return w / h;
}

function resizePreviewCanvas() {
  const aspect = state.export.width / state.export.height || ratioToNumber(state.crop.aspect);
  let width = 1280;
  let height = Math.round(width / aspect);
  if (aspect < 1) {
    height = 960;
    width = Math.round(height * aspect);
  }
  dom.previewCanvas.width = width;
  dom.previewCanvas.height = height;
  dom.canvasShell.style.aspectRatio = `${state.export.width} / ${state.export.height}`;
  dom.canvasShell.style.setProperty("--preview-ratio", String(state.export.width / state.export.height));
}

function renderAll() {
  renderMediaList();
  renderCharacterList();
  renderManualTimelineEditor();
  renderEffectControls();
  updateStats();
  drawWaveform();
  renderTimelineRail();
  updateRightsPanel();
  updateExportSummary();
  resizePreviewCanvas();
  renderPreviewFrame();
}

function renderEffectControls() {
  dom.imageMotion.value = state.imageMotion;
  dom.blankFillMode.value = state.crop.fillMode || "blur";
  dom.effectStrength.value = String(state.effects.intensity);
  dom.effectStrengthOut.value = String(state.effects.intensity);
  document.querySelectorAll("[data-effect]").forEach((button) => {
    button.classList.toggle("is-active", Boolean(state.effects.active[button.dataset.effect]));
  });
}

function renderCharacterList() {
  dom.characterCueCount.textContent = `${state.characterCues.length} cues`;
  if (!state.characters.length) {
    dom.characterList.innerHTML = "";
    return;
  }
  dom.characterList.innerHTML = state.characters.map((character) => {
    const safeName = escapeHtml(character.name);
    const safeNote = escapeHtml(character.notes || "No note");
    return `
      <article class="character-card" data-character-id="${character.id}">
        <div class="character-avatar"><img src="${character.url}" alt=""></div>
        <div>
          <span class="character-name" title="${safeName}">${safeName}</span>
          <span class="character-note" title="${safeNote}">${safeNote}</span>
        </div>
        <button class="delete-character" type="button" data-delete-character="${character.id}" title="Delete ${safeName}" aria-label="Delete ${safeName}">
          ${icon("trash")}
        </button>
      </article>
    `;
  }).join("");
}

function renderManualTimelineEditor() {
  const visuals = getVisualAssets();
  const selectedClip = getSelectedClip();
  dom.manualClipAsset.innerHTML = visuals.length
    ? visuals.map((asset) => `<option value="${asset.id}">${escapeHtml(shortName(asset.name))}</option>`).join("")
    : `<option value="">Add visual media first</option>`;
  dom.manualClipAsset.disabled = !visuals.length;

  const hasSelection = Boolean(selectedClip);
  dom.updateManualClipBtn.disabled = !hasSelection;
  dom.deleteManualClipBtn.disabled = !hasSelection;
  dom.nudgeClipLeftBtn.disabled = !hasSelection;
  dom.nudgeClipRightBtn.disabled = !hasSelection;

  if (selectedClip) {
    const asset = state.assets.find((item) => item.id === selectedClip.assetId);
    dom.manualClipStatus.textContent = `Selected ${asset ? shortName(asset.name) : "clip"}`;
    dom.manualClipAsset.value = selectedClip.assetId;
    dom.manualClipStart.value = selectedClip.start.toFixed(1);
    dom.manualClipDuration.value = Math.max(0.3, selectedClip.end - selectedClip.start).toFixed(1);
    dom.manualClipTransition.value = selectedClip.transition;
    return;
  }

  dom.manualClipStatus.textContent = visuals.length ? "Select a clip or add one." : "Add visual media first.";
  dom.manualClipStart.value = state.playback.time.toFixed(1);
  dom.manualClipDuration.value = String(state.minImageSeconds);
  if (visuals.length && !dom.manualClipAsset.value) dom.manualClipAsset.value = visuals[0].id;
}

function renderMediaList() {
  dom.assetCount.textContent = String(state.assets.length);
  if (!state.assets.length) {
    dom.mediaList.innerHTML = "";
    dom.emptyOverlay.classList.remove("is-hidden");
    return;
  }
  dom.emptyOverlay.classList.toggle("is-hidden", getVisualAssets().length > 0);

  dom.mediaList.innerHTML = state.assets.map((asset) => {
    const thumb = renderThumb(asset);
    const statusClass = asset.licenseStatus === "attention" ? "warn" : state.rights.audioMode === "mute" && asset.kind === "audio" ? "muted" : "";
    const safeName = escapeHtml(asset.name);
    const safeShortName = escapeHtml(shortName(asset.name));
    return `
      <article class="media-card" data-asset-id="${asset.id}">
        ${thumb}
        <div>
          <span class="media-name" title="${safeName}">${safeShortName}</span>
          <div class="media-meta">
            <span>${asset.kind}</span>
            <span>${assetDurationLabel(asset)}</span>
          </div>
        </div>
        <div class="media-actions">
          <span class="status-dot ${statusClass}" title="${asset.licenseStatus}"></span>
          <button class="delete-media" type="button" data-delete-asset="${asset.id}" title="Delete ${safeName}" aria-label="Delete ${safeName}">
            ${icon("trash")}
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function renderThumb(asset) {
  if (asset.kind === "image") {
    return `<div class="thumb"><img src="${asset.url}" alt=""></div>`;
  }
  if (asset.kind === "video") {
    return `<div class="thumb"><video src="${asset.url}" muted playsinline></video></div>`;
  }
  return `<div class="thumb">${icon("audio")}</div>`;
}

function getSelectedClip() {
  return state.timeline.find((clip) => clip.id === state.selectedClipId) || null;
}

function selectTimelineClip(clipId) {
  state.selectedClipId = clipId;
  const clip = getSelectedClip();
  if (clip) {
    seekTo(clip.start);
  }
  renderAll();
}

function addManualTimelineClip() {
  const visuals = getVisualAssets();
  if (!visuals.length) {
    setToast("Add image or video media first.");
    return;
  }
  const assetId = dom.manualClipAsset.value || visuals[0].id;
  const duration = projectDuration();
  const lastEnd = state.timeline.length ? Math.max(...state.timeline.map((clip) => clip.end)) : 0;
  const requestedStart = Number(dom.manualClipStart.value);
  const start = clamp(Number.isFinite(requestedStart) ? requestedStart : lastEnd, 0, Math.max(duration - 0.3, 0));
  const requestedDuration = Number(dom.manualClipDuration.value);
  const clipDuration = clamp(Number.isFinite(requestedDuration) ? requestedDuration : state.minImageSeconds, 0.3, Math.max(duration - start, 0.3));
  const clip = {
    id: uid("clip"),
    assetId,
    start,
    end: Math.min(duration, start + clipDuration),
    duration: clipDuration,
    transition: dom.manualClipTransition.value || "fade",
    beatStrength: 0.55,
    crop: { ...state.crop },
    filters: { ...state.filters },
    mediaOffset: 0
  };
  state.timeline.push(clip);
  sortTimeline();
  state.selectedClipId = clip.id;
  seekTo(clip.start);
  renderAll();
  setToast("Clip added to timeline.");
}

function updateSelectedTimelineClip() {
  const clip = getSelectedClip();
  if (!clip) {
    setToast("Select a timeline clip first.");
    return;
  }
  const duration = projectDuration();
  const start = clamp(Number(dom.manualClipStart.value) || 0, 0, Math.max(duration - 0.3, 0));
  const clipDuration = clamp(Number(dom.manualClipDuration.value) || state.minImageSeconds, 0.3, Math.max(duration - start, 0.3));
  clip.assetId = dom.manualClipAsset.value || clip.assetId;
  clip.start = start;
  clip.end = Math.min(duration, start + clipDuration);
  clip.duration = clip.end - clip.start;
  clip.transition = dom.manualClipTransition.value || clip.transition;
  clip.crop = { ...state.crop };
  clip.filters = { ...state.filters };
  sortTimeline();
  seekTo(clip.start);
  renderAll();
  setToast("Clip updated.");
}

function deleteSelectedTimelineClip() {
  const clip = getSelectedClip();
  if (!clip) {
    setToast("Select a timeline clip first.");
    return;
  }
  state.timeline = state.timeline.filter((item) => item.id !== clip.id);
  state.selectedClipId = state.timeline[0]?.id || null;
  renderAll();
  setToast("Clip deleted.");
}

function nudgeSelectedTimelineClip(delta) {
  const clip = getSelectedClip();
  if (!clip) {
    setToast("Select a timeline clip first.");
    return;
  }
  const duration = projectDuration();
  const clipDuration = clip.end - clip.start;
  clip.start = clamp(clip.start + delta, 0, Math.max(0, duration - clipDuration));
  clip.end = clip.start + clipDuration;
  sortTimeline();
  seekTo(clip.start);
  renderAll();
}

function sortTimeline() {
  state.timeline.sort((a, b) => a.start - b.start);
}

function updateStats() {
  const duration = projectDuration();
  const beats = Math.max(0, state.beatMarkers.length - 2);
  dom.durationStat.textContent = formatTime(duration);
  dom.bpmStat.textContent = state.bpm ? `${state.bpm} BPM` : "-- BPM";
  dom.syncStat.textContent = state.timeline.length
    ? (state.transcript.trim() ? "Smart sync" : "Beat sync")
    : "Sync --";
  dom.beatCount.textContent = `${beats} beats`;
  dom.clipCount.textContent = `${state.timeline.length} clips`;
  dom.timecode.textContent = `${formatTime(state.playback.time)} / ${formatTime(duration)}`;
  dom.timeScrubber.value = String(Math.round((state.playback.time / Math.max(duration, 0.001)) * 1000));
}

function drawWaveform() {
  const canvas = dom.waveCanvas;
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.max(600, Math.floor(rect.width * scale));
  canvas.height = Math.floor(82 * scale);
  const ctx = waveCtx;
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0d1015";
  ctx.fillRect(0, 0, width, height);

  const middle = height / 2;
  const waveform = state.waveform.length ? state.waveform : syntheticWaveform(160);
  ctx.lineWidth = Math.max(1, scale);
  ctx.strokeStyle = state.audio ? "#2fc4a7" : "#303743";
  ctx.beginPath();
  waveform.forEach((value, index) => {
    const x = (index / Math.max(1, waveform.length - 1)) * width;
    const y = middle - value * middle * 0.86;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  for (let i = waveform.length - 1; i >= 0; i -= 1) {
    const value = waveform[i];
    const x = (i / Math.max(1, waveform.length - 1)) * width;
    const y = middle + value * middle * 0.86;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = state.audio ? "rgba(47, 196, 167, 0.2)" : "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  ctx.globalAlpha = 1;

  const duration = projectDuration();
  state.beatMarkers.forEach((marker) => {
    const x = (marker.time / Math.max(duration, 0.001)) * width;
    ctx.strokeStyle = "rgba(244, 201, 93, 0.55)";
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  });
}

function syntheticWaveform(length) {
  return Array.from({ length }, (_, index) => {
    const a = Math.sin(index * 0.22) * 0.24;
    const b = Math.sin(index * 0.071) * 0.16;
    return Math.max(0.04, 0.32 + a + b);
  });
}

function renderTimelineRail() {
  const duration = projectDuration();
  const beats = getUsableBeatMarkers(duration);
  const beatHtml = beats.map((marker) => {
    const left = (marker.time / Math.max(duration, 0.001)) * 100;
    return `<span class="beat-marker" style="left:${left}%"></span>`;
  }).join("");

  const clipsHtml = state.timeline.map((clip) => {
    const asset = state.assets.find((item) => item.id === clip.assetId);
    if (!asset) return "";
    const left = (clip.start / Math.max(duration, 0.001)) * 100;
    const width = ((clip.end - clip.start) / Math.max(duration, 0.001)) * 100;
    const selected = clip.id === state.selectedClipId ? " is-selected" : "";
    return `
      <button class="clip${selected}" type="button" data-clip-id="${clip.id}" style="left:${left}%;width:${width}%">
        <span class="clip-name">${shortName(asset.name)}</span>
        <span class="clip-time">${clip.transition}</span>
      </button>
    `;
  }).join("");

  const cuesHtml = state.characterCues.map((cue) => {
    const character = state.characters.find((item) => item.id === cue.characterId);
    if (!character) return "";
    const left = (cue.time / Math.max(duration, 0.001)) * 100;
    const width = ((cue.end - cue.time) / Math.max(duration, 0.001)) * 100;
    return `
      <span class="character-cue" style="left:${left}%;width:${width}%" title="${escapeHtml(character.name)}">
        ${escapeHtml(character.name.slice(0, 1).toUpperCase())}
      </span>
    `;
  }).join("");

  const playheadLeft = (state.playback.time / Math.max(duration, 0.001)) * 100;
  dom.timelineRail.innerHTML = `${beatHtml}${clipsHtml}${cuesHtml}<span class="playhead" style="left:${playheadLeft}%"></span>`;
}

function updateRightsPanel() {
  const riskyAudio = state.audio?.licenseStatus === "attention";
  if (!state.audio) {
    dom.rightsState.textContent = "Clean slate";
    dom.rightsDetail.textContent = "Add licensed media.";
    return;
  }
  if (state.rights.audioMode === "mute") {
    dom.rightsState.textContent = "Audio muted";
    dom.rightsDetail.textContent = "Export omits the audio bed.";
    return;
  }
  if (state.rights.audioMode === "safe") {
    dom.rightsState.textContent = "Safe beat";
    dom.rightsDetail.textContent = "Generated beat bed selected.";
    return;
  }
  dom.rightsState.textContent = riskyAudio ? "Needs review" : "Licensed mode";
  dom.rightsDetail.textContent = riskyAudio ? "Replace, mute, or document rights." : "Rights notes included.";
}

function applyAudioRightsMode() {
  dom.audioPlayer.muted = state.rights.audioMode === "mute";
}

function updateExportSummary() {
  const manifest = buildManifest();
  dom.exportSummary.textContent = JSON.stringify({
    platform: manifest.platform,
    resolution: manifest.resolution,
    duration: manifest.duration,
    effects: manifest.effects.active,
    beatSync: manifest.beatSync,
    audioMode: manifest.rights.audioMode,
    characterCues: manifest.characterCues.length,
    clips: manifest.timeline.length
  }, null, 2);
}

function buildManifest() {
  const duration = projectDuration();
  return {
    project: "BeatSync Studio automatic edit",
    createdAt: new Date().toISOString(),
    platform: state.export.platform,
    resolution: `${state.export.width}x${state.export.height}`,
    fps: state.export.fps,
    bitrateMbps: state.export.bitrate,
    duration: Number(duration.toFixed(3)),
    crop: { ...state.crop },
    filters: { ...state.filters },
    imageMotion: state.imageMotion,
    minImageSeconds: state.minImageSeconds,
    effects: {
      intensity: state.effects.intensity,
      active: Object.entries(state.effects.active)
        .filter(([, enabled]) => enabled)
        .map(([name]) => name)
    },
    beatSync: {
      bpm: state.bpm,
      beats: state.beatMarkers.map((marker) => Number(marker.time.toFixed(3))),
      maxOffsetMs: 0,
      note: "Clip boundaries are generated from detected beat markers."
    },
    rights: {
      audioMode: state.rights.audioMode,
      notes: state.rights.notes,
      policy: "Use owned, licensed, public-domain, or generated media. Risky tracks should be replaced or muted."
    },
    media: state.assets.map((asset) => ({
      id: asset.id,
      kind: asset.kind,
      name: asset.name,
      duration: Number((asset.duration || 0).toFixed(3)),
      licenseStatus: asset.licenseStatus
    })),
    characters: state.characters.map((character) => ({
      id: character.id,
      name: character.name,
      notes: character.notes,
      imageName: character.imageName
    })),
    characterCues: state.characterCues.map((cue) => {
      const character = state.characters.find((item) => item.id === cue.characterId);
      return {
        characterId: cue.characterId,
        characterName: character?.name || "Missing",
        time: Number(cue.time.toFixed(3)),
        end: Number(cue.end.toFixed(3)),
        line: cue.line
      };
    }),
    timeline: state.timeline.map((clip) => {
      const asset = state.assets.find((item) => item.id === clip.assetId);
      return {
        assetId: clip.assetId,
        assetName: asset?.name || "Missing",
        start: Number(clip.start.toFixed(3)),
        end: Number(clip.end.toFixed(3)),
        transition: clip.transition,
        beatStrength: Number(clip.beatStrength.toFixed(3))
      };
    })
  };
}

function downloadManifest() {
  const manifest = buildManifest();
  const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `beatsync-manifest-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
  setToast("Export manifest downloaded.");
}

function togglePlayback() {
  if (state.playback.playing) pausePlayback();
  else startPlayback();
}

function startPlayback() {
  if (!state.timeline.length && getVisualAssets().length) autoSyncTimeline();
  const duration = projectDuration();
  if (state.playback.time >= duration - 0.05) state.playback.time = 0;
  state.playback.playing = true;
  state.playback.lastTick = performance.now();
  if (state.audio && state.rights.audioMode !== "mute") {
    dom.audioPlayer.currentTime = clamp(state.playback.time, 0, state.audio.duration - 0.05);
    dom.audioPlayer.play().catch(() => setToast("Tap preview again to start audio."));
  }
  applyIconState();
  requestAnimationFrame(playbackLoop);
}

function pausePlayback() {
  state.playback.playing = false;
  dom.audioPlayer.pause();
  state.assets.forEach((asset) => {
    if (asset.kind === "video") asset.element.pause();
  });
  applyIconState();
}

function seekTo(time) {
  state.playback.time = clamp(time, 0, projectDuration());
  if (state.audio) dom.audioPlayer.currentTime = clamp(state.playback.time, 0, state.audio.duration - 0.05);
  syncVideoElements(state.playback.time);
  renderAll();
}

function playbackLoop(now) {
  if (!state.playback.playing) return;
  const duration = projectDuration();
  if (state.audio && state.rights.audioMode !== "mute") {
    state.playback.time = dom.audioPlayer.currentTime;
  } else {
    const delta = (now - state.playback.lastTick) / 1000;
    state.playback.time += delta;
    state.playback.lastTick = now;
  }
  if (state.playback.time >= duration) {
    pausePlayback();
    seekTo(0);
    return;
  }
  syncVideoElements(state.playback.time);
  renderPreviewFrame();
  updateStats();
  renderTimelineRail();
  requestAnimationFrame(playbackLoop);
}

function syncVideoElements(time) {
  const active = getClipAt(time);
  state.assets.forEach((asset) => {
    if (asset.kind !== "video") return;
    if (!active || active.assetId !== asset.id) {
      asset.element.pause();
      return;
    }
    const local = (time - active.start + active.mediaOffset) % Math.max(asset.duration, 0.1);
    if (Math.abs(asset.element.currentTime - local) > 0.24) {
      try {
        asset.element.currentTime = clamp(local, 0, Math.max(0, asset.duration - 0.05));
      } catch (error) {
        // Some browsers delay seeking until metadata is fully ready.
      }
    }
    if (state.playback.playing || state.exportJob) {
      asset.element.play().catch(() => undefined);
    }
  });
}

function getClipAt(time) {
  return state.timeline.find((clip) => time >= clip.start && time < clip.end) || state.timeline[state.timeline.length - 1];
}

function renderPreviewFrame() {
  renderFrame(previewCtx, dom.previewCanvas.width, dom.previewCanvas.height, state.playback.time);
}

function renderFrame(ctx, width, height, time) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  drawBaseBackground(ctx, width, height);

  const clip = getClipAt(time);
  if (!clip) {
    drawEmptyState(ctx, width, height);
    ctx.restore();
    return;
  }
  const nextClip = state.timeline.find((item) => item.start >= clip.end - 0.001 && item.id !== clip.id);
  const transitionDuration = Math.min(1.2, Math.max(0.75, clip.duration * 0.24));
  const transitionIn = clamp((time - clip.start) / transitionDuration, 0, 1);
  const transitionOut = clamp((clip.end - time) / transitionDuration, 0, 1);
  const isExiting = transitionOut < 1 && nextClip;
  drawClip(ctx, clip, width, height, time, {
    alpha: 1,
    phase: transitionIn,
    exiting: false
  });
  if (isExiting) {
    drawClip(ctx, nextClip, width, height, nextClip.start, {
      alpha: 1 - transitionOut,
      phase: 1 - transitionOut,
      exiting: true,
      transition: clip.transition
    });
  }
  drawVignette(ctx, width, height);
  drawVideoEffects(ctx, width, height, time);
  drawCharacterOverlays(ctx, width, height, time);
  ctx.restore();
}

function drawBaseBackground(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#101214");
  gradient.addColorStop(0.5, "#161b22");
  gradient.addColorStop(1, "#090b0f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawEmptyState(ctx, width, height) {
  ctx.save();
  ctx.fillStyle = "rgba(245, 243, 237, 0.8)";
  ctx.font = `${Math.max(18, Math.floor(width * 0.025))}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textAlign = "center";
  ctx.fillText("Add media or load demo", width / 2, height / 2);
  ctx.restore();
}

function drawClip(ctx, clip, width, height, time, options) {
  const asset = state.assets.find((item) => item.id === clip.assetId);
  if (!asset) return;
  const local = clamp(time - clip.start, 0, clip.duration);
  const transition = options.transition || clip.transition;
  const intensity = state.transitionIntensity;
  const alpha = clamp(options.alpha, 0, 1);

  ctx.save();
  ctx.globalAlpha = alpha;
  if (transition === "wipe" && options.exiting) {
    ctx.beginPath();
    ctx.rect(0, 0, width * clamp(options.phase, 0, 1), height);
    ctx.clip();
  }
  applyTransitionTransform(ctx, width, height, transition, options.phase, intensity, options.exiting);
  const transitionFilter = transition === "blur" && options.exiting
    ? ` blur(${(1 - clamp(options.phase, 0, 1)) * 14 * intensity}px)`
    : "";
  applyCanvasFilters(ctx, clip.filters || state.filters, transitionFilter);
  drawMediaCover(ctx, asset, width, height, getMotionCrop(asset, clip.crop || asset.crop || state.crop, clip, local), local);
  ctx.filter = "none";
  if (transition === "glitch" && options.phase < 0.8) {
    drawGlitchLines(ctx, width, height, intensity, options.phase);
  }
  ctx.restore();
}

function applyTransitionTransform(ctx, width, height, transition, phase, intensity, exiting) {
  const direction = exiting ? 1 : -1;
  if (transition === "zoom") {
    const zoom = 1 + (1 - phase) * 0.08 * intensity;
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);
  }
  if (transition === "whip") {
    const shift = (1 - phase) * width * 0.18 * intensity * direction;
    ctx.translate(shift, 0);
  }
  if (transition === "slide") {
    const shift = (1 - phase) * width * 0.42 * direction;
    ctx.translate(shift, 0);
  }
  if (transition === "fade") {
    ctx.globalAlpha *= clamp(phase + 0.08, 0, 1);
  }
}

function applyCanvasFilters(ctx, filters, extraFilter = "") {
  const warmth = filters.warmth || 0;
  const sepia = Math.max(0, warmth) * 0.35;
  const hue = warmth < 0 ? warmth * 1.5 : 0;
  ctx.filter = [
    `brightness(${filters.brightness}%)`,
    `contrast(${filters.contrast}%)`,
    `saturate(${filters.saturation}%)`,
    `sepia(${sepia}%)`,
    `hue-rotate(${hue}deg)${extraFilter}`
  ].join(" ");
}

function getMotionCrop(asset, crop, clip, local) {
  if (asset.kind !== "image" || state.imageMotion === "none") return crop;
  const progress = clamp(local / Math.max(clip.duration, 0.001), 0, 1);
  const motionCrop = { ...crop };
  if (state.imageMotion === "kenburns") {
    motionCrop.zoom = clamp((crop.zoom || 1) * (1 + progress * 0.18), 1, 2.6);
    motionCrop.panX = clamp((crop.panX || 0) + (progress - 0.5) * 24, -100, 100);
    motionCrop.panY = clamp((crop.panY || 0) + (progress - 0.5) * 10, -100, 100);
  }
  if (state.imageMotion === "pan") {
    motionCrop.zoom = clamp((crop.zoom || 1) * 1.08, 1, 2.6);
    motionCrop.panX = clamp((crop.panX || 0) + progress * 46 - 23, -100, 100);
  }
  if (state.imageMotion === "float") {
    motionCrop.zoom = clamp((crop.zoom || 1) * 1.07, 1, 2.6);
    motionCrop.panX = clamp((crop.panX || 0) + Math.sin(progress * Math.PI * 2) * 14, -100, 100);
    motionCrop.panY = clamp((crop.panY || 0) + Math.cos(progress * Math.PI * 2) * 16, -100, 100);
  }
  if (state.imageMotion === "tilt") {
    motionCrop.zoom = clamp((crop.zoom || 1) * 1.1, 1, 2.6);
    motionCrop.panX = clamp((crop.panX || 0) + Math.sin(progress * Math.PI * 1.5) * 18, -100, 100);
    motionCrop.panY = clamp((crop.panY || 0) + Math.cos(progress * Math.PI * 1.5) * 12, -100, 100);
  }
  if (state.imageMotion === "pop") {
    const settle = easeOutCubic(clamp(progress / 0.18, 0, 1));
    motionCrop.zoom = clamp((crop.zoom || 1) * (1.22 - settle * 0.22), 1, 2.6);
  }
  return motionCrop;
}

function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}

function drawMediaCover(ctx, asset, width, height, crop, localTime) {
  const media = asset.element;
  const sourceWidth = asset.kind === "video" ? media.videoWidth || asset.width : asset.width;
  const sourceHeight = asset.kind === "video" ? media.videoHeight || asset.height : asset.height;
  if (!sourceWidth || !sourceHeight) {
    drawMissingMedia(ctx, width, height, asset);
    return;
  }
  if (asset.kind === "video") {
    const desired = clamp((localTime + (asset.mediaOffset || 0)) % Math.max(asset.duration, 0.1), 0, Math.max(asset.duration - 0.05, 0));
    if (Math.abs(media.currentTime - desired) > 0.3 && !state.playback.playing && !state.exportJob) {
      try {
        media.currentTime = desired;
      } catch (error) {
        // Seeking can be delayed while the browser prepares the frame.
      }
    }
  }
  const destAspect = width / height;
  const sourceAspect = sourceWidth / sourceHeight;
  if (shouldUseSmartFit(asset, sourceAspect, destAspect, crop)) {
    drawSmartFitMedia(ctx, media, sourceWidth, sourceHeight, width, height, crop);
    return;
  }
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  if (sourceAspect > destAspect) cropWidth = sourceHeight * destAspect;
  else cropHeight = sourceWidth / destAspect;
  const zoom = clamp(crop.zoom || 1, 1, 2.6);
  cropWidth /= zoom;
  cropHeight /= zoom;
  const maxX = Math.max(0, sourceWidth - cropWidth);
  const maxY = Math.max(0, sourceHeight - cropHeight);
  const sourceX = clamp(maxX / 2 + (crop.panX || 0) / 100 * maxX / 2, 0, maxX);
  const sourceY = clamp(maxY / 2 + (crop.panY || 0) / 100 * maxY / 2, 0, maxY);
  try {
    ctx.drawImage(media, sourceX, sourceY, cropWidth, cropHeight, 0, 0, width, height);
  } catch (error) {
    drawMissingMedia(ctx, width, height, asset);
  }
}

function shouldUseSmartFit(asset, sourceAspect, destAspect, crop) {
  return asset.kind === "image"
    && Math.abs(sourceAspect - destAspect) > 0.16
    && (crop.fillMode || state.crop.fillMode || "blur") !== "crop";
}

function drawSmartFitMedia(ctx, media, sourceWidth, sourceHeight, width, height, crop) {
  const fillMode = crop.fillMode || state.crop.fillMode || "blur";
  drawBlankFill(ctx, media, sourceWidth, sourceHeight, width, height, crop, fillMode);

  const fit = smartFitRect(sourceWidth, sourceHeight, width, height, crop);
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.38)";
  ctx.shadowBlur = Math.max(18, width * 0.018);
  ctx.shadowOffsetY = Math.max(8, height * 0.012);
  ctx.drawImage(media, 0, 0, sourceWidth, sourceHeight, fit.x, fit.y, fit.width, fit.height);
  ctx.restore();
}

function drawBlankFill(ctx, media, sourceWidth, sourceHeight, width, height, crop, fillMode) {
  if (fillMode === "dark") {
    ctx.save();
    ctx.fillStyle = "#07090c";
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  } else if (fillMode === "solid") {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#141922");
    gradient.addColorStop(0.55, "#20242b");
    gradient.addColorStop(1, "#101214");
    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  } else if (fillMode === "gradient") {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "rgba(75, 139, 255, 0.62)");
    gradient.addColorStop(0.48, "rgba(47, 196, 167, 0.38)");
    gradient.addColorStop(1, "rgba(255, 122, 112, 0.52)");
    ctx.save();
    ctx.fillStyle = "#101214";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  } else if (fillMode === "mirror") {
    ctx.save();
    drawMirroredFill(ctx, media, sourceWidth, sourceHeight, width, height, crop);
    ctx.restore();
  } else {
    drawBlurFill(ctx, media, sourceWidth, sourceHeight, width, height, crop);
  }

  const vignette = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.14, width / 2, height / 2, Math.max(width, height) * 0.62);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.42)");
  ctx.save();
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawBlurFill(ctx, image, sourceWidth, sourceHeight, width, height, crop) {
  const bufferWidth = 96;
  const bufferHeight = Math.max(96, Math.round(bufferWidth * height / width));
  if (fillBuffer.width !== bufferWidth || fillBuffer.height !== bufferHeight) {
    fillBuffer.width = bufferWidth;
    fillBuffer.height = bufferHeight;
  }
  fillBufferCtx.save();
  fillBufferCtx.clearRect(0, 0, bufferWidth, bufferHeight);
  fillBufferCtx.imageSmoothingEnabled = true;
  fillBufferCtx.imageSmoothingQuality = "low";
  drawCoverImage(fillBufferCtx, image, sourceWidth, sourceHeight, 0, 0, bufferWidth, bufferHeight, crop);
  fillBufferCtx.fillStyle = "rgba(0, 0, 0, 0.18)";
  fillBufferCtx.fillRect(0, 0, bufferWidth, bufferHeight);
  fillBufferCtx.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(fillBuffer, 0, 0, bufferWidth, bufferHeight, 0, 0, width, height);
  ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawCoverImage(ctx, image, sourceWidth, sourceHeight, x, y, width, height, crop = state.crop) {
  const destAspect = width / height;
  const sourceAspect = sourceWidth / sourceHeight;
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  if (sourceAspect > destAspect) cropWidth = sourceHeight * destAspect;
  else cropHeight = sourceWidth / destAspect;
  const maxX = Math.max(0, sourceWidth - cropWidth);
  const maxY = Math.max(0, sourceHeight - cropHeight);
  const sourceX = clamp(maxX / 2 + (crop.panX || 0) / 100 * maxX / 2, 0, maxX);
  const sourceY = clamp(maxY / 2 + (crop.panY || 0) / 100 * maxY / 2, 0, maxY);
  ctx.drawImage(image, sourceX, sourceY, cropWidth, cropHeight, x, y, width, height);
}

function drawMirroredFill(ctx, image, sourceWidth, sourceHeight, width, height, crop) {
  const fit = smartFitRect(sourceWidth, sourceHeight, width, height, crop);
  ctx.save();
  ctx.fillStyle = "#080b10";
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.3;
  drawCoverImage(ctx, image, sourceWidth, sourceHeight, 0, 0, width, height, crop);
  ctx.restore();

  const right = fit.x + fit.width;
  const bottom = fit.y + fit.height;
  drawMirrorBand(ctx, image, sourceWidth, sourceHeight, fit, 0, 0, width, Math.max(0, fit.y), "top");
  drawMirrorBand(ctx, image, sourceWidth, sourceHeight, fit, 0, Math.min(height, bottom), width, Math.max(0, height - bottom), "bottom");
  drawMirrorBand(ctx, image, sourceWidth, sourceHeight, fit, 0, 0, Math.max(0, fit.x), height, "left");
  drawMirrorBand(ctx, image, sourceWidth, sourceHeight, fit, Math.min(width, right), 0, Math.max(0, width - right), height, "right");

  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawMirrorBand(ctx, image, sourceWidth, sourceHeight, fit, x, y, width, height, side) {
  if (width <= 0 || height <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  if (side === "top") {
    ctx.translate(0, fit.y * 2);
    ctx.scale(1, -1);
  }
  if (side === "bottom") {
    ctx.translate(0, (fit.y + fit.height) * 2);
    ctx.scale(1, -1);
  }
  if (side === "left") {
    ctx.translate(fit.x * 2, 0);
    ctx.scale(-1, 1);
  }
  if (side === "right") {
    ctx.translate((fit.x + fit.width) * 2, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(image, 0, 0, sourceWidth, sourceHeight, fit.x, fit.y, fit.width, fit.height);
  ctx.restore();
}

function smartFitRect(sourceWidth, sourceHeight, width, height, crop) {
  const base = containRect(sourceWidth, sourceHeight, width, height);
  const zoom = clamp(crop.zoom || 1, 1, 2.6);
  const fittedWidth = base.width * zoom;
  const fittedHeight = base.height * zoom;
  const baseX = (width - fittedWidth) / 2;
  const baseY = (height - fittedHeight) / 2;
  const moveX = Math.max(Math.abs(baseX), width * 0.14);
  const moveY = Math.max(Math.abs(baseY), height * 0.08);
  const panX = (crop.panX || 0) / 100;
  const panY = (crop.panY || 0) / 100;
  return {
    x: baseX + panX * moveX,
    y: baseY + panY * moveY,
    width: fittedWidth,
    height: fittedHeight
  };
}

function containRect(sourceWidth, sourceHeight, width, height) {
  const scale = Math.min(width / sourceWidth, height / sourceHeight);
  const fittedWidth = sourceWidth * scale;
  const fittedHeight = sourceHeight * scale;
  return {
    x: (width - fittedWidth) / 2,
    y: (height - fittedHeight) / 2,
    width: fittedWidth,
    height: fittedHeight
  };
}

function drawMissingMedia(ctx, width, height, asset) {
  ctx.save();
  ctx.fillStyle = "#151922";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "rgba(245, 243, 237, 0.72)";
  ctx.font = `${Math.max(16, Math.floor(width * 0.018))}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textAlign = "center";
  ctx.fillText(shortName(asset.name), width / 2, height / 2);
  ctx.restore();
}

function drawGlitchLines(ctx, width, height, intensity, phase) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const count = Math.ceil(5 + intensity * 8);
  for (let i = 0; i < count; i += 1) {
    const y = Math.random() * height;
    const h = Math.max(2, height * 0.012 * Math.random());
    const xShift = (Math.random() - 0.5) * width * 0.08 * intensity * (1 - phase);
    ctx.fillStyle = i % 2 ? "rgba(75, 139, 255, 0.26)" : "rgba(255, 122, 112, 0.24)";
    ctx.fillRect(xShift, y, width, h);
  }
  ctx.restore();
}

function drawVignette(ctx, width, height) {
  ctx.save();
  const gradient = ctx.createRadialGradient(width / 2, height / 2, width * 0.18, width / 2, height / 2, width * 0.68);
  gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0.35)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawVideoEffects(ctx, width, height, time) {
  const enabled = state.effects.active;
  const strength = state.effects.intensity / 100;
  if (!Object.values(enabled).some(Boolean) || strength <= 0) return;

  if (enabled.prism || enabled.beatFlash) {
    copyCanvasToEffectBuffer(ctx, width, height);
  }
  if (enabled.prism) drawPrismSplit(ctx, width, height, strength);
  if (enabled.spotlight) drawSpotlight(ctx, width, height, time, strength);
  if (enabled.lightLeak) drawLightLeak(ctx, width, height, time, strength);
  if (enabled.beatFlash) drawBeatFlash(ctx, width, height, time, strength);
  if (enabled.scanlines) drawScanlines(ctx, width, height, strength);
  if (enabled.grain) drawFilmGrain(ctx, width, height, time, strength);
}

function copyCanvasToEffectBuffer(ctx, width, height) {
  if (effectBuffer.width !== width || effectBuffer.height !== height) {
    effectBuffer.width = width;
    effectBuffer.height = height;
  }
  effectBufferCtx.clearRect(0, 0, width, height);
  effectBufferCtx.drawImage(ctx.canvas, 0, 0, width, height);
}

function drawPrismSplit(ctx, width, height, strength) {
  const shift = Math.max(2, width * 0.012 * strength);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.16 + strength * 0.18;
  ctx.drawImage(effectBuffer, -shift, 0, width, height);
  ctx.drawImage(effectBuffer, shift, 0, width, height);
  ctx.restore();
}

function drawSpotlight(ctx, width, height, time, strength) {
  const x = width * (0.5 + Math.sin(time * 0.55) * 0.12);
  const y = height * (0.46 + Math.cos(time * 0.43) * 0.08);
  const inner = Math.min(width, height) * (0.22 + strength * 0.08);
  const outer = Math.max(width, height) * (0.74 - strength * 0.14);
  const gradient = ctx.createRadialGradient(x, y, inner, x, y, outer);
  gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(1, `rgba(0, 0, 0, ${0.34 + strength * 0.28})`);
  ctx.save();
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawLightLeak(ctx, width, height, time, strength) {
  const drift = (Math.sin(time * 0.38) + 1) / 2;
  const left = width * (-0.2 + drift * 0.55);
  const gradient = ctx.createLinearGradient(left, 0, left + width * 0.58, height);
  gradient.addColorStop(0, `rgba(255, 122, 112, ${0.02 + strength * 0.18})`);
  gradient.addColorStop(0.34, `rgba(244, 201, 93, ${0.01 + strength * 0.14})`);
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawBeatFlash(ctx, width, height, time, strength) {
  const pulse = getBeatPulse(time);
  if (pulse <= 0.01) return;
  const scale = 1 + pulse * strength * 0.035;
  const scaledWidth = width * scale;
  const scaledHeight = height * scale;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = pulse * (0.2 + strength * 0.22);
  ctx.filter = `blur(${Math.max(1, width * 0.004 * strength)}px)`;
  ctx.drawImage(effectBuffer, (width - scaledWidth) / 2, (height - scaledHeight) / 2, scaledWidth, scaledHeight);
  ctx.filter = "none";
  ctx.fillStyle = `rgba(245, 243, 237, ${pulse * strength * 0.08})`;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawScanlines(ctx, width, height, strength) {
  const gap = Math.max(3, Math.round(height / 180));
  ctx.save();
  ctx.globalAlpha = 0.08 + strength * 0.16;
  ctx.fillStyle = "#000000";
  for (let y = 0; y < height; y += gap * 2) {
    ctx.fillRect(0, y, width, gap);
  }
  ctx.restore();
}

function drawFilmGrain(ctx, width, height, time, strength) {
  const count = Math.floor((width * height / 2800) * (0.3 + strength));
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  for (let i = 0; i < count; i += 1) {
    const x = seededNoise(i, time, 12.9898) * width;
    const y = seededNoise(i, time, 78.233) * height;
    const value = seededNoise(i, time, 37.719);
    const alpha = (0.025 + strength * 0.055) * (0.35 + value * 0.65);
    ctx.fillStyle = value > 0.5 ? `rgba(255, 255, 255, ${alpha})` : `rgba(0, 0, 0, ${alpha})`;
    ctx.fillRect(x, y, 1 + strength * 1.5, 1 + strength * 1.5);
  }
  ctx.restore();
}

function seededNoise(index, time, salt) {
  const frame = Math.floor(time * 24);
  const value = Math.sin((index + 1) * salt + frame * 0.73) * 43758.5453;
  return value - Math.floor(value);
}

function getBeatPulse(time) {
  if (!state.beatMarkers.length) return 0;
  let nearest = Infinity;
  state.beatMarkers.forEach((marker) => {
    nearest = Math.min(nearest, Math.abs(marker.time - time));
  });
  if (nearest > 0.24) return 0;
  return Math.pow(1 - nearest / 0.24, 2.2);
}

function drawCharacterOverlays(ctx, width, height, time) {
  const activeCues = state.characterCues
    .filter((cue) => time >= cue.time && time <= cue.end)
    .filter((cue, index, array) => array.findIndex((item) => item.characterId === cue.characterId) === index)
    .slice(0, 3);
  activeCues.forEach((cue, index) => {
    const character = state.characters.find((item) => item.id === cue.characterId);
    if (!character) return;
    const fadeIn = clamp((time - cue.time) / 0.28, 0, 1);
    const fadeOut = clamp((cue.end - time) / 0.4, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    drawCharacterCard(ctx, character, cue, width, height, index, alpha);
  });
}

function drawCharacterCard(ctx, character, cue, width, height, index, alpha) {
  const cardWidth = clamp(width * 0.42, Math.min(250, width * 0.82), 620);
  const cardHeight = clamp(height * 0.14, 78, 132);
  const marginX = width * 0.04;
  const marginBottom = height * 0.055;
  const gap = height * 0.018;
  const x = index % 2 === 0 ? marginX : width - cardWidth - marginX;
  const stack = Math.floor(index / 2);
  const y = height - marginBottom - cardHeight - stack * (cardHeight + gap);
  const avatar = cardHeight - 22;
  const avatarX = x + 11;
  const avatarY = y + 11;
  const textX = avatarX + avatar + 14;
  const textMax = cardWidth - avatar - 38;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  roundedRectPath(ctx, x, y, cardWidth, cardHeight, 8);
  ctx.fillStyle = "rgba(12, 15, 19, 0.82)";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = Math.max(1, width * 0.0012);
  ctx.strokeStyle = "rgba(245, 243, 237, 0.18)";
  ctx.stroke();

  ctx.save();
  roundedRectPath(ctx, avatarX, avatarY, avatar, avatar, 7);
  ctx.clip();
  drawImageCover(ctx, character.element, character.width, character.height, avatarX, avatarY, avatar, avatar);
  ctx.restore();

  ctx.fillStyle = "#f5f3ed";
  ctx.font = `800 ${Math.max(18, cardHeight * 0.24)}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textBaseline = "top";
  ctx.fillText(truncateCanvasText(ctx, character.name, textMax), textX, y + cardHeight * 0.18);

  ctx.fillStyle = "rgba(245, 243, 237, 0.72)";
  ctx.font = `500 ${Math.max(13, cardHeight * 0.13)}px ${getComputedStyle(document.body).fontFamily}`;
  const detail = character.notes || cue.line;
  ctx.fillText(truncateCanvasText(ctx, detail, textMax), textX, y + cardHeight * 0.49);

  ctx.fillStyle = "rgba(244, 201, 93, 0.95)";
  ctx.font = `700 ${Math.max(11, cardHeight * 0.11)}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.fillText(truncateCanvasText(ctx, cue.line, textMax), textX, y + cardHeight * 0.7);
  ctx.restore();
}

function drawImageCover(ctx, image, sourceWidth, sourceHeight, x, y, width, height) {
  const destAspect = width / height;
  const sourceAspect = sourceWidth / sourceHeight;
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;
  if (sourceAspect > destAspect) cropWidth = sourceHeight * destAspect;
  else cropHeight = sourceWidth / destAspect;
  const sourceX = (sourceWidth - cropWidth) / 2;
  const sourceY = (sourceHeight - cropHeight) / 2;
  ctx.drawImage(image, sourceX, sourceY, cropWidth, cropHeight, x, y, width, height);
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateCanvasText(ctx, text, maxWidth) {
  const value = String(text || "");
  if (ctx.measureText(value).width <= maxWidth) return value;
  let trimmed = value;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
}

async function replaceWithSafeBeat() {
  const duration = Math.max(12, projectDuration());
  const file = await createSafeBeatFile(duration);
  await addAudioFile(file);
  if (state.audio) state.audio.licenseStatus = "licensed";
  autoSyncTimeline();
  setToast("Generated beat bed added.");
}

async function loadDemoProject() {
  clearProject();
  const demoImages = await createDemoImages();
  const demoAudio = await createSafeBeatFile(14);
  const demoCharacters = await createDemoCharacters();
  for (const file of demoImages) {
    await addImageFile(file);
  }
  await addAudioFile(demoAudio);
  demoCharacters.forEach((character) => addCharacterProfile(character.name, character.notes, character.image));
  dom.transcriptInput.value = [
    "[00:02] Maya introduces the automatic edit.",
    "[00:05] Arjun talks about matching cuts to the beat.",
    "[00:08] Maya asks for a social export.",
    "[00:11] Arjun confirms the character image cue."
  ].join("\n");
  state.transcript = dom.transcriptInput.value;
  scanCharacterTranscript(false);
  state.effects.active.grain = true;
  state.effects.active.lightLeak = true;
  state.effects.active.beatFlash = true;
  state.effects.intensity = 55;
  state.imageMotion = "tilt";
  state.rights.audioMode = "safe";
  document.querySelectorAll("[data-audio-mode]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.audioMode === "safe");
  });
  autoSyncTimeline();
  renderAll();
  setToast("Demo edit is ready.");
}

function clearProject() {
  pausePlayback();
  state.assets.forEach((asset) => {
    if (asset.url?.startsWith("blob:")) URL.revokeObjectURL(asset.url);
  });
  state.assets = [];
  state.audio = null;
  state.beatMarkers = [];
  state.waveform = [];
  state.bpm = null;
  state.timeline = [];
  state.selectedClipId = null;
  state.characters.forEach((character) => {
    if (character.url?.startsWith("blob:")) URL.revokeObjectURL(character.url);
  });
  if (state.pendingCharacterImage?.url?.startsWith("blob:")) URL.revokeObjectURL(state.pendingCharacterImage.url);
  state.characters = [];
  state.characterCues = [];
  state.pendingCharacterImage = null;
  state.transcript = "";
  dom.transcriptInput.value = "";
  dom.characterName.value = "";
  dom.characterNotes.value = "";
  dom.characterImageName.textContent = "No character image selected";
  state.playback.time = 0;
  dom.audioPlayer.removeAttribute("src");
}

function createDemoImages() {
  const configs = [
    ["#4b8bff", "#2fc4a7", "Launch", "maya-automatic-edit-intro.png"],
    ["#ff7a70", "#f4c95d", "Pulse", "arjun-beat-sync-cuts.png"],
    ["#8f7bff", "#4b8bff", "Flow", "smart-topic-flow.png"],
    ["#2fc4a7", "#f5f3ed", "Beat", "music-beat-transition.png"],
    ["#f4c95d", "#ff7a70", "Export", "social-export-reels.png"]
  ];
  return Promise.all(configs.map((config, index) => canvasToFile(config, index)));
}

async function createDemoCharacters() {
  const files = await Promise.all([
    characterCanvasToFile("#4b8bff", "#f4c95d", "M", "demo-character-maya.png"),
    characterCanvasToFile("#2fc4a7", "#ff7a70", "A", "demo-character-arjun.png")
  ]);
  const images = await Promise.all(files.map(loadCharacterImage));
  return [
    { name: "Maya", notes: "Host and narrator", image: images[0] },
    { name: "Arjun", notes: "Editor and beat sync expert", image: images[1] }
  ];
}

function canvasToFile([a, b, label, fileName], index) {
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, a);
  gradient.addColorStop(1, b);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#000000";
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(160 + i * 210, 0, 80, canvas.height);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(6, 16, 19, 0.82)";
  ctx.fillRect(120, 650, 720, 160);
  ctx.fillStyle = "#f5f3ed";
  ctx.font = "900 86px Inter, system-ui, sans-serif";
  ctx.fillText(label, 170, 750);
  ctx.font = "500 32px Inter, system-ui, sans-serif";
  ctx.fillText(`Scene ${index + 1}`, 174, 792);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(new File([blob], fileName, { type: "image/png" }));
    }, "image/png");
  });
}

function characterCanvasToFile(a, b, initials, fileName) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, a);
  gradient.addColorStop(1, b);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(6, 16, 19, 0.18)";
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.arc(90 + i * 110, 160 + i * 70, 140, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(6, 16, 19, 0.68)";
  ctx.beginPath();
  ctx.arc(400, 360, 160, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect?.(190, 520, 420, 180, 90);
  if (!ctx.roundRect) {
    roundedRectPath(ctx, 190, 520, 420, 180, 90);
  }
  ctx.fill();
  ctx.fillStyle = "#f5f3ed";
  ctx.font = "900 260px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials, 400, 392);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(new File([blob], fileName, { type: "image/png" }));
    }, "image/png");
  });
}

function createSafeBeatFile(duration) {
  const sampleRate = 44100;
  const length = Math.floor(duration * sampleRate);
  const channels = 2;
  const data = new Float32Array(length);
  const bpm = 128;
  const beatGap = 60 / bpm;
  for (let i = 0; i < length; i += 1) {
    const time = i / sampleRate;
    const beatPhase = (time % beatGap) / beatGap;
    const kick = Math.exp(-beatPhase * 32) * Math.sin(2 * Math.PI * (82 - beatPhase * 46) * time);
    const hatPhase = (time % (beatGap / 2)) / (beatGap / 2);
    const hat = (Math.random() * 2 - 1) * Math.exp(-hatPhase * 56) * 0.08;
    const tone = Math.sin(2 * Math.PI * 220 * time) * 0.045 * (0.5 + Math.sin(2 * Math.PI * time / 7) * 0.5);
    data[i] = clamp(kick * 0.65 + hat + tone, -0.96, 0.96);
  }
  const wav = encodeWav(data, sampleRate, channels);
  const blob = new Blob([wav], { type: "audio/wav" });
  return Promise.resolve(new File([blob], "generated-safe-beat.wav", { type: "audio/wav" }));
}

function encodeWav(monoData, sampleRate, channels) {
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + monoData.length * blockAlign);
  const view = new DataView(buffer);
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + monoData.length * blockAlign, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bytesPerSample * 8, true);
  writeString(view, 36, "data");
  view.setUint32(40, monoData.length * blockAlign, true);
  let offset = 44;
  for (let i = 0; i < monoData.length; i += 1) {
    const sample = clamp(monoData[i], -1, 1);
    const int = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    for (let channel = 0; channel < channels; channel += 1) {
      view.setInt16(offset, int, true);
      offset += 2;
    }
  }
  return view;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i += 1) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function getRecorderProfile() {
  const profiles = [
    { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", extension: "mp4" },
    { mimeType: "video/mp4;codecs=h264,aac", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9,opus", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" }
  ];
  return profiles.find((profile) => MediaRecorder.isTypeSupported(profile.mimeType)) || profiles[profiles.length - 1];
}

async function renderVideoFile() {
  if (!state.timeline.length) {
    autoSyncTimeline();
    renderAll();
  }
  if (!state.timeline.length) {
    setToast("Add visual media before rendering.");
    return;
  }

  const width = state.export.width;
  const height = state.export.height;
  const duration = projectDuration();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  const stream = canvas.captureStream(state.export.fps);
  const outputStream = new MediaStream(stream.getVideoTracks());
  let audioContext = null;
  let source = null;

  if (state.audio?.buffer && state.rights.audioMode !== "mute") {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const destination = audioContext.createMediaStreamDestination();
    source = audioContext.createBufferSource();
    source.buffer = state.audio.buffer;
    source.connect(destination);
    destination.stream.getAudioTracks().forEach((track) => outputStream.addTrack(track));
  }

  const recorderProfile = getRecorderProfile();
  const recorder = new MediaRecorder(outputStream, {
    mimeType: recorderProfile.mimeType,
    videoBitsPerSecond: state.export.bitrate * 1000000,
    audioBitsPerSecond: 192000
  });
  const chunks = [];
  recorder.addEventListener("dataavailable", (event) => {
    if (event.data.size) chunks.push(event.data);
  });
  recorder.addEventListener("stop", async () => {
    state.exportJob = null;
    if (audioContext) await audioContext.close();
    state.assets.forEach((asset) => {
      if (asset.kind === "video") asset.element.pause();
    });
    const blob = new Blob(chunks, { type: recorderProfile.mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `beatsync-render-${state.export.width}x${state.export.height}.${recorderProfile.extension}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    setToast(`${recorderProfile.extension.toUpperCase()} render downloaded.`);
  });

  const container = recorderProfile.extension.toUpperCase();
  setToast(`Rendering ${container} ${width} x ${height}. Keep this tab open.`);
  pausePlayback();
  state.exportJob = { startedAt: performance.now(), canvas, ctx };
  recorder.start(1000);
  if (source) source.start();

  const renderStep = () => {
    if (!state.exportJob) return;
    const elapsed = (performance.now() - state.exportJob.startedAt) / 1000;
    if (elapsed >= duration) {
      recorder.stop();
      if (source) {
        try { source.stop(); } catch (error) { /* source may already be stopped */ }
      }
      return;
    }
    syncVideoElements(elapsed);
    renderFrame(ctx, width, height, elapsed);
    requestAnimationFrame(renderStep);
  };
  renderStep();
}

setupEvents();
resizePreviewCanvas();
renderAll();
