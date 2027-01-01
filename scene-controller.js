"use strict";

(function (global) {
  const config = global.STORY_CONFIG;
  const screen = document.getElementById("screen");
  const world = document.getElementById("world");
  const sajjad = document.getElementById("sajjad");
  const kimia = document.getElementById("kimia");
  const sceneHeading = document.getElementById("scene-heading");
  const movementStatus = document.getElementById("movement-status");
  const sceneStampLabel = document.getElementById("scene-stamp-label");
  let activeBackdrop = document.querySelector(".scene-backdrop-a");
  let nextBackdrop = document.querySelector(".scene-backdrop-b");
  let activeBackground = "";
  let lastCue = "";

  const poses = {
    event: ["18%", "68%"], walk: ["40%", "68%"], board: ["40%", "68%"],
    "drive-home": ["40%", "68%"], home: ["37%", "68%"], chat: ["58%", "68%"],
    "date-plan": ["58%", "68%"], pickup: ["37%", "29%"], "drive-theater": ["37%", "56%"],
    "theater-exterior": ["35%", "55%"], theater: ["27%", "65%"], dinner: ["18%", "68%"],
    "after-dinner": ["35%", "55%"], proposal: ["35%", "55%"], ending: ["35%", "55%"]
  };

  function setBackdrop(sceneId, immediate) {
    const image = config.backgrounds[sceneId] || config.backgrounds.event;
    if (image === activeBackground) return;

    nextBackdrop.style.backgroundImage = "url(\"" + image + "\")";
    if (immediate || !activeBackground) {
      activeBackdrop.style.backgroundImage = "url(\"" + image + "\")";
      activeBackdrop.classList.add("is-active");
      nextBackdrop.classList.remove("is-active");
      activeBackground = image;
      return;
    }

    nextBackdrop.classList.remove("is-active");
    requestAnimationFrame(function () {
      nextBackdrop.classList.add("is-active");
      activeBackdrop.classList.remove("is-active");
      const previous = activeBackdrop;
      activeBackdrop = nextBackdrop;
      nextBackdrop = previous;
      activeBackground = image;
    });
  }

  function positionCharacters(sceneId) {
    const pose = poses[sceneId] || poses.event;
    sajjad.style.left = pose[0];
    kimia.style.left = pose[1];
  }

  function show(cue) {
    if (!cue || cue.id === lastCue) return;
    lastCue = cue.id;
    screen.dataset.scene = cue.id;
    sceneHeading.textContent = cue.label;
    movementStatus.textContent = cue.status;
    sceneStampLabel.textContent = cue.label;
    positionCharacters(cue.id);
    setBackdrop(cue.id, false);

    screen.classList.toggle("is-walking", cue.id === "walk" || cue.id === "pickup");
    screen.classList.toggle("is-driving", cue.id === "drive-home" || cue.id === "drive-theater");
    screen.classList.toggle("is-boarding", cue.id === "board" || cue.id === "pickup");
    screen.classList.toggle("has-kimia", ["event", "walk", "board", "pickup", "drive-theater", "theater-exterior", "theater", "dinner", "after-dinner", "proposal", "ending"].includes(cue.id));
  }

  function setMode(mode) {
    screen.classList.toggle("is-adventure", mode === "story");
    screen.classList.toggle("is-listening", mode === "listen");
  }

  function reset() {
    lastCue = "";
    screen.dataset.scene = "event";
    screen.classList.remove("is-walking", "is-driving", "is-boarding", "is-adventure", "is-listening");
    screen.classList.add("has-kimia");
    world.style.transform = "translate3d(0, 0, 0)";
    positionCharacters("event");
    setBackdrop("event", true);
    sceneHeading.textContent = "";
    sceneStampLabel.textContent = "قصه‌ی تازه";
  }

  global.SceneController = Object.freeze({ show: show, setMode: setMode, reset: reset });
})(window);
