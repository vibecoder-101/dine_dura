/** Whisper-quiet botanical page arrival on every Next.js App Router navigation */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden="true" className="dd-veil-sweep" />
      <div className="dd-page-enter">{children}</div>
    </>
  );
}
