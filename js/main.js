/* =========================================================
   A Little Christmas Letter - Main Script
   - Điều khiển chuyển 3 màn hình & animation mở phong thư
   - Hiệu ứng tuyết rơi nền (Canvas)
   - Trình phát nhạc MP3 + Đọc & đồng bộ file assets/lyrics.lrc
   ========================================================= */

/**
 * Cấu hình mặc định cho bài hát.
 * Nếu file assets/lyrics.lrc có sẵn thẻ [ti:...] hoặc [ar:...],
 * tên bài hát và ca sĩ sẽ tự động cập nhật theo file LRC.
 */
const SONG_CONFIG = {
  title: "A Little Christmas Melody",
  artist: "Winter Music Box",
  audioSrc: "assets/music.mp3",
  lrcSrc: "assets/lyrics.lrc",
};

/**
 * Lyrics mẫu dùng khi chưa có file assets/lyrics.lrc hoặc không thể tải file LRC.
 * Nội dung tự sáng tác, không dùng lời bài hát có bản quyền.
 */
const FALLBACK_SAMPLE_LRC = `[ti:A Little Christmas Melody]
[ar:Winter Music Box]
[00:00.00]♪ Giai điệu Giáng Sinh nhẹ nhàng vang lên... ♪
[00:05.00]Ngoài trời tuyết trắng khẽ rơi bên hiên nhà
[00:10.50]Ánh đèn vàng ấm áp thắp lên mùa đông qua
[00:16.00]Gửi theo cơn gió một lời chúc bình an
[00:21.50]Mong nụ cười luôn nở trên môi bạn thật dịu dàng
[00:27.00]Chúc bạn một mùa Giáng Sinh thật trọn vẹn
[00:32.50]Ấm áp, may mắn và bình yên mãi về sau
[00:38.00]♪ Merry Christmas & Happy Holidays ♪`;

document.addEventListener("DOMContentLoaded", () => {
  initSnowfall();
  const pixelTree = initPixelTreeAssembly();
  initScreenFlow(pixelTree);
  initMusicPlayer(pixelTree);
});

/* =========================================================
   1. HIỆU ỨNG TUYẾT RƠI NHẸ NHÀNG
   ========================================================= */
function initSnowfall() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let flakes = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(75, Math.max(32, Math.floor((width * height) / 22000)));
    if (flakes.length === 0) {
      flakes = Array.from({ length: targetCount }, () => createFlake(true));
    } else if (flakes.length < targetCount) {
      while (flakes.length < targetCount) flakes.push(createFlake(true));
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  }

  function createFlake(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      radius: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.75,
      swayAmp: 0.25 + Math.random() * 0.55,
      swaySpeed: 0.006 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.25 + Math.random() * 0.5,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += f.swaySpeed;
      f.y += f.speedY;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y > height + 10) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (f.x > width + 10) f.x = -10;
      if (f.x < -10) f.x = width + 10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(251, 246, 236, ${f.opacity})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);
}

/* =========================================================
   2. CHUYỂN ĐỔI 3 MÀN HÌNH & ANIMATION MỞ PHONG THƯ
   ========================================================= */
function initScreenFlow(pixelTree) {
  const screenEnvelope = document.getElementById("screen-envelope");
  const screenLetter = document.getElementById("screen-letter");
  const screenMusic = document.getElementById("screen-music");

  const envelope = document.getElementById("envelope");
  const openLetterBtn = document.getElementById("open-letter-btn");
  const toMusicBtn = document.getElementById("to-music-btn");
  const backToLetterBtn = document.getElementById("back-to-letter-btn");

  let isOpening = false;

  function switchScreen(fromScreen, toScreen) {
    if (!fromScreen || !toScreen || fromScreen === toScreen) return;

    fromScreen.classList.add("is-leaving");
    fromScreen.classList.remove("is-active");
    fromScreen.setAttribute("aria-hidden", "true");

    setTimeout(() => {
      fromScreen.classList.remove("is-leaving");
      toScreen.classList.add("is-active");
      toScreen.setAttribute("aria-hidden", "false");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 260);
  }

  function handleOpenEnvelope() {
    if (isOpening) return;
    isOpening = true;

    if (openLetterBtn) {
      openLetterBtn.disabled = true;
    }
    envelope?.classList.add("is-opening");

    // Chờ phong thư mở nắp & lá thư trượt lên rồi chuyển sang Màn hình 2
    setTimeout(() => {
      switchScreen(screenEnvelope, screenLetter);
    }, 950);
  }

  openLetterBtn?.addEventListener("click", handleOpenEnvelope);
  envelope?.addEventListener("click", handleOpenEnvelope);
  envelope?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenEnvelope();
    }
  });

  toMusicBtn?.addEventListener("click", () => {
    switchScreen(screenLetter, screenMusic);
    // Kích hoạt hiệu ứng các chấm vuông tụ lại tạo cây thông & hộp quà
    setTimeout(() => {
      pixelTree?.triggerAssembly();
    }, 240);
  });

  backToLetterBtn?.addEventListener("click", () => {
    switchScreen(screenMusic, screenLetter);
  });
}

/* =========================================================
   3. TRÌNH PHÁT NHẠC & ĐỒNG BỘ LYRICS TỪ FILE .LRC
   ========================================================= */
function initMusicPlayer(pixelTree) {
  const audio = document.getElementById("audio-player");
  const titleEl = document.getElementById("music-heading");
  const artistEl = document.getElementById("song-artist");
  const discWrapper = document.getElementById("disc-wrapper");
  const audioStatusEl = document.getElementById("audio-status");

  const playPauseBtn = document.getElementById("play-pause-btn");
  const iconPlay = document.getElementById("icon-play");
  const iconPause = document.getElementById("icon-pause");
  const replayBtn = document.getElementById("replay-btn");

  const progressBar = document.getElementById("progress-bar");
  const currentTimeEl = document.getElementById("current-time");
  const totalTimeEl = document.getElementById("total-time");

  const endingWishEl = document.getElementById("ending-wish");
  const lyricsContainer = document.getElementById("lyrics-container");
  const lyricsNoticeEl = document.getElementById("lyrics-notice");
  const lyricsBadgeEl = document.getElementById("lyrics-source-badge");

  if (!audio || !lyricsContainer) return;

  // Áp dụng cấu hình ban đầu
  audio.src = SONG_CONFIG.audioSrc;
  if (titleEl) titleEl.textContent = SONG_CONFIG.title;
  if (artistEl) artistEl.textContent = SONG_CONFIG.artist;

  let lyricLines = [];
  let lyricElements = [];
  let activeLyricIndex = -1;
  let isSeeking = false;
  let audioAvailable = true;

  // Nạp và phân tích file assets/lyrics.lrc
  loadLyrics();

  async function loadLyrics() {
    try {
      const response = await fetch(SONG_CONFIG.lrcSrc, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const rawLrc = await response.text();
      const parsed = parseLRC(rawLrc);

      if (parsed.lines.length === 0) {
        throw new Error("LRC file has no timestamped lines");
      }

      applyParsedLyrics(parsed, false);
    } catch (error) {
      const fallbackParsed = parseLRC(FALLBACK_SAMPLE_LRC);
      applyParsedLyrics(fallbackParsed, true, error);
    }
  }

  function applyParsedLyrics(parsed, isFallback, error) {
    lyricLines = parsed.lines;

    // Nếu file LRC có metadata [ti:] hoặc [ar:], tự động cập nhật giao diện
    if (parsed.meta.title && titleEl) {
      titleEl.textContent = parsed.meta.title;
    }
    if (parsed.meta.artist && artistEl) {
      artistEl.textContent = parsed.meta.artist;
    }

    renderLyrics(lyricLines);

    if (lyricsBadgeEl) {
      lyricsBadgeEl.hidden = false;
      lyricsBadgeEl.textContent = isFallback ? "Sample LRC" : "Synced LRC";
    }

    if (lyricsNoticeEl) {
      if (isFallback) {
        const isFileProtocol = window.location.protocol === "file:";
        lyricsNoticeEl.hidden = false;
        lyricsNoticeEl.textContent = isFileProtocol
          ? "Đang hiển thị lyrics mẫu (trình duyệt chặn đọc trực tiếp file LRC qua file://). Hãy chạy qua Live Server / web server hoặc đặt file assets/lyrics.lrc lên host để tự động đồng bộ."
          : "Chưa tìm thấy file assets/lyrics.lrc hợp lệ. Đang hiển thị lyrics mẫu — bạn có thể thêm file assets/lyrics.lrc theo định dạng [mm:ss.xx] Lời bài hát.";
        if (error) {
          console.info("[Lyrics] Fallback to sample lyrics:", error.message);
        }
      } else {
        lyricsNoticeEl.hidden = true;
      }
    }
  }

  function renderLyrics(lines) {
    lyricsContainer.innerHTML = "";
    lyricElements = [];
    activeLyricIndex = -1;

    if (!lines.length) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "lyric-placeholder";
      emptyMsg.textContent = "Chưa có dữ liệu lời bài hát.";
      lyricsContainer.appendChild(emptyMsg);
      return;
    }

    const fragment = document.createDocumentFragment();
    lines.forEach((line, index) => {
      const p = document.createElement("p");
      p.className = "lyric-line";
      p.dataset.index = String(index);
      p.dataset.time = String(line.time);

      const textSpan = document.createElement("span");
      textSpan.className = "lyric-text";
      textSpan.textContent = line.text || "♪";
      p.appendChild(textSpan);

      // Cho phép nhấn vào một dòng lyrics để tua tới đoạn đó
      p.addEventListener("click", () => {
        if (!audioAvailable) return;
        audio.currentTime = line.time;
        syncLyricsToTime(line.time);
        if (audio.paused) {
          playAudio();
        }
      });

      fragment.appendChild(p);
      lyricElements.push(p);
    });

    lyricsContainer.appendChild(fragment);
  }

  function setPlayingUI(isPlaying) {
    if (iconPlay) iconPlay.hidden = isPlaying;
    if (iconPause) iconPause.hidden = !isPlaying;
    discWrapper?.classList.toggle("is-playing", isPlaying);
    pixelTree?.setMusicPlaying(isPlaying);
    playPauseBtn?.setAttribute("aria-label", isPlaying ? "Tạm dừng nhạc" : "Phát nhạc");
  }

  async function playAudio() {
    if (!audioAvailable) return;
    try {
      if (endingWishEl) endingWishEl.hidden = true;
      replayBtn?.classList.remove("is-highlighted");
      await audio.play();
      setPlayingUI(true);
    } catch (err) {
      setPlayingUI(false);
      if (audioStatusEl) {
        audioStatusEl.hidden = false;
        audioStatusEl.textContent =
          "Không thể phát file assets/music.mp3. Hãy kiểm tra lại file nhạc trong thư mục assets/.";
      }
      console.warn("[Audio] Playback error:", err);
    }
  }

  function pauseAudio() {
    audio.pause();
    setPlayingUI(false);
  }

  playPauseBtn?.addEventListener("click", () => {
    if (audio.paused) {
      playAudio();
    } else {
      pauseAudio();
    }
  });

  replayBtn?.addEventListener("click", () => {
    if (!audioAvailable) return;
    audio.currentTime = 0;
    activeLyricIndex = -1;
    updateProgressUI(0, audio.duration || 0);
    syncLyricsToTime(0);
    playAudio();
  });

  // Thanh tiến trình
  progressBar?.addEventListener("input", () => {
    isSeeking = true;
    const duration = audio.duration || 0;
    const previewTime = (Number(progressBar.value) / 100) * duration;
    if (currentTimeEl) currentTimeEl.textContent = formatTime(previewTime);
    progressBar.style.setProperty("--progress", `${progressBar.value}%`);
  });

  progressBar?.addEventListener("change", () => {
    const duration = audio.duration || 0;
    if (duration > 0) {
      const targetTime = (Number(progressBar.value) / 100) * duration;
      audio.currentTime = targetTime;
      syncLyricsToTime(targetTime);
    }
    isSeeking = false;
  });

  // Sự kiện Audio HTML5
  audio.addEventListener("loadedmetadata", () => {
    audioAvailable = true;
    if (audioStatusEl) audioStatusEl.hidden = true;
    if (totalTimeEl) totalTimeEl.textContent = formatTime(audio.duration);
    updateProgressUI(audio.currentTime, audio.duration);
  });

  audio.addEventListener("timeupdate", () => {
    if (!isSeeking) {
      updateProgressUI(audio.currentTime, audio.duration || 0);
    }
    syncLyricsToTime(audio.currentTime);
  });

  audio.addEventListener("ended", () => {
    setPlayingUI(false);
    replayBtn?.classList.add("is-highlighted");
    if (endingWishEl) {
      endingWishEl.hidden = false;
    }
  });

  audio.addEventListener("error", () => {
    audioAvailable = false;
    setPlayingUI(false);
    if (audioStatusEl) {
      audioStatusEl.hidden = false;
      audioStatusEl.textContent =
        "Chưa tìm thấy file nhạc assets/music.mp3. Hãy thêm bài hát MP3 của bạn vào thư mục assets/ để phát nhạc.";
    }
  });

  function updateProgressUI(currentTime, duration) {
    if (currentTimeEl) currentTimeEl.textContent = formatTime(currentTime);
    if (totalTimeEl && Number.isFinite(duration) && duration > 0) {
      totalTimeEl.textContent = formatTime(duration);
    }
    if (progressBar) {
      const percent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
      progressBar.value = String(percent);
      progressBar.style.setProperty("--progress", `${percent}%`);
    }
  }

  function syncLyricsToTime(currentTime) {
    if (!lyricLines.length) return;

    // Tìm dòng cuối cùng có timestamp <= currentTime (+80ms để bắt nhịp mượt mà)
    let newIndex = -1;
    for (let i = 0; i < lyricLines.length; i++) {
      if (currentTime + 0.08 >= lyricLines[i].time) {
        newIndex = i;
      } else {
        break;
      }
    }

    if (newIndex === activeLyricIndex) return;
    activeLyricIndex = newIndex;

    lyricElements.forEach((el, idx) => {
      el.classList.toggle("is-active", idx === activeLyricIndex);
      el.classList.toggle("is-past", activeLyricIndex !== -1 && idx < activeLyricIndex);
    });

    if (activeLyricIndex >= 0 && lyricElements[activeLyricIndex]) {
      scrollActiveLyricIntoView(lyricElements[activeLyricIndex]);
    }
  }

  function scrollActiveLyricIntoView(activeEl) {
    const containerHeight = lyricsContainer.clientHeight;
    const targetTop = activeEl.offsetTop - containerHeight / 2 + activeEl.clientHeight / 2;
    lyricsContainer.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });
  }
}

/* =========================================================
   4. BỘ PHÂN TÍCH FILE LRC CHUẨN (KHÔNG HARDCODE TIMESTAMP)
   Hỗ trợ: [mm:ss.xx], [mm:ss.xxx], [mm:ss], nhiều timestamp/dòng,
           thẻ metadata [ti:], [ar:], [al:], [offset:]
   ========================================================= */
function parseLRC(rawText) {
  const meta = {
    title: "",
    artist: "",
    album: "",
    offsetMs: 0,
  };

  const lines = [];
  if (!rawText || typeof rawText !== "string") {
    return { meta, lines };
  }

  const timeTagRegex = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const metaTagRegex = /^\[(ti|ar|al|offset):(.+)\]$/i;

  const rawLines = rawText.split(/\r?\n/);

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Kiểm tra thẻ metadata
    const metaMatch = trimmed.match(metaTagRegex);
    if (metaMatch) {
      const key = metaMatch[1].toLowerCase();
      const value = metaMatch[2].trim();
      if (key === "ti") meta.title = value;
      else if (key === "ar") meta.artist = value;
      else if (key === "al") meta.album = value;
      else if (key === "offset") {
        const parsedOffset = Number(value);
        if (Number.isFinite(parsedOffset)) meta.offsetMs = parsedOffset;
      }
      continue;
    }

    // Trích xuất tất cả timestamp trên cùng một dòng
    const timestamps = [];
    let match;
    timeTagRegex.lastIndex = 0;
    while ((match = timeTagRegex.exec(trimmed)) !== null) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fractionRaw = match[3] || "0";
      const fractionSeconds =
        fractionRaw.length === 3
          ? Number(fractionRaw) / 1000
          : Number(fractionRaw.padEnd(2, "0")) / 100;

      timestamps.push(minutes * 60 + seconds + fractionSeconds);
    }

    if (timestamps.length === 0) continue;

    const text = trimmed.replace(timeTagRegex, "").trim();
    for (const time of timestamps) {
      lines.push({ time, text });
    }
  }

  // Áp dụng [offset:ms] nếu có và sắp xếp tăng dần theo thời gian
  const offsetSec = meta.offsetMs / 1000;
  const normalizedLines = lines
    .map((item) => ({
      time: Math.max(0, item.time + offsetSec),
      text: item.text,
    }))
    .sort((a, b) => a.time - b.time);

  return { meta, lines: normalizedLines };
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/* =========================================================
   5. CÂY THÔNG & HỘP QUÀ TẠO TỪ NHỮNG CHẤM VUÔNG NHỎ
   Kích hoạt khi người dùng bấm nút "A little more..."
   ========================================================= */
function initPixelTreeAssembly() {
  const canvas = document.getElementById("pixel-tree-canvas");
  const captionEl = document.getElementById("tree-canvas-caption");
  if (!canvas) return null;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const GRID_COLS = 49;
  const GRID_ROWS = 54;
  const CX = 24;

  let width = 0;
  let height = 0;
  let particles = [];
  let assemblyStartTime = 0;
  let hasAssembledOnce = false;
  let musicPlaying = false;
  let rafId = 0;

  // Xây dựng bản đồ điểm ảnh vuông cho cây thông, ngôi sao, thân cây và 3 hộp quà nhỏ
  function buildBlueprint() {
    const cells = new Map();
    const put = (gx, gy, color, kind = "pine") => {
      if (gx < 0 || gx >= GRID_COLS || gy < 0 || gy >= GRID_ROWS) return;
      cells.set(`${gx},${gy}`, { gx, gy, color, kind });
    };

    const pinePalette = ["#1B4332", "#24593D", "#2D6A4F", "#387E5E"];

    // 1. Tán lá cây thông 4 tầng với mép lá tự nhiên
    const tiers = [
      { yStart: 7, yEnd: 15, wTop: 0, wBot: 5 },
      { yStart: 14, yEnd: 24, wTop: 2, wBot: 9 },
      { yStart: 22, yEnd: 33, wTop: 4, wBot: 13 },
      { yStart: 31, yEnd: 42, wTop: 6, wBot: 17 },
    ];

    for (const tier of tiers) {
      const span = tier.yEnd - tier.yStart;
      for (let y = tier.yStart; y <= tier.yEnd; y++) {
        const ratio = (y - tier.yStart) / span;
        const halfW = Math.round(tier.wTop + (tier.wBot - tier.wTop) * ratio);
        for (let dx = -halfW; dx <= halfW; dx++) {
          const x = CX + dx;
          // Tạo chút gợn nhẹ ở mép dưới mỗi tầng
          if (y === tier.yEnd && Math.abs(dx) % 4 === 2 && Math.abs(dx) > 2) continue;
          const shadeIdx = (Math.abs(x * 3 + y * 5) + (dx > 0 ? 1 : 0)) % pinePalette.length;
          let color = pinePalette[shadeIdx];
          let kind = "pine";

          // Phủ nhẹ tuyết trắng kem ở chóp ngoài các tầng lá
          if (Math.abs(dx) === halfW && y >= tier.yEnd - 1) {
            color = "#F3EAD8";
            kind = "snow";
          }
          put(x, y, color, kind);
        }
      }
    }

    // 2. Dây kim tuyến vàng uốn lượn & quả châu phát sáng trên tán cây
    const garlandBands = [
      { yBase: 13, xSpan: 4 },
      { yBase: 21, xSpan: 8 },
      { yBase: 30, xSpan: 11 },
      { yBase: 39, xSpan: 15 },
    ];
    for (const band of garlandBands) {
      for (let dx = -band.xSpan; dx <= band.xSpan; dx++) {
        const curveY = Math.round(band.yBase + Math.sin((dx / band.xSpan) * 1.4) * 1.4);
        if (cells.has(`${CX + dx},${curveY}`)) {
          put(CX + dx, curveY, "#EDD27A", "garland");
        }
      }
    }

    const ornaments = [
      [CX - 2, 11, "#D64957"],
      [CX + 2, 14, "#FFF2B8"],
      [CX - 4, 19, "#FBF6EC"],
      [CX + 3, 20, "#D64957"],
      [CX - 6, 26, "#D64957"],
      [CX + 1, 27, "#FFF2B8"],
      [CX + 7, 29, "#FBF6EC"],
      [CX - 9, 35, "#FFF2B8"],
      [CX - 3, 37, "#D64957"],
      [CX + 5, 36, "#FBF6EC"],
      [CX + 11, 38, "#D64957"],
      [CX - 12, 41, "#FBF6EC"],
      [CX + 8, 41, "#FFF2B8"],
    ];
    for (const [ox, oy, color] of ornaments) {
      put(ox, oy, color, "ornament");
    }

    // 3. Ngôi sao vàng ánh kim trên đỉnh
    const starOffsets = [
      [0, -2, "#FFF7D6"],
      [0, -1, "#FFF2B8"],
      [-2, 0, "#EDD27A"],
      [-1, 0, "#FFF7D6"],
      [0, 0, "#FFFFFF"],
      [1, 0, "#FFF7D6"],
      [2, 0, "#EDD27A"],
      [0, 1, "#FFF2B8"],
      [-1, 1, "#D4AF37"],
      [1, 1, "#D4AF37"],
      [-1, 2, "#EDD27A"],
      [1, 2, "#EDD27A"],
    ];
    for (const [dx, dy, color] of starOffsets) {
      put(CX + dx, 4 + dy, color, "star");
    }

    // 4. Thân cây gỗ ấm
    for (let y = 43; y <= 49; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        put(CX + dx, y, dx === 0 ? "#724633" : "#563223", "trunk");
      }
    }

    // 5. Hộp quà nhỏ bên trái (Đỏ rượu vang + nơ vàng)
    drawGiftBox(put, 8, 44, 8, 6, "#8E2430", "#EDD27A");

    // 6. Hộp quà nhỏ bên phải (Trắng kem + nơ đỏ rượu vang)
    drawGiftBox(put, 33, 44, 8, 6, "#FBF6EC", "#9B2C38");

    // 7. Hộp quà mini phía trước (Xanh thông + nơ vàng)
    drawGiftBox(put, 27, 46, 5, 4, "#2D6A4F", "#E8C96D");

    // 8. Nền tuyết mỏng dưới gốc cây và hộp quà
    for (let x = 6; x <= 42; x++) {
      if (x % 2 === 0 || (x > 19 && x < 29)) {
        put(x, 50, "rgba(251, 246, 236, 0.5)", "snow");
      }
      if (x % 3 === 0) {
        put(x, 51, "rgba(251, 246, 236, 0.25)", "snow");
      }
    }

    return Array.from(cells.values());
  }

  function drawGiftBox(put, startX, startY, w, h, boxColor, ribbonColor) {
    const midX = startX + Math.floor(w / 2);
    const midY = startY + Math.floor(h / 2);

    for (let y = startY; y < startY + h; y++) {
      for (let x = startX; x < startX + w; x++) {
        const isRibbon = x === midX || y === midY;
        put(x, y, isRibbon ? ribbonColor : boxColor, "gift");
      }
    }
    // Nơ nhỏ trên nắp hộp
    put(midX - 1, startY - 1, ribbonColor, "gift");
    put(midX + 1, startY - 1, ribbonColor, "gift");
  }

  const blueprint = buildBlueprint();

  function computeLayoutMetrics() {
    const padX = Math.max(12, width * 0.08);
    const padTop = Math.max(10, height * 0.05);
    const padBottom = Math.max(12, height * 0.06);
    const availW = Math.max(80, width - padX * 2);
    const availH = Math.max(80, height - padTop - padBottom);

    const cellSize = Math.min(availW / GRID_COLS, availH / GRID_ROWS);
    const gridW = cellSize * GRID_COLS;
    const gridH = cellSize * GRID_ROWS;
    const originX = (width - gridW) / 2;
    const originY = (height - gridH) / 2;
    const dotSize = Math.max(2.2, cellSize * 0.76);

    return { cellSize, originX, originY, dotSize };
  }

  function syncTargetsAndResize() {
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(200, rect.width || canvas.clientWidth || 280);
    const nextH = Math.max(180, rect.height || canvas.clientHeight || 240);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = nextW;
    height = nextH;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { cellSize, originX, originY, dotSize } = computeLayoutMetrics();

    if (particles.length === 0) {
      particles = blueprint.map((cell) => {
        const tx = originX + cell.gx * cellSize + cellSize / 2;
        const ty = originY + cell.gy * cellSize + cellSize / 2;
        // Thứ tự xuất hiện từ dưới gốc lên tới ngôi sao trên đỉnh
        const heightOrder = 1 - cell.gy / GRID_ROWS;
        return {
          ...cell,
          tx,
          ty,
          size: dotSize,
          sx: width * (0.1 + Math.random() * 0.8),
          sy: height * (0.1 + Math.random() * 0.8),
          arcX: (Math.random() - 0.5) * 34,
          arcY: (Math.random() - 0.5) * 34,
          delay: heightOrder * 680 + Math.random() * 240,
          duration: 950 + Math.random() * 350,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0028 + Math.random() * 0.0032,
        };
      });
    } else {
      for (const p of particles) {
        p.tx = originX + p.gx * cellSize + cellSize / 2;
        p.ty = originY + p.gy * cellSize + cellSize / 2;
        p.size = dotSize;
      }
    }
  }

  function triggerAssembly() {
    syncTargetsAndResize();
    captionEl?.classList.remove("is-visible");

    if (prefersReducedMotion) {
      hasAssembledOnce = true;
      assemblyStartTime = performance.now() - 3000;
      captionEl?.classList.add("is-visible");
      renderFrame(performance.now());
      return;
    }

    // Tái tạo vị trí phân tán ngẫu nhiên của các chấm vuông trước khi tụ lại
    for (const p of particles) {
      p.sx = width * (0.06 + Math.random() * 0.88);
      p.sy = height * (0.06 + Math.random() * 0.88);
      p.arcX = (Math.random() - 0.5) * 42;
      p.arcY = (Math.random() - 0.5) * 42;
    }

    assemblyStartTime = performance.now();
    hasAssembledOnce = true;

    if (!rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function renderFrame(now) {
    ctx.clearRect(0, 0, width, height);
    if (!hasAssembledOnce) return;

    const elapsed = now - assemblyStartTime;
    let allSettled = true;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const localElapsed = elapsed - p.delay;

      if (localElapsed <= 0) {
        allSettled = false;
        // Chấm vuông nhỏ chờ tụ lại với độ mờ nhẹ
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.sx - p.size * 0.4, p.sy - p.size * 0.4, p.size * 0.8, p.size * 0.8);
        continue;
      }

      const rawT = Math.min(1, localElapsed / p.duration);
      if (rawT < 1) allSettled = false;

      const eased = 1 - Math.pow(1 - rawT, 3);
      const swirl = Math.sin(rawT * Math.PI) * (1 - eased);
      const x = p.sx + (p.tx - p.sx) * eased + p.arcX * swirl;
      const y = p.sy + (p.ty - p.sy) * eased + p.arcY * swirl;

      let alpha = 0.25 + 0.75 * eased;
      let scale = 0.75 + 0.25 * eased;

      // Hiệu ứng lấp lánh nhẹ cho ngôi sao, dây đèn và quả châu sau khi tụ xong
      if (rawT >= 1 && (p.kind === "star" || p.kind === "ornament" || p.kind === "garland")) {
        const speedMul = musicPlaying ? 1.85 : 1;
        const pulse = 0.5 + 0.5 * Math.sin(now * p.twinkleSpeed * speedMul + p.twinklePhase);
        alpha = 0.65 + pulse * 0.35;
        scale = p.kind === "star" ? 0.95 + pulse * 0.26 : 0.92 + pulse * 0.18;
      }

      const drawSize = p.size * scale;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
    }

    ctx.globalAlpha = 1;

    if (allSettled && captionEl && !captionEl.classList.contains("is-visible")) {
      captionEl.classList.add("is-visible");
    }
  }

  function loop(now) {
    renderFrame(now);
    if (prefersReducedMotion) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", () => {
    if (hasAssembledOnce) {
      syncTargetsAndResize();
      if (prefersReducedMotion) renderFrame(performance.now());
    }
  });

  return {
    triggerAssembly,
    setMusicPlaying(playing) {
      musicPlaying = Boolean(playing);
    },
  };
}

