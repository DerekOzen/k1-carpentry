// K1 Carpentry "page not found" screen. Helps a visitor get back on track.
export default function NotFound() {
  const b = { display: "inline-flex", alignItems: "center", minHeight: 56, padding: "14px 28px", fontWeight: 700, textDecoration: "none", border: "2px solid #ff7a00" } as const;
  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", padding: "40px 24px", color: "#191a19", background: "#fff" }}>
      <style dangerouslySetInnerHTML={{ __html: '@font-face{font-family:Figtree;src:url(/uploads/figtree.woff2) format("woff2");font-weight:300 900;font-display:swap}' }} />
      <div style={{ maxWidth: 720, margin: "0 auto", width: "100%" }}>
        <a href="/"><img src="/uploads/k1-carpentry-and-construction-logo.webp" alt="K1 Carpentry and Construction" width={160} height={121} style={{ marginBottom: 40 }} /></a>
        <h1 style={{ fontSize: "clamp(2.2rem,6vw,4rem)", lineHeight: 1.05, fontWeight: 750, letterSpacing: "-.035em", margin: "0 0 20px" }}>We cannot find that page</h1>
        <p style={{ fontSize: 19, lineHeight: 1.6, color: "#5b5e5b", margin: "0 0 32px" }}>It may have moved. Start from the home page, or call and ask us.</p>
        <p style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: 0 }}>
          <a href="/" style={{ ...b, background: "#ff7a00", color: "#191a19" }}>Go to the Home Page</a>
          <a href="tel:0403866555" style={{ ...b, borderColor: "#191a19", color: "#191a19" }}>Call 0403 866 555</a>
        </p>
      </div>
    </main>
  );
}
