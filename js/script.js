/* ============================================================
   我的梦幻小宇宙 - 交互逻辑
   1. 歌曲数据（可以换成你自己的歌）
   2. 点击歌曲 → 播放音乐 + 切换网站主题
   3. Canvas 粒子动画：星空 / 阳光 / 雨滴
   ============================================================ */

/* ---------- 1. 歌曲数据 ----------
   想换成自己的歌：
   ① 把 mp3 文件放进网站的 music 文件夹（没有就新建一个）
   ② 把下面的 src 改成 "music/你的文件名.mp3"
   （也可以直接用网上免费音乐的链接） */
const SONGS = [
  {
    title: "梦幻星尘",
    theme: "star",                 // 对应主题：梦幻星空
    themeName: "梦幻星空 · 深紫夜空",
    emoji: "🌌",
    desc: "安静、飘渺，像在深夜的星海里漫游",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    title: "晴天阳光",
    theme: "sunny",                // 对应主题：阳光欢快
    themeName: "阳光欢快 · 明亮温暖",
    emoji: "☀️",
    desc: "轻快明亮，阳光洒下来的好心情",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "灰色雨天",
    theme: "rain",                 // 对应主题：忧郁雨天
    themeName: "忧郁雨天 · 灰黑与雨",
    emoji: "🌧️",
    desc: "慢而忧郁，窗外下着雨的心情",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
  }
];

/* ---------- 2. 播放与主题切换 ---------- */
const audio = document.getElementById("audio");
const playBtn = document.getElementById("play-btn");
const songList = document.getElementById("song-list");
const nowTitle = document.getElementById("now-title");
const nowTheme = document.getElementById("now-theme");
const volume = document.getElementById("volume");
let currentIndex = -1;   // 当前播放第几首（-1 表示没选）
let isPlaying = false;

/* 生成歌曲卡片 */
SONGS.forEach((song, i) => {
  const card = document.createElement("button");
  card.className = "song-card";
  card.innerHTML = `
    <span class="emoji">${song.emoji}</span>
    <div class="s-title">${song.title}</div>
    <div class="s-theme">${song.desc}</div>
    <span class="s-badge">${song.themeName}</span>
  `;
  card.addEventListener("click", () => selectSong(i));
  songList.appendChild(card);
});

/* 选择一首歌 */
function selectSong(i) {
  currentIndex = i;
  const song = SONGS[i];

  // 切换网站主题（同时触发背景与粒子变化）
  document.body.dataset.theme = song.theme;
  spawnParticles(song.theme);

  // 切换音乐
  audio.src = song.src;
  audio.play();
  isPlaying = true;
  updateUI();

  // 高亮当前卡片
  document.querySelectorAll(".song-card").forEach((c, j) => {
    c.classList.toggle("active", j === i);
  });
}

/* 播放 / 暂停 */
playBtn.addEventListener("click", () => {
  if (currentIndex === -1) {
    selectSong(0);               // 没选歌时默认第一首
    return;
  }
  if (isPlaying) {
    audio.pause();
    isPlaying = false;
  } else {
    audio.play();
    isPlaying = true;
  }
  updateUI();
});

/* 播放结束自动切下一首 */
audio.addEventListener("ended", () => {
  selectSong((currentIndex + 1) % SONGS.length);
});

/* 音量 */
volume.addEventListener("input", () => {
  audio.volume = parseFloat(volume.value);
});
audio.volume = 0.7;

/* 更新播放器按钮与文字 */
function updateUI() {
  playBtn.textContent = isPlaying ? "⏸ 暂停" : "▶ 播放";
  if (currentIndex !== -1) {
    nowTitle.textContent = `${SONGS[currentIndex].emoji} ${SONGS[currentIndex].title}`;
    nowTheme.textContent = "当前心情：" + SONGS[currentIndex].themeName;
  } else {
    nowTitle.textContent = "还没选歌";
    nowTheme.textContent = "";
  }
}

/* ---------- 3. Canvas 粒子动画 ---------- */
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let rafId = null;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

/* 按主题生成粒子 */
function spawnParticles(theme) {
  particles = [];
  const area = window.innerWidth * window.innerHeight;
  let count = Math.min(130, Math.floor(area / 11000));

  for (let i = 0; i < count; i++) {
    const p = {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2 + 0.6,
      speedY: 0,
      speedX: 0,
      opacity: Math.random() * 0.6 + 0.3,
      twinkle: Math.random() * Math.PI * 2,
      len: Math.random() * 14 + 8,
      color: "#ffffff",
      type: theme
    };

    if (theme === "sunny") {
      p.color = Math.random() > 0.5 ? "#fff3c4" : "#ffd54f";
      p.speedY = Math.random() * 0.6 + 0.2;   // 光点缓缓飘落
      p.speedX = (Math.random() - 0.5) * 0.4;
      p.size = Math.random() * 3 + 1;
    } else if (theme === "rain") {
      p.color = Math.random() > 0.6 ? "#9db8d9" : "#c7d6e8";
      p.speedY = Math.random() * 6 + 4;       // 雨滴下落
      p.size = Math.random() * 1.2 + 0.6;
    } else {
      // star：星星 + 少数萤火虫
      p.color = Math.random() > 0.85 ? "#c4b5fd" : "#ffffff";
      p.speedY = (Math.random() - 0.5) * 0.15;
      p.speedX = (Math.random() - 0.5) * 0.15;
    }
    particles.push(p);
  }

  /* 流星（星空主题专属） */
  if (theme === "star") {
    for (let i = 0; i < 2; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight * 0.4,
        size: 2,
        speedX: 4 + Math.random() * 3,
        speedY: 1.6 + Math.random() * 1.2,
        opacity: 0.9,
        len: 60 + Math.random() * 60,
        color: "#ffffff",
        type: "meteor"
      });
    }
  }
}

/* 动画主循环 */
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const theme = document.body.dataset.theme;

  for (const p of particles) {
    if (p.type === "meteor") {
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.len * 0.35, p.y - p.len * 0.12);
      ctx.stroke();
      p.x += p.speedX;
      p.y += p.speedY;
      if (p.x > canvas.width + 100 || p.y > canvas.height + 100) {
        p.x = Math.random() * canvas.width;
        p.y = -20;
      }
      continue;
    }

    /* 移动 */
    p.x += p.speedX;
    p.y += p.speedY;

    /* 边界回绕 */
    if (p.y > canvas.height + 20) { p.y = -10; p.x = Math.random() * canvas.width; }
    if (p.y < -20) { p.y = canvas.height + 10; }
    if (p.x > canvas.width + 20) { p.x = -10; }
    if (p.x < -20) { p.x = canvas.width + 10; }

    /* 星星闪烁 */
    p.twinkle += 0.05;
    const alpha = p.opacity * (0.5 + 0.5 * Math.sin(p.twinkle));

    if (theme === "rain") {
      /* 雨滴：细长线条 + 斜向 */
      ctx.strokeStyle = `rgba(190,210,230,${alpha})`;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 3, p.y + p.len * 0.8);
      ctx.stroke();
    } else {
      /* 星星 / 阳光光点：圆形发光点 */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /* 阳光主题：右上角太阳光晕 */
  if (theme === "sunny") {
    const gx = canvas.width * 0.82;
    const gy = canvas.height * 0.14;
    const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, 160);
    grad.addColorStop(0, "rgba(255,220,120,0.55)");
    grad.addColorStop(0.4, "rgba(255,200,80,0.18)");
    grad.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 170, gy - 170, 340, 340);
  }

  rafId = requestAnimationFrame(animate);
}

/* 页面打开时先铺好星空 */
spawnParticles("star");
animate();
