export default function LiquidCursorBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 48% at 4% 0%, rgba(148, 163, 184, 0.14), transparent 72%), radial-gradient(ellipse 48% 42% at 100% 78%, rgba(180, 155, 119, 0.09), transparent 72%), linear-gradient(145deg, #f8fafc 0%, #f5f7f8 54%, #faf9f6 100%)',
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
