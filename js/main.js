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
  initScreenFlow();
  initMusicPlayer();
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
function initScreenFlow() {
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
  });

  backToLetterBtn?.addEventListener("click", () => {
    switchScreen(screenMusic, screenLetter);
  });
}

/* =========================================================
   3. TRÌNH PHÁT NHẠC & ĐỒNG BỘ LYRICS TỪ FILE .LRC
   ========================================================= */
function initMusicPlayer() {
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
      p.textContent = line.text || "♪";
      p.dataset.index = String(index);
      p.dataset.time = String(line.time);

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

