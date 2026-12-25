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
  const bloomCanvas = document.getElementById("bloom-canvas");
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
  // 4. PRELOAD & VIDEO-FAITHFUL 3D ENVELOPE + VOLUMETRIC FLOWER BLOOM
  //    Matches 00:01 -> 00:07.6 frame-by-frame:
  //    - 0.0s..0.75s: 3D envelope flap opens upward & letter card peeks out
  //    - 0.75s..3.2s: Tight sculptural bouquet erupts from center & expands
  //                   in concentric scalloped-petal waves across the screen
  //    - 3.2s..4.3s: Lush breathing floral canopy
  //    - 4.3s..5.5s: Silky cross-dissolve directly into "Songs for you"
  // =====================================================================
  let bloomSprites = [];
  let bloomSourceImg = null;
  let bloomAnimId = null;

  // Build scalloped flower-petal clipping path so every bloom sprite has
  // organic flower-petal edges (never plain round dots or blurry fog!)
  function traceScallopPath(ctx, cx, cy, baseR, lobes, amp) {
    const steps = lobes * 12;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const r = baseR + Math.sin(a * lobes) * amp;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function prepareFloralSprites() {
    const img = new Image();
    img.src = "assets/floral-burst.jpg";
    img.onload = () => {
      bloomSourceImg = img;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // 12 distinct lush flower centers (peonies, roses, lilies, hydrangeas)
      const samplePoints = [
        [0.23, 0.30, 0.44], [0.42, 0.35, 0.42], [0.52, 0.18, 0.38],
        [0.67, 0.30, 0.44], [0.83, 0.28, 0.42], [0.15, 0.68, 0.44],
        [0.29, 0.72, 0.44], [0.52, 0.56, 0.42], [0.70, 0.68, 0.46],
        [0.85, 0.72, 0.42], [0.36, 0.55, 0.40], [0.64, 0.46, 0.40]
      ];

      bloomSprites = samplePoints.map(([rx, ry, sizeRatio], idx) => {
        const cropDim = Math.min(iw, ih, Math.round(ih * sizeRatio));
        const spriteSize = cropDim;
        const c = document.createElement("canvas");
        c.width = spriteSize;
        c.height = spriteSize;
        const sctx = c.getContext("2d");
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = "high";

        const sx = Math.max(0, Math.min(iw - cropDim, Math.round(iw * rx - cropDim / 2)));
        const sy = Math.max(0, Math.min(ih - cropDim, Math.round(ih * ry - cropDim / 2)));

        // Clip with organic multi-petal scallop mask + subtle petal shadow edge
        sctx.save();
        const lobes = 7 + (idx % 4);
        traceScallopPath(
          sctx,
          spriteSize / 2,
          spriteSize / 2,
          spriteSize * 0.43,
          lobes,
          spriteSize * 0.045
        );
        sctx.clip();
        sctx.filter = "contrast(1.06) saturate(1.07) brightness(1.02)";
        sctx.drawImage(img, sx, sy, cropDim, cropDim, 0, 0, spriteSize, spriteSize);
        sctx.filter = "none";

        // Tiny 10% feathered rim so overlapping flowers blend naturally without hard cutout lines
        sctx.globalCompositeOperation = "destination-in";
        const grad = sctx.createRadialGradient(
          spriteSize / 2, spriteSize / 2, spriteSize * 0.37,
          spriteSize / 2, spriteSize / 2, spriteSize * 0.49
        );
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(0.84, "rgba(0,0,0,1)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, spriteSize, spriteSize);
        sctx.restore();
        return c;
      });
    };

    ["assets/room-bg.jpg", "assets/cassette.jpg", "assets/bouquet.jpg"].forEach((src) => {
      const pre = new Image();
      pre.src = src;
    });
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function easeOutBackSoft(t) {
    const c1 = 1.05;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function triggerBloomSequence(isReplay = false) {
    if (bloomAnimId) {
      cancelAnimationFrame(bloomAnimId);
      bloomAnimId = null;
    }

    if (!isReplay) {
      // Phase 1 (0.0s..0.75s): Open 3D envelope flap & slide out letter card
      envelopeBtn.classList.add("opening");
      document.body.classList.add("gift-opened");
      setTimeout(() => {
        envelopeBtn.classList.add("dissolving");
      }, 680);
      setTimeout(() => {
        runVolumetricBloom(false);
      }, 720);
    } else {
      runVolumetricBloom(true);
    }
  }

  function runVolumetricBloom(isReplay) {
    document.body.classList.add("is-blooming");
    bloomStage.classList.add("blooming");

    const ctx = bloomCanvas.getContext("2d", { alpha: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    bloomCanvas.width = Math.round(vw * dpr);
    bloomCanvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const cx = vw / 2;
    const cy = vh / 2;
    const minDim = Math.min(vw, vh);
    const spreadX = vw * 0.56;
    const spreadY = vh * 0.56;

    // 84 layered flower blooms organized in 6 expanding depth waves
    // Starts as a tight round bouquet at center (00:02.0) and erupts outward to fill 100% (00:04.3)
    const totalBlooms = 84;
    const goldenAngle = 2.399963229728653;
    const blooms = [];

    for (let i = 0; i < totalBlooms; i++) {
      const frac = i / (totalBlooms - 1);
      // Slight radial clustering so center bouquet is lush & sculptural first
      const rFrac = Math.pow(frac, 0.85);
      const angle = i * goldenAngle + (Math.random() - 0.5) * 0.24;
      const targetX = cx + Math.cos(angle) * (spreadX * rFrac);
      const targetY = cy + Math.sin(angle) * (spreadY * rFrac);

      const rawSize = minDim * (0.23 + (1 - frac * 0.16) * 0.14 + Math.random() * 0.06);
      const baseSize = Math.min(340, Math.max(135, rawSize));

      blooms.push({
        spriteIdx: i % Math.max(1, bloomSprites.length),
        startX: cx + Math.cos(angle) * (minDim * 0.04),
        startY: cy + Math.sin(angle) * (minDim * 0.04),
        targetX,
        targetY,
        size: baseSize,
        rotStart: (Math.random() - 0.5) * 0.4,
        rotEnd: (Math.random() - 0.5) * 0.85,
        // Staggered waves from 0ms -> 1950ms (matches 00:02.0 -> 00:04.0 in video!)
        delay: Math.pow(frac, 0.92) * 1950,
        growDur: 780 + Math.random() * 260,
        swellRate: 0.06 + Math.random() * 0.08
      });
    }

    // Total bloom duration: ~4.7s (00:02.0 -> 00:06.7 + 1.0s dissolve -> 00:07.7)
    const totalDuration = 4750;
    let mainRevealed = isReplay;
    let introHidden = isReplay;
    const startTime = performance.now();

    function renderFrame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);

      if (!introHidden && elapsed > 360) {
        introHidden = true;
        introStage.classList.add("fade-out");
      }

      // Mount main mixtape silently underneath once floral wall is 100% opaque (~2.6s)
      // so the cross-dissolve at 3.5s..4.75s reveals it seamlessly like 00:07.333!
      if (!mainRevealed && elapsed > 2650) {
        mainRevealed = true;
        mixtapeStage.classList.add("visible");
        mixtapeStage.setAttribute("aria-hidden", "false");
      }

      ctx.clearRect(0, 0, vw, vh);

      // Hold lush breathing floral canopy until 72% (~3.4s), then silky cross-dissolve to 0
      const dissolveStart = 0.72;
      const globalAlpha =
        progress <= dissolveStart
          ? 1
          : 1 - easeInOutSine((progress - dissolveStart) / (1 - dissolveStart));

      ctx.save();
      ctx.globalAlpha = Math.max(0, globalAlpha);

      // Subtle full-canopy fill ONLY after flowers have already reached the edges (~2.1s)
      // so cream background stays visible around the growing bouquet in 00:02..00:03.6!
      if (bloomSourceImg && elapsed > 2050) {
        const canopyT = Math.min(1, (elapsed - 2050) / 650);
        const canopyAlpha = easeOutCubic(canopyT) * 0.94;
        const zoom = 1.0 + Math.max(0, progress - 0.42) * 0.10;
        const imgAspect = bloomSourceImg.naturalWidth / bloomSourceImg.naturalHeight;
        const viewAspect = vw / vh;
        let drawW, drawH;
        if (viewAspect > imgAspect) {
          drawW = vw * zoom;
          drawH = drawW / imgAspect;
        } else {
          drawH = vh * zoom;
          drawW = drawH * imgAspect;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, globalAlpha * canopyAlpha);
        ctx.drawImage(bloomSourceImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
        ctx.restore();
      }

      // Draw all 84 volumetric scalloped flower blooms
      if (bloomSprites.length > 0) {
        for (let i = 0; i < blooms.length; i++) {
          const b = blooms[i];
          const local = (elapsed - b.delay) / b.growDur;
          if (local <= 0) continue;

          const t = Math.min(1, local);
          // Continuous gentle forward bloom-swell after popping in (makes canopy feel alive!)
          const postT = Math.max(0, (elapsed - b.delay - b.growDur) / 2200);
          const scale = easeOutBackSoft(t) * (1 + postT * b.swellRate);
          const posT = easeOutQuart(t);
          const x = b.startX + (b.targetX - b.startX) * posT;
          const y = b.startY + (b.targetY - b.startY) * posT;
          const rot = b.rotStart + (b.rotEnd - b.rotStart) * posT + postT * 0.08;
          const drawSize = b.size * scale;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.globalAlpha = Math.max(0, globalAlpha * Math.min(1, t * 2.6));
          ctx.drawImage(
            bloomSprites[b.spriteIdx],
            -drawSize / 2,
            -drawSize / 2,
            drawSize,
            drawSize
          );
          ctx.restore();
        }
      }

      ctx.restore();

      if (progress < 1) {
        bloomAnimId = requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        bloomStage.classList.remove("blooming");
        document.body.classList.remove("is-blooming");
        bloomAnimId = null;
      }
    }

    bloomAnimId = requestAnimationFrame(renderFrame);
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
