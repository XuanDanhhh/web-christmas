/* =====================================================================
   SONGS FOR YOU — INTERACTIVE MIXTAPE LOGIC
   ===================================================================== */

(function () {
  const cfg = window.GIFT_CONFIG;
  if (!cfg) return;

  // --- DOM Elements ---
  const introStage = document.getElementById("intro-stage");
  const envelopeBtn = document.getElementById("envelope-btn");
  const tapToOpenEl = document.getElementById("tap-to-open");
  const bloomStage = document.getElementById("bloom-stage");
  const bloomClustersEl = document.getElementById("bloom-clusters");
  const mixtapeStage = document.getElementById("mixtape-stage");

  const eyebrowEl = document.getElementById("mixtape-eyebrow");
  const titleEl = document.getElementById("mixtape-title");
  const cassetteLabelEl = document.getElementById("cassette-label-text");
  const cassetteWrapper = document.getElementById("cassette-wrapper");

  const tracklistEl = document.getElementById("tracklist");
  const statusDot = document.getElementById("status-dot");
  const statusText = document.getElementById("status-text");

  const linerBodyEl = document.getElementById("liner-body");
  const linerSigEl = document.getElementById("liner-signature");
  const finishBtn = document.getElementById("finish-btn");

  // Drawer elements
  const drawerEl = document.getElementById("extras-drawer");
  const drawerToggleBtn = document.getElementById("drawer-toggle-btn");
  const drawerCloseBtn = document.getElementById("drawer-close-btn");
  const drawerPillText = document.getElementById("drawer-pill-text");
  const miniLetterTitle = document.getElementById("mini-letter-title");
  const miniLetterQuote = document.getElementById("mini-letter-quote");
  const miniLetterFrom = document.getElementById("mini-letter-from");

  // Voice Note
  const voiceCard = document.getElementById("voice-note-card");
  const voicePlayBtn = document.getElementById("voice-play-btn");
  const voiceAudio = document.getElementById("voice-audio");
  const voiceTitle = document.getElementById("voice-title");
  const voiceSubtitle = document.getElementById("voice-subtitle");
  const voiceDuration = document.getElementById("voice-duration");

  // Photos & Lightbox
  const photosTitle = document.getElementById("photos-title");
  const photosSubtitle = document.getElementById("photos-subtitle");
  const photosGrid = document.getElementById("couple-photos-grid");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxPlaceholder = document.getElementById("lightbox-placeholder");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxDate = document.getElementById("lightbox-date");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  // Bouquet & Video
  const bouquetTitle = document.getElementById("bouquet-title");
  const bouquetSubtitle = document.getElementById("bouquet-subtitle");
  const videoCard = document.querySelector(".drawer-card--video");
  const npTitle = document.getElementById("np-title");
  const npArtist = document.getElementById("np-artist");
  const npPrevBtn = document.getElementById("np-prev-btn");
  const npToggleBtn = document.getElementById("np-toggle-btn");
  const npNextBtn = document.getElementById("np-next-btn");

  // Closing Modal
  const closingModal = document.getElementById("closing-modal");
  const closingEyebrow = document.getElementById("closing-eyebrow");
  const closingTitle = document.getElementById("closing-title");
  const closingMessage = document.getElementById("closing-message");
  const replayBloomBtn = document.getElementById("replay-bloom-btn");
  const keepListeningBtn = document.getElementById("keep-listening-btn");

  // --- State ---
  let currentTrackIndex = 0;
  let isPlaying = false;
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlayIndex = null;
  let hasOpened = false;
  let currentPhotoIndex = 0;
  const brokenPhotoSet = new Set();

  // =====================================================================
  // 1. HYDRATE CONTENT FROM CONFIG
  // =====================================================================
  function hydrateUI() {
    document.title = `${cfg.pageTitle} — For ${cfg.recipientName}`;
    tapToOpenEl.textContent = cfg.tapToOpenText || "Tap to open";
    eyebrowEl.textContent = `FOR ${cfg.recipientName.toUpperCase()} · FROM ${cfg.senderName.toUpperCase()}`;
    titleEl.textContent = cfg.pageTitle;
    cassetteLabelEl.textContent = cfg.pageTitle;

    // Liner Note
    const trimmedLetter = (cfg.linerNote || "").trim();
    if (trimmedLetter.length > 0) {
      linerBodyEl.textContent = trimmedLetter;
      linerSigEl.textContent = cfg.linerSignature ? `— ${cfg.linerSignature}` : "";
    } else {
      linerBodyEl.innerHTML =
        `<div class="liner-placeholder">Your letter goes here.<br/><br/>Open <code>config.js</code> and write your note inside <code>linerNote</code>.</div>`;
      linerSigEl.textContent = cfg.linerSignature ? `— ${cfg.linerSignature}` : "";
    }

    // Drawer text
    drawerPillText.textContent = cfg.drawer.pillText;
    miniLetterTitle.textContent = cfg.drawer.miniLetterTitle;
    miniLetterQuote.textContent = cfg.drawer.miniLetterQuote;
    miniLetterFrom.textContent = `— From ${cfg.senderName}`;
    photosTitle.textContent = cfg.drawer.couplePhotosTitle;
    photosSubtitle.textContent = cfg.drawer.couplePhotosSubtitle;
    bouquetTitle.textContent = cfg.drawer.bouquetTitle;
    bouquetSubtitle.textContent = cfg.drawer.bouquetSubtitle;

    // Voice Note
    if (cfg.drawer.voiceNote && cfg.drawer.voiceNote.enabled && cfg.drawer.voiceNote.src) {
      voiceCard.classList.remove("hidden");
      voiceTitle.textContent = cfg.drawer.voiceNote.title;
      voiceSubtitle.textContent = cfg.drawer.voiceNote.subtitle;
      voiceDuration.textContent = cfg.drawer.voiceNote.durationLabel || "0:00";
      voiceAudio.src = cfg.drawer.voiceNote.src;
    }

    // Closing modal
    closingEyebrow.textContent = cfg.closingModal.eyebrow;
    closingTitle.textContent = cfg.closingModal.title;
    closingMessage.textContent = cfg.closingModal.message;
    replayBloomBtn.textContent = cfg.closingModal.replayButton;
    keepListeningBtn.textContent = cfg.closingModal.keepListeningButton;

    renderTracklist();
    renderCouplePhotos();
    updateNowPlayingMeta(0);
  }

  // =====================================================================
  // 2. TRACKLIST RENDERING
  // =====================================================================
  function renderTracklist() {
    tracklistEl.innerHTML = "";
    cfg.songs.forEach((song, idx) => {
      const li = document.createElement("li");
      li.className = "track-item";
      li.dataset.index = String(idx);

      const numStr = String(idx + 1).padStart(2, "0");
      li.innerHTML = `
        <span class="track-num">${numStr}</span>
        <div class="track-meta">
          <div class="track-title">${escapeHtml(song.title)}</div>
          <div class="track-artist">${escapeHtml(song.artist)}</div>
        </div>
        <button class="track-play-btn" type="button" aria-label="Play ${escapeHtml(song.title)}">
          <svg viewBox="0 0 24 24" class="icon-play"><path d="M8 5v14l11-7z"/></svg>
          <svg viewBox="0 0 24 24" class="icon-pause"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
        </button>
      `;

      li.addEventListener("click", () => handleTrackClick(idx));
      tracklistEl.appendChild(li);
    });
  }

  function updateTrackUI() {
    const items = tracklistEl.querySelectorAll(".track-item");
    items.forEach((item, idx) => {
      const isActive = idx === currentTrackIndex;
      item.classList.toggle("is-active", isActive);
      item.classList.toggle("is-playing", isActive && isPlaying);
    });

    cassetteWrapper.classList.toggle("is-playing", isPlaying);
    videoCard.classList.toggle("is-playing", isPlaying);
    statusDot.classList.toggle("playing", isPlaying);

    const activeSong = cfg.songs[currentTrackIndex];
    if (activeSong) {
      updateNowPlayingMeta(currentTrackIndex);
      if (isPlaying) {
        statusText.textContent = `Playing: ${activeSong.title}`;
      } else if (ytReady) {
        statusText.textContent = `Paused: ${activeSong.title}`;
      }
    }
  }

  function updateNowPlayingMeta(index) {
    const song = cfg.songs[index];
    if (!song) return;
    npTitle.textContent = song.title;
    npArtist.textContent = song.artist;
  }

  // =====================================================================
  // 3. YOUTUBE IFRAME PLAYER INTEGRATION
  // =====================================================================
  function loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
      return;
    }
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }

  window.onYouTubeIframeAPIReady = function () {
    initYouTubePlayer();
  };

  function initYouTubePlayer() {
    if (!cfg.songs.length) return;
    ytPlayer = new window.YT.Player("yt-player", {
      width: "100%",
      height: "100%",
      videoId: cfg.songs[0].youtubeId,
      playerVars: {
        autoplay: 0,
        controls: 1,
        fs: 1,
        modestbranding: 1,
        rel: 0,
        playsinline: 1
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlayIndex !== null) {
            const idx = pendingPlayIndex;
            pendingPlayIndex = null;
            playTrack(idx);
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            isPlaying = true;
            pauseVoiceNote();
            updateTrackUI();
          } else if (event.data === YTState.PAUSED) {
            isPlaying = false;
            updateTrackUI();
          } else if (event.data === YTState.BUFFERING) {
            statusText.textContent = `Starting: ${cfg.songs[currentTrackIndex].title}`;
          } else if (event.data === YTState.ENDED) {
            const nextIdx = (currentTrackIndex + 1) % cfg.songs.length;
            playTrack(nextIdx);
          }
        }
      }
    });
  }

  function handleTrackClick(index) {
    if (index === currentTrackIndex && ytReady && ytPlayer) {
      if (isPlaying) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
      return;
    }
    playTrack(index);
  }

  function playTrack(index) {
    currentTrackIndex = index;
    const song = cfg.songs[index];
    if (!song) return;

    statusText.textContent = `Starting: ${song.title}`;
    updateNowPlayingMeta(index);

    if (!ytReady || !ytPlayer) {
      pendingPlayIndex = index;
      return;
    }

    ytPlayer.loadVideoById(song.youtubeId);
    isPlaying = true;
    updateTrackUI();
  }

  npToggleBtn.addEventListener("click", () => {
    handleTrackClick(currentTrackIndex);
  });

  if (npPrevBtn) {
    npPrevBtn.addEventListener("click", () => {
      const prevIdx = (currentTrackIndex - 1 + cfg.songs.length) % cfg.songs.length;
      playTrack(prevIdx);
    });
  }

  if (npNextBtn) {
    npNextBtn.addEventListener("click", () => {
      const nextIdx = (currentTrackIndex + 1) % cfg.songs.length;
      playTrack(nextIdx);
    });
  }

  // =====================================================================
  // 4. PRELOAD & 100% GPU VIDEO-IDENTICAL ENVELOPE + PETAL-EXACT BLOOM
  //    - 0.0s..0.82s: Crisp real-art 3D top flap flips open & detailed
  //                   handwritten botanical letter card slides up
  //    - 0.82s..3.3s: 48 individual petal-cutout watercolor flower heads
  //                   (peonies, roses, lilies, hydrangeas, ranunculus)
  //                   erupt from center bouquet to fill 100% of screen
  //    - 3.3s..4.45s: Silky GPU cross-dissolve directly into "Songs for you"
  // =====================================================================
  let bloomTimers = [];

  function prepareFloralSprites() {
    const preloadList = [
      "assets/env-flap.png",
      "assets/env-pocket.png",
      "assets/letter-card.jpg",
      "assets/flower-1.png",
      "assets/flower-2.png",
      "assets/flower-3.png",
      "assets/flower-4.png",
      "assets/flower-5.png",
      "assets/flower-6.png",
      "assets/flower-7.png",
      "assets/flower-8.png",
      "assets/flower-9.png",
      "assets/room-bg.jpg",
      "assets/cassette.jpg",
      "assets/bouquet.jpg"
    ];
    preloadList.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.decode) img.decode().catch(() => {});
    });
  }

  function clearBloomTimers() {
    bloomTimers.forEach((id) => clearTimeout(id));
    bloomTimers = [];
  }

  function buildGpuBloomNodes() {
    bloomClustersEl.innerHTML = "";
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const minDim = Math.min(vw, vh);

    // 96 petal-exact individual flower heads arranged in a dense golden-angle spiral
    // from tight sculptural bouquet at center -> 100% overflowing lush floral canopy!
    const totalFlowers = 96;
    const heroCount = 18;
    const mainCount = totalFlowers - heroCount;
    const goldenAngle = 2.399963229728653;
    const spreadX = vw * 0.60;
    const spreadY = vh * 0.60;

    const frag = document.createDocumentFragment();

    for (let i = 0; i < totalFlowers; i++) {
      const isHero = i >= mainCount;
      const frac = isHero
        ? (i - mainCount) / Math.max(1, heroCount - 1)
        : i / Math.max(1, mainCount - 1);

      const rFrac = isHero
        ? 0.06 + Math.pow(frac, 0.85) * 0.48
        : Math.pow(frac, 0.72);

      const angle = i * goldenAngle + ((i % 5) - 2) * 0.11;
      const tx = Math.round(Math.cos(angle) * spreadX * rFrac);
      const ty = Math.round(Math.sin(angle) * spreadY * rFrac);
      const sx = Math.round(Math.cos(angle) * minDim * 0.03);
      const sy = Math.round(Math.sin(angle) * minDim * 0.03);

      const flowerIdx = (i % 9) + 1;
      const sizeScale = isHero
        ? 0.40 + (i % 3) * 0.05
        : 0.34 + (1 - frac * 0.10) * 0.14 + (i % 3) * 0.04;
      const sizePx = Math.round(Math.min(430, Math.max(195, minDim * sizeScale)));

      const delay = isHero
        ? 1.05 + frac * 0.95
        : Math.pow(frac, 0.9) * 1.55;
      const dur = isHero ? 1.85 : 1.55 + (i % 4) * 0.09;

      const r0 = ((i * 37) % 40) - 20;
      const r1 = r0 + (i % 2 === 0 ? 12 : -12);
      const r2 = r1 + (i % 2 === 0 ? 10 : -10);

      const img = document.createElement("img");
      img.src = `assets/flower-${flowerIdx}.png`;
      img.alt = "";
      img.draggable = false;
      img.className = "bloom-node";

      img.style.setProperty("--b-size", `${sizePx}px`);
      img.style.setProperty("--b-sx", `${sx}px`);
      img.style.setProperty("--b-sy", `${sy}px`);
      img.style.setProperty("--b-tx", `${tx}px`);
      img.style.setProperty("--b-ty", `${ty}px`);
      img.style.setProperty("--b-delay", `${delay.toFixed(2)}s`);
      img.style.setProperty("--b-dur", `${dur.toFixed(2)}s`);
      img.style.setProperty("--b-r0", `${r0}deg`);
      img.style.setProperty("--b-r1", `${r1}deg`);
      img.style.setProperty("--b-r2", `${r2}deg`);
      frag.appendChild(img);
    }

    bloomClustersEl.appendChild(frag);
  }

  function triggerBloomSequence(isReplay = false) {
    clearBloomTimers();

    if (!isReplay) {
      // Phase 1 (0.0s..0.82s): Crisp 3D top flap flips open & detailed vintage letter peeks up
      envelopeBtn.classList.add("opening");
      document.body.classList.add("gift-opened");

      bloomTimers.push(setTimeout(() => {
        envelopeBtn.classList.add("dissolving");
      }, 760));

      bloomTimers.push(setTimeout(() => {
        startGpuBloom(false);
      }, 800));
    } else {
      startGpuBloom(true);
    }
  }

  function startGpuBloom(isReplay) {
    document.body.classList.add("is-blooming");
    bloomStage.classList.remove("blooming", "dissolving");
    buildGpuBloomNodes();
    void bloomStage.offsetWidth;
    bloomStage.classList.add("blooming");

    if (!isReplay) {
      bloomTimers.push(setTimeout(() => {
        introStage.classList.add("fade-out");
      }, 420));

      // Mount mixtape stage silently underneath once the 48 flowers fill the viewport
      bloomTimers.push(setTimeout(() => {
        mixtapeStage.classList.add("visible");
        mixtapeStage.setAttribute("aria-hidden", "false");
      }, 2150));
    }

    // Hold full lush breathing floral wall, then silky GPU dissolve into "Songs for you"
    bloomTimers.push(setTimeout(() => {
      bloomStage.classList.add("dissolving");
    }, 3250));

    bloomTimers.push(setTimeout(() => {
      bloomStage.classList.remove("blooming", "dissolving");
      document.body.classList.remove("is-blooming");
      bloomClustersEl.innerHTML = "";
    }, 4450));
  }

  envelopeBtn.addEventListener("click", () => {
    if (hasOpened) return;
    hasOpened = true;
    triggerBloomSequence(false);
  });

  // =====================================================================
  // 5. FLOATING LEFT DRAWER ("There's more here")
  // =====================================================================
  function toggleDrawer(forceState) {
    const shouldOpen =
      typeof forceState === "boolean" ? forceState : !drawerEl.classList.contains("open");
    drawerEl.classList.toggle("open", shouldOpen);
    drawerEl.setAttribute("aria-hidden", String(!shouldOpen));
    drawerToggleBtn.setAttribute("aria-expanded", String(shouldOpen));
    document.body.classList.toggle("drawer-is-open", shouldOpen);
  }

  drawerToggleBtn.addEventListener("click", () => toggleDrawer());
  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener("click", () => toggleDrawer(false));
  }

  // =====================================================================
  // 6. VOICE NOTE PLAYER
  // =====================================================================
  function pauseVoiceNote() {
    if (!voiceAudio.paused) {
      voiceAudio.pause();
      voiceCard.classList.remove("playing");
    }
  }

  voicePlayBtn.addEventListener("click", () => {
    if (voiceAudio.paused) {
      if (ytReady && ytPlayer && isPlaying) {
        ytPlayer.pauseVideo();
      }
      voiceAudio.play().then(() => {
        voiceCard.classList.add("playing");
      }).catch(() => {});
    } else {
      pauseVoiceNote();
    }
  });

  voiceAudio.addEventListener("ended", () => {
    voiceCard.classList.remove("playing");
  });

  // =====================================================================
  // 7. COUPLE PHOTOS GALLERY & POLAROID LIGHTBOX
  // =====================================================================
  function renderCouplePhotos() {
    photosGrid.innerHTML = "";
    const list = cfg.drawer.couplePhotos || [];

    list.forEach((photo, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "polaroid-item";
      btn.setAttribute("aria-label", `View memory: ${photo.caption}`);

      const thumb = document.createElement("div");
      thumb.className = "polaroid-thumb";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      img.loading = "lazy";

      const filename = photo.src.split("/").pop();
      img.onerror = () => {
        brokenPhotoSet.add(idx);
        thumb.innerHTML = `
          <div class="polaroid-fallback">
            <span class="fallback-icon">♥</span>
            <span>${escapeHtml(filename)}</span>
          </div>
        `;
      };

      thumb.appendChild(img);

      const cap = document.createElement("p");
      cap.className = "polaroid-caption";
      cap.textContent = photo.caption;

      btn.appendChild(thumb);
      btn.appendChild(cap);
      btn.addEventListener("click", () => openLightbox(idx));

      photosGrid.appendChild(btn);
    });
  }

  function openLightbox(index) {
    const list = cfg.drawer.couplePhotos || [];
    if (!list.length) return;
    currentPhotoIndex = (index + list.length) % list.length;
    const photo = list[currentPhotoIndex];

    lightboxCaption.textContent = photo.caption || "";
    lightboxDate.textContent = photo.date || "";

    if (brokenPhotoSet.has(currentPhotoIndex)) {
      lightboxImg.classList.add("hidden");
      lightboxPlaceholder.classList.remove("hidden");
    } else {
      lightboxImg.src = photo.src;
      lightboxImg.alt = photo.caption || "";
      lightboxImg.classList.remove("hidden");
      lightboxPlaceholder.classList.add("hidden");
      lightboxImg.onerror = () => {
        brokenPhotoSet.add(currentPhotoIndex);
        lightboxImg.classList.add("hidden");
        lightboxPlaceholder.classList.remove("hidden");
      };
    }

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => openLightbox(currentPhotoIndex - 1));
  lightboxNext.addEventListener("click", () => openLightbox(currentPhotoIndex + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // =====================================================================
  // 8. FINISH MIXTAPE CLOSING MODAL
  // =====================================================================
  function openClosingModal() {
    closingModal.classList.add("open");
    closingModal.setAttribute("aria-hidden", "false");
  }

  function closeClosingModal() {
    closingModal.classList.remove("open");
    closingModal.setAttribute("aria-hidden", "true");
  }

  finishBtn.addEventListener("click", openClosingModal);
  keepListeningBtn.addEventListener("click", closeClosingModal);
  closingModal.addEventListener("click", (e) => {
    if (e.target === closingModal) closeClosingModal();
  });

  replayBloomBtn.addEventListener("click", () => {
    closeClosingModal();
    triggerBloomSequence(true);
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentPhotoIndex - 1);
      if (e.key === "ArrowRight") openLightbox(currentPhotoIndex + 1);
    } else if (closingModal.classList.contains("open") && e.key === "Escape") {
      closeClosingModal();
    }
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --- Boot ---
  hydrateUI();
  prepareFloralSprites();
  loadYouTubeAPI();
})();
