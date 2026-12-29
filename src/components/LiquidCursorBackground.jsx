export default function LiquidCursorBackground() {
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
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(100, 116, 139, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(100, 116, 139, 0.12) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'linear-gradient(to bottom, black, transparent 78%)',
        }}
      />
    </div>
  )
}
