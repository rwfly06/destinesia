const STACK = ['Next.js', 'ExpressJS', 'MongoDB', 'MinIO', 'Swagger', 'Docker'];

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
const apiBase = apiUrl.replace(/\/api\/v1\/?$/, '');

export default function HomePage() {
  return (
    <main className="hero">
      <span className="badge">Fondasi M0 — proyek dalam pengembangan</span>

      <h1 className="brand">Destinesia</h1>
      <p className="tagline">Discover Every Destination Across Indonesia.</p>

      <p className="desc">
        Portal informasi wisata Indonesia — 38 provinsi, 380+ destinasi, bilingual (ID/EN).
        Murni media eksplorasi &amp; informasi: tanpa transaksi, tanpa booking, tanpa iklan.
      </p>

      <ul className="stack" aria-label="Teknologi yang digunakan">
        {STACK.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="links">
        <a className="btn" href={`${apiBase}/docs`}>
          API Docs (Swagger)
        </a>
        <a className="btn ghost" href={`${apiBase}/health`}>
          API Health
        </a>
      </div>

      <footer className="foot">
        <p>
          Roadmap: M1 Backend inti → M2 Places &amp; Media → M3 Dataset 380+ → M4 Frontend publik
          → M5 Admin → M6 Rilis
        </p>
      </footer>
    </main>
  );
}
