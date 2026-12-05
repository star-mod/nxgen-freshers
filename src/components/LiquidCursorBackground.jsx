import { useEffect, useRef } from 'react'

export default function LiquidCursorBackground() {
  const cursorOrbRef = useRef(null)
  const layerFrontRef = useRef(null)
  const layerMidRef = useRef(null)
  const layerBackRef = useRef(null)

  useEffect(() => {
    let targetX = window.innerWidth * 0.5
    let targetY = window.innerHeight * 0.45
    let currentX = targetX
    let currentY = targetY
    let rafId = null

    const onMove = (e) => {
      targetX = e.clientX
      targetY = e.clientY
    }

    const animate = () => {
      currentX += (targetX - currentX) * 0.12
      currentY += (targetY - currentY) * 0.12

      const vw = window.innerWidth || 1
      const vh = window.innerHeight || 1
      const nx = (currentX / vw) * 2 - 1
      const ny = (currentY / vh) * 2 - 1

      if (cursorOrbRef.current) {
        cursorOrbRef.current.style.transform = `translate3d(${(currentX - 190).toFixed(1)}px, ${(currentY - 190).toFixed(1)}px, 60px) rotateX(${(-ny * 22).toFixed(2)}deg) rotateY(${(nx * 22).toFixed(2)}deg)`
      }

      if (layerFrontRef.current) {
        layerFrontRef.current.style.transform = `translate3d(${(nx * 55).toFixed(1)}px, ${(ny * 45).toFixed(1)}px, 90px) rotateX(${(-ny * 18).toFixed(2)}deg) rotateY(${(nx * 20).toFixed(2)}deg)`
      }

      if (layerMidRef.current) {
        layerMidRef.current.style.transform = `translate3d(${(-nx * 36).toFixed(1)}px, ${(-ny * 30).toFixed(1)}px, 40px) rotateX(${(ny * 14).toFixed(2)}deg) rotateY(${(-nx * 16).toFixed(2)}deg)`
      }

      if (layerBackRef.current) {
        layerBackRef.current.style.transform = `translate3d(${(nx * 22).toFixed(1)}px, ${(ny * 20).toFixed(1)}px, -30px) rotateZ(${(nx * 10).toFixed(2)}deg)`
      }

      rafId = window.requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('pointermove', onMove)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
    >
      {/* Cursor-following 3D liquid orb */}
      <div
        ref={cursorOrbRef}
        className="absolute top-0 left-0 h-[380px] w-[380px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 32% 32%, rgba(255, 255, 255, 0.95), rgba(251, 146, 60, 0.52) 36%, rgba(244, 63, 94, 0.36) 66%, transparent 78%)',
          filter: 'blur(22px)',
          boxShadow: 'inset 0 0 60px rgba(255, 255, 255, 0.8)',
        }}
      />

      {/* Back 3D liquid blobs */}
      <div
        ref={layerBackRef}
        className="absolute inset-0 will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute -top-20 right-[8%] h-[420px] w-[420px] rounded-full blur-3xl opacity-80"
          style={{
            background:
              'radial-gradient(circle, rgba(251, 191, 36, 0.55), rgba(251, 146, 60, 0.32), transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[-80px] left-[6%] h-[460px] w-[460px] rounded-full blur-3xl opacity-80"
          style={{
            background:
              'radial-gradient(circle, rgba(244, 63, 94, 0.45), rgba(253, 186, 116, 0.34), transparent 72%)',
          }}
        />
      </div>

      {/* Mid 3D frosted glass rings & pills */}
      <div
        ref={layerMidRef}
        className="absolute inset-0 will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute top-[16%] right-[10%] h-56 w-56 rounded-full border-[20px] border-white/70"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.45), rgba(251,146,60,0.28))',
            backdropFilter: 'blur(12px)',
            boxShadow:
              '0 28px 55px -12px rgba(234, 88, 12, 0.25), inset 0 4px 16px rgba(255,255,255,0.9)',
          }}
        />
        <div
          className="absolute bottom-[14%] left-[5%] h-36 w-68 rounded-[3rem] border border-white/80 rotate-[-14deg]"
          style={{
            background:
              'linear-gradient(135deg, rgba(255, 255, 255, 0.72), rgba(251, 191, 36, 0.30))',
            backdropFilter: 'blur(16px)',
            boxShadow:
              '0 24px 48px -12px rgba(245, 158, 11, 0.24), inset 0 2px 8px rgba(255,255,255,0.95)',
          }}
        />
      </div>

      {/* Front 3D specular glass prism & sphere */}
      <div
        ref={layerFrontRef}
        className="absolute inset-0 will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute top-[52%] right-[6%] h-32 w-32 rounded-3xl border border-white/85 rotate-12"
          style={{
            background:
              'linear-gradient(145deg, rgba(255, 255, 255, 0.78), rgba(244, 63, 94, 0.30))',
            backdropFilter: 'blur(16px)',
            boxShadow:
              '0 26px 52px -12px rgba(225, 29, 72, 0.26), inset 0 2px 8px rgba(255,255,255,0.98)',
          }}
        />
        <div
          className="absolute top-[14%] left-[10%] h-24 w-24 rounded-full border border-white/90"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.96), rgba(251, 146, 60, 0.48))',
            boxShadow:
              '0 20px 40px -10px rgba(234, 88, 12, 0.28), inset 0 2px 10px rgba(255,255,255,1)',
          }}
        />
      </div>
    </div>
  )
}
