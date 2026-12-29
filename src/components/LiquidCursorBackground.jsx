export default function LiquidCursorBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 52% at 4% 0%, rgba(191, 219, 254, 0.62), transparent 72%), radial-gradient(ellipse 54% 48% at 100% 78%, rgba(147, 197, 253, 0.34), transparent 72%), linear-gradient(145deg, #e8eff7 0%, #dce7f2 54%, #eaf1f8 100%)',
        }}
      />
    </div>
  )
}
