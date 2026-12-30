import type { BoardPattern } from "@/lib/customize/catalog";

const cache = new Map<string, string>();

function hash(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function paint(pattern: BoardPattern, base: string, seed: number, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  if (pattern === "oak" || pattern === "walnut" || pattern === "ebony") {
    const lines = pattern === "ebony" ? 18 : 14;
    for (let index = 0; index < lines; index += 1) {
      const y = (index / lines) * size + hash(seed + index) * 6;
      ctx.strokeStyle = pattern === "ebony" ? "rgba(255,255,255,0.05)" : "rgba(70,40,18,0.16)";
      ctx.lineWidth = pattern === "walnut" ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 8) {
        const wave = Math.sin((x + seed * 13) * (pattern === "walnut" ? 0.08 : 0.04)) * (pattern === "oak" ? 3 : 5);
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }

  if (pattern === "marble-white" || pattern === "marble-black") {
    ctx.strokeStyle = pattern === "marble-white" ? "rgba(90,90,96,0.28)" : "rgba(230,226,220,0.28)";
    ctx.lineWidth = 1.4;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      let x = hash(seed + index) * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += (hash(seed + index + y) - 0.45) * 16;
        y += 10;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  if (pattern === "jade") {
    for (let index = 0; index < 8; index += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.04 + hash(seed + index) * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(hash(seed + index * 3) * size, hash(seed + index * 5) * size, 18, 10, hash(index), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "gold") {
    for (let x = -size; x < size * 2; x += 6) {
      ctx.strokeStyle = "rgba(255,244,210,0.18)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + size, size);
      ctx.stroke();
    }
  }

  if (pattern === "glass") {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "rgba(255,255,255,0.38)");
    gradient.addColorStop(0.45, "rgba(255,255,255,0.02)");
    gradient.addColorStop(1, "rgba(180,220,230,0.2)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  if (pattern === "sakura") {
    for (let index = 0; index < 7; index += 1) {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.ellipse(hash(seed + index) * size, hash(seed + index + 4) * size, 5, 3, hash(index) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (pattern === "ocean") {
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    for (let index = 0; index < 6; index += 1) {
      ctx.beginPath();
      const y = (index + 0.4) * (size / 6);
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 6) ctx.lineTo(x, y + Math.sin(x * 0.12 + seed) * 3);
      ctx.stroke();
    }
  }

  if (pattern === "scales") {
    ctx.strokeStyle = "rgba(255,230,190,0.22)";
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        const x = col * (size / 5) + (row % 2) * 8;
        const y = row * (size / 5);
        ctx.beginPath();
        ctx.arc(x, y, 9, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  }

  if (pattern === "galaxy") {
    for (let index = 0; index < 28; index += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.35 + hash(seed + index) * 0.5})`;
      ctx.fillRect(hash(seed + index * 2) * size, hash(seed + index * 3) * size, 1.4, 1.4);
    }
    ctx.fillStyle = "rgba(140,110,220,0.16)";
    ctx.beginPath();
    ctx.ellipse(size * 0.6, size * 0.4, 22, 12, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (pattern === "cyber") {
    ctx.strokeStyle = "rgba(70,230,210,0.4)";
    ctx.lineWidth = 1;
    for (let pos = 0; pos <= size; pos += size / 4) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
  }

  if (pattern === "neon") {
    ctx.strokeStyle = "rgba(214,160,255,0.55)";
    ctx.lineWidth = 1.4;
    for (let pos = -size; pos < size * 2; pos += 10) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos + size * 0.45, size);
      ctx.stroke();
    }
  }

  return canvas.toDataURL("image/png");
}

export function boardTextureUrl(pattern: BoardPattern, color: string, seed: number, size = 128) {
  if (typeof document === "undefined") return "";
  const key = `${pattern}:${color}:${seed}:${size}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const url = paint(pattern, color, seed, size);
  cache.set(key, url);
  return url;
}

export function paintBackground(scene: string, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const fill = (top: string, bottom: string) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  if (scene === "japanese-garden") {
    fill("#d7e4d2", "#8eaa86");
    ctx.fillStyle = "#6f8f78";
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.78, width * 0.42, height * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c5b49a";
    ctx.beginPath();
    ctx.ellipse(width * 0.28, height * 0.7, 36, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (scene === "sakura") {
    fill("#f7e4ea", "#e7b7c4");
    ctx.fillStyle = "#f4c2ce";
    for (let index = 0; index < 18; index += 1) {
      ctx.beginPath();
      ctx.ellipse((index * 97) % width, (index * 53) % height, 16, 9, index, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === "royal-palace") {
    fill("#f3e2c4", "#c8a36a");
    ctx.fillStyle = "rgba(255,244,220,0.45)";
    for (let index = 0; index < 6; index += 1) ctx.fillRect(width * (0.08 + index * 0.15), height * 0.18, 28, height * 0.7);
  } else if (scene === "medieval-castle") {
    fill("#8ea0b5", "#4d5968");
    ctx.fillStyle = "#6d6258";
    ctx.fillRect(width * 0.18, height * 0.42, width * 0.18, height * 0.4);
    ctx.fillRect(width * 0.62, height * 0.34, width * 0.16, height * 0.48);
  } else if (scene === "galaxy") {
    fill("#120f28", "#05040c");
    for (let index = 0; index < 80; index += 1) {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillRect((index * 73) % width, (index * 41) % height, 1.5, 1.5);
    }
  } else if (scene === "night-city") {
    fill("#1a2238", "#07090f");
    ctx.fillStyle = "#243044";
    for (let index = 0; index < 9; index += 1) {
      const h = 80 + (index % 4) * 36;
      ctx.fillRect(index * (width / 9), height - h, width / 11, h);
    }
  } else if (scene === "mountains") {
    fill("#d5e4f2", "#8eabc0");
    ctx.fillStyle = "#6d8496";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.7);
    ctx.lineTo(width * 0.3, height * 0.38);
    ctx.lineTo(width * 0.55, height * 0.62);
    ctx.lineTo(width * 0.8, height * 0.32);
    ctx.lineTo(width, height * 0.66);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.fill();
  } else if (scene === "ocean") {
    fill("#b9dceb", "#2f7390");
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    for (let index = 0; index < 8; index += 1) {
      ctx.beginPath();
      ctx.moveTo(0, height * (0.45 + index * 0.06));
      ctx.lineTo(width, height * (0.48 + index * 0.06));
      ctx.stroke();
    }
  } else if (scene === "magic-realm") {
    fill("#24183a", "#0c0816");
    ctx.strokeStyle = "rgba(180,140,255,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.62, 70, Math.PI, 0);
    ctx.stroke();
  } else {
    fill("#f7f4ee", "#e7e1d6");
  }

  return canvas.toDataURL("image/jpeg", 0.82);
}
