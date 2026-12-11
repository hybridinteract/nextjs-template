/**
 * Three soft lights behind the top of every signed-in page, in the brand
 * colours (--glow-1 to 3). The glass sidebar, top bar and tab bar need colour behind them, or
 * frosted glass just looks grey. They are plain gradients, not blurred
 * shapes, so they cost nothing to draw and never move.
 */
export function PageGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden">
      <span className="absolute -top-56 left-[6%] h-[440px] w-[640px] bg-[radial-gradient(closest-side,var(--glow-1),transparent)]" />
      <span className="absolute -top-52 right-0 h-[380px] w-[560px] bg-[radial-gradient(closest-side,var(--glow-2),transparent)]" />
      <span className="absolute -top-36 left-[42%] h-[320px] w-[520px] bg-[radial-gradient(closest-side,var(--glow-3),transparent)]" />
    </div>
  );
}
