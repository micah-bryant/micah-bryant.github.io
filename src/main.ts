import "../css/style.css"

/* =====================
   Canvas - Forest Night Scene
   ===================== */
;(function () {
  const canvas = document.getElementById("hero-canvas") as HTMLCanvasElement | null
  const ctx = canvas?.getContext("2d") ?? null
  if (!canvas || !ctx) return

  const FIREFLY_COUNT = 55
  const STAR_COUNT = 130

  interface Firefly {
    x: number
    y: number
    vx: number
    vy: number
    r: number
    opacity: number
    fadeSpeed: number
    fadeDir: number
    warm: boolean
  }
  interface Star {
    x: number
    y: number
    r: number
    opacity: number
    twinkleSpeed: number
    twinkleDir: number
  }

  let fireflies: Firefly[] = []
  let stars: Star[] = []
  let treePath = new Path2D()
  let width = 0
  let height = 0

  function resize() {
    width = canvas!.width = canvas!.offsetWidth
    height = canvas!.height = canvas!.offsetHeight
    buildTreeline()
  }

  function buildTreeline() {
    treePath = new Path2D()

    // [centerX ratio, heightRatio, widthRatio]
    const treeData: [number, number, number][] = [
      [0.02, 0.38, 0.028], [0.07, 0.5, 0.026], [0.11, 0.6, 0.03],
      [0.16, 0.44, 0.024], [0.21, 0.56, 0.028], [0.26, 0.42, 0.022],
      [0.31, 0.52, 0.026], [0.36, 0.63, 0.032], [0.4, 0.48, 0.024],
      [0.45, 0.58, 0.028], [0.5, 0.53, 0.026], [0.55, 0.66, 0.034],
      [0.59, 0.5, 0.026], [0.64, 0.58, 0.03], [0.69, 0.46, 0.024],
      [0.74, 0.56, 0.028], [0.78, 0.62, 0.032], [0.83, 0.48, 0.026],
      [0.88, 0.54, 0.028], [0.93, 0.4, 0.026], [0.98, 0.44, 0.024],
    ]

    treeData.forEach(([xr, hr, wr]) => {
      const cx = xr * width
      const treeH = hr * height
      const treeW = wr * width
      const baseY = height
      const topY = baseY - treeH

      // Sequoia silhouette: slightly tapered, narrow column
      treePath.moveTo(cx, topY)
      treePath.bezierCurveTo(
        cx - treeW * 0.3, topY + treeH * 0.25,
        cx - treeW * 0.5, topY + treeH * 0.6,
        cx - treeW * 0.5, baseY,
      )
      treePath.lineTo(cx + treeW * 0.5, baseY)
      treePath.bezierCurveTo(
        cx + treeW * 0.5, topY + treeH * 0.6,
        cx + treeW * 0.3, topY + treeH * 0.25,
        cx, topY,
      )
      treePath.closePath()
    })

    // Solid ground fill at bottom
    treePath.rect(0, height * 0.7, width, height * 0.3)
  }

  function randomFirefly(): Firefly {
    return {
      x: Math.random() * width,
      y: Math.random() * height * 0.75,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(Math.random() * 0.18 + 0.04),
      r: Math.random() * 1.6 + 0.8,
      opacity: Math.random(),
      fadeSpeed: Math.random() * 0.005 + 0.002,
      fadeDir: Math.random() > 0.5 ? 1 : -1,
      warm: Math.random() > 0.35,
    }
  }

  function randomStar(): Star {
    return {
      x: Math.random() * width,
      y: Math.random() * height * 0.55,
      r: Math.random() * 0.9 + 0.2,
      opacity: Math.random() * 0.55 + 0.15,
      twinkleSpeed: Math.random() * 0.003 + 0.0008,
      twinkleDir: Math.random() > 0.5 ? 1 : -1,
    }
  }

  function init() {
    resize()
    fireflies = Array.from({ length: FIREFLY_COUNT }, randomFirefly)
    stars = Array.from({ length: STAR_COUNT }, randomStar)
  }

  function drawBackground() {
    const grad = ctx!.createLinearGradient(0, 0, 0, height)
    grad.addColorStop(0, "#040b06")
    grad.addColorStop(0.55, "#071510")
    grad.addColorStop(1, "#030908")
    ctx!.fillStyle = grad
    ctx!.fillRect(0, 0, width, height)
  }

  function drawStars() {
    for (const s of stars) {
      s.opacity += s.twinkleSpeed * s.twinkleDir
      if (s.opacity > 0.75) s.twinkleDir = -1
      if (s.opacity < 0.08) s.twinkleDir = 1

      ctx!.beginPath()
      ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx!.fillStyle = `rgba(220, 235, 210, ${s.opacity})`
      ctx!.fill()
    }
  }

  function drawFireflies() {
    for (const f of fireflies) {
      f.x += f.vx
      f.y += f.vy
      f.opacity += f.fadeSpeed * f.fadeDir

      if (f.opacity >= 1) {
        f.opacity = 1
        f.fadeDir = -1
      }
      if (f.opacity <= 0) {
        f.opacity = 0
        f.fadeDir = 1
        f.x = Math.random() * width
        f.y = height * 0.72
        f.vx = (Math.random() - 0.5) * 0.22
        f.vy = -(Math.random() * 0.18 + 0.04)
      }

      if (f.x < -10) f.x = width + 10
      if (f.x > width + 10) f.x = -10

      ctx!.save()
      ctx!.globalAlpha = f.opacity
      const glowR = f.r * 5
      const gradient = ctx!.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowR)
      if (f.warm) {
        gradient.addColorStop(0, "rgba(255, 225, 100, 1)")
        gradient.addColorStop(0.3, "rgba(220, 148, 28, 0.55)")
        gradient.addColorStop(1, "rgba(190, 110, 10, 0)")
      } else {
        gradient.addColorStop(0, "rgba(190, 255, 155, 1)")
        gradient.addColorStop(0.3, "rgba(100, 200, 80, 0.5)")
        gradient.addColorStop(1, "rgba(50, 150, 40, 0)")
      }
      ctx!.beginPath()
      ctx!.arc(f.x, f.y, glowR, 0, Math.PI * 2)
      ctx!.fillStyle = gradient
      ctx!.fill()
      ctx!.restore()
    }
  }

  function drawTrees() {
    ctx!.fillStyle = "#020704"
    ctx!.fill(treePath)
  }

  function draw() {
    ctx!.clearRect(0, 0, width, height)
    drawBackground()
    drawStars()
    drawFireflies()
    drawTrees()
    requestAnimationFrame(draw)
  }

  window.addEventListener("resize", () => {
    resize()
    stars = Array.from({ length: STAR_COUNT }, randomStar)
  })

  init()
  draw()
})()

/* =====================
   Scroll Reveal
   ===================== */
;(function () {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible")
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.15 },
  )

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el))
})()
