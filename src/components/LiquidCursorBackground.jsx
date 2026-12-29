import { useEffect, useRef } from 'react'

export default function LiquidCursorBackground() {
  const farPlaneRef = useRef(null)
  const middlePlaneRef = useRef(null)
  const nearPlaneRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let frame = 0
    const onPointerMove = (event) => {
      if (event.pointerType !== 'mouse') return
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const x = (event.clientX / (window.innerWidth || 1)) * 2 - 1
        const y = (event.clientY / (window.innerHeight || 1)) * 2 - 1
        if (farPlaneRef.current) {
          farPlaneRef.current.style.transform = `translate3d(${x * 10}px, ${y * 8}px, -20px) rotateX(${-y * 4 - 5}deg) rotateY(${x * 6 - 10}deg) rotateZ(-13deg)`
        }
        if (middlePlaneRef.current) {
          middlePlaneRef.current.style.transform = `translate3d(${-x * 14}px, ${-y * 10}px, 18px) rotateX(${y * 5 + 4}deg) rotateY(${-x * 7 + 12}deg) rotateZ(12deg)`
        }
        if (nearPlaneRef.current) {
          nearPlaneRef.current.style.transform = `translate3d(${x * 8}px, ${-y * 7}px, 32px) rotateX(${y * 4 - 3}deg) rotateY(${x * 5 - 8}deg) rotateZ(-8deg)`
        }
      })
    }

    const resetPlanes = () => {
      window.cancelAnimationFrame(frame)
      if (farPlaneRef.current) farPlaneRef.current.style.transform = 'translate3d(0, 0, -20px) rotateX(-5deg) rotateY(-10deg) rotateZ(-13deg)'
      if (middlePlaneRef.current) middlePlaneRef.current.style.transform = 'translate3d(0, 0, 18px) rotateX(4deg) rotateY(12deg) rotateZ(12deg)'
      if (nearPlaneRef.current) nearPlaneRef.current.style.transform = 'translate3d(0, 0, 32px) rotateX(-3deg) rotateY(-8deg) rotateZ(-8deg)'
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', resetPlanes, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', resetPlanes)
    }
  }, [])

  const planeStyle = {
    transformStyle: 'preserve-3d',
    transition: 'transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1)',
    willChange: 'transform',
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 52% at 4% 0%, rgba(224, 242, 254, 0.72), transparent 72%), radial-gradient(ellipse 54% 48% at 100% 78%, rgba(237, 233, 254, 0.58), transparent 72%), linear-gradient(145deg, #f8fafc 0%, #f1f5f9 58%, #f8fafc 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(100, 116, 139, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(100, 116, 139, 0.12) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'linear-gradient(to bottom, black, transparent 78%)',
        }}
      />

      <div className="absolute inset-0 overflow-hidden" style={{ perspective: '1100px', transformStyle: 'preserve-3d' }}>
        <div
          ref={farPlaneRef}
          className="absolute -right-24 top-[8%] h-44 w-72 opacity-45 sm:right-[4%] sm:h-56 sm:w-[26rem]"
          style={{ ...planeStyle, transform: 'translate3d(0, 0, -20px) rotateX(-5deg) rotateY(-10deg) rotateZ(-13deg)' }}
        >
          <div
            className="absolute inset-0 rounded-[2rem] border border-white/80"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.62), rgba(224,242,254,0.24) 48%, rgba(191,219,254,0.14))',
              boxShadow: '0 26px 70px rgba(71, 85, 105, 0.09), inset 0 1px 0 rgba(255,255,255,0.95)',
              backdropFilter: 'blur(3px) saturate(150%)',
            }}
          />
          <div className="absolute left-8 right-8 top-7 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />
          <div
            className="absolute bottom-5 left-7 right-7 h-14 rounded-2xl border border-white/65"
            style={{
              transform: 'translateZ(18px)',
              background: 'linear-gradient(120deg, rgba(255,255,255,0.30), rgba(219,234,254,0.10))',
            }}
          />
        </div>

        <div
          ref={middlePlaneRef}
          className="absolute -bottom-20 -left-24 h-48 w-72 opacity-35 sm:bottom-[12%] sm:left-[5%] sm:h-56 sm:w-[25rem]"
          style={{ ...planeStyle, transform: 'translate3d(0, 0, 18px) rotateX(4deg) rotateY(12deg) rotateZ(12deg)' }}
        >
          <div
            className="absolute inset-0 rounded-[2rem] border border-white/75"
            style={{
              background: 'linear-gradient(145deg, rgba(255,255,255,0.56), rgba(224,242,254,0.18) 54%, rgba(237,233,254,0.14))',
              boxShadow: '0 22px 60px rgba(71, 85, 105, 0.08), inset 0 1px 0 rgba(255,255,255,0.92)',
              backdropFilter: 'blur(3px) saturate(150%)',
            }}
          />
          <div className="absolute bottom-7 left-8 top-7 w-px bg-gradient-to-b from-transparent via-white/80 to-transparent" />
        </div>

        <div
          ref={nearPlaneRef}
          className="absolute -bottom-16 -right-20 h-28 w-52 opacity-30 sm:bottom-[22%] sm:right-[8%] sm:h-36 sm:w-64"
          style={{ ...planeStyle, transform: 'translate3d(0, 0, 32px) rotateX(-3deg) rotateY(-8deg) rotateZ(-8deg)' }}
        >
          <div
            className="absolute inset-0 rounded-[1.75rem] border border-white/80"
            style={{
              background: 'linear-gradient(130deg, rgba(255,255,255,0.52), rgba(219,234,254,0.17))',
              boxShadow: '0 20px 48px rgba(71, 85, 105, 0.08), inset 0 1px 0 rgba(255,255,255,0.9)',
              backdropFilter: 'blur(4px) saturate(155%)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
