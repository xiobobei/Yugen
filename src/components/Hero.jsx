import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import './Hero.css'

const Hero = () => {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const smoothRef = useRef({ x: -9999, y: -9999 })
  const trailRef = useRef([])

  useEffect(() => {
    const hero = heroRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const TRAIL_LENGTH = 55
    const HEAD_RADIUS = 170

    const bottomImg = new Image()
    const topImg = new Image()
    
    // Ganti nama file ini sesuai gambar yang kamu taruh di public/images/
    bottomImg.src = '/images/twoo.jpg'   // Background gelap
    topImg.src = '/images/one.jpg'       // Karakter Leader / Anime face

    const resize = () => {
      canvas.width = hero.offsetWidth
      canvas.height = hero.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e) => {
      const rect = hero.getBoundingClientRect()
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }
    hero.addEventListener('mousemove', onMove)

    let rafId
    const draw = () => {
      const { width, height } = canvas
      const s = smoothRef.current
      const m = mouseRef.current
      
      s.x += (m.x - s.x) * 0.12
      s.y += (m.y - s.y) * 0.12

      trailRef.current.unshift({ x: s.x, y: s.y })
      if (trailRef.current.length > TRAIL_LENGTH) trailRef.current.length = TRAIL_LENGTH

      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(bottomImg, 0, 0, width, height)

      // Offscreen untuk mask
      const offscreen = document.createElement('canvas')
      offscreen.width = width
      offscreen.height = height
      const off = offscreen.getContext('2d')

      const trail = trailRef.current
      for (let i = 0; i < trail.length; i++) {
        const t = 1 - i / trail.length
        const r = HEAD_RADIUS * (0.3 + 0.7 * t)
        off.beginPath()
        off.arc(trail[i].x, trail[i].y, r, 0, Math.PI * 2)
        off.fillStyle = `rgba(0,0,0,${Math.pow(t, 1.6)})`
        off.fill()
      }

      off.globalCompositeOperation = 'source-in'
      off.drawImage(topImg, 0, 0, width, height)

      ctx.drawImage(offscreen, 0, 0)

      // Glow ungu-emas
      if (trail.length > 0) {
        const head = trail[0]
        const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, HEAD_RADIUS * 1.8)
        glow.addColorStop(0, 'rgba(180, 90, 255, 0.35)')
        glow.addColorStop(0.5, 'rgba(255, 220, 120, 0.18)')
        glow.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(head.x, head.y, HEAD_RADIUS * 1.8, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(draw)
    }

    let loaded = 0
    const checkLoad = () => { if (++loaded === 2) draw() }
    bottomImg.onload = checkLoad
    topImg.onload = checkLoad

    return () => {
      window.removeEventListener('resize', resize)
      hero.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="hero" ref={heroRef}>
      <canvas ref={canvasRef} className="hero-canvas" />

      <div className="hero-overlay">
        <div className="hero-content">
          <div className="left">
            <span className="eyebrow">幽玄 YŪGEN</span>
            <h1>THE LEADERS<br />AWAKEN</h1>
            <p>俺たちの時代が、今始まる。<br />Chosen by the unseen. Forged in shadow.</p>
            <a href="https://yugen.gg/" target="_blank" rel="noopener noreferrer" className="enter-btn">ENTER THE REALM ⚔︎</a>
            <a href="https://opensea.io/collection/yugen-master-keys" target="_blank" rel="noopener noreferrer" className="enter-btn">MASTER KEYS ⚔︎</a>
          </div>

          <div className="right">
            <span className="eyebrow">5 JUNE 2026</span>
            <h1>OPENSEA<br />EXCLUSIVE</h1>
            <p>700 Leaders • One Story • Eternal Legacy</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Hero