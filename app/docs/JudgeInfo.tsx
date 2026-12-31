export default function JudgeInfo() {
  return (
    <section
      style={{
        maxWidth: 900,
        margin: "2rem auto",
        padding: "0 1rem",
        overflowWrap: "anywhere",
      }}
      className="space-y-2 text-sm text-slate-700"
    >
      <h2 className="pt-2 text-base text-slate-900">
        <b>Demo Credentials</b>
      </h2>
      <p>Admin: admin@amarodhikar.demo / admin123</p>
      <p>Volunteer: volunteer@amarodhikar.demo / volunteer123</p>
      <p>Citizen: citizen@amarodhikar.demo / citizen123</p>

      <h2 className="pt-3 text-base text-slate-900">
        <b>System Setup</b>
      </h2>
      <p>See README.md in the repository.</p>
      <p>
        <a
          href="https://github.com/prosun25/Amar-Odhikar"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-brand-700 underline"
        >
          GitHub Repository
        </a>
      </p>

      <h2 className="pt-3 text-base text-slate-900">
        <b>Third-party and AI Disclosure</b>
      </h2>
      <p>
        Libraries and services: Next.js 16, React 19, TypeScript, Tailwind CSS, Lucide React,
        Mongoose (MongoDB Atlas), bcryptjs, jose (JWT), Cloudinary Upload API, Google Fonts (Inter,
        Hind Siliguri), Browser Web Speech API, and Vercel.
      </p>
      <p>
        AI tools: Google Antigravity (Claude and Gemini models) and Nano Banana image generator.
      </p>
      <p>
        AI contributed: Assisted with UI component scaffolding, bilingual copy drafting, Next.js API
        route handlers, automated test cases, and generating the four illustrative images in
        public/images/.
      </p>
      <p>
        Team built: Domain B (SDG 10.2) problem selection and civic workflow design, Bangladesh
        social-safety-net programme selection and FY 2026-27 allowance rule verification, MongoDB
        Atlas and Cloudinary configuration, role-based privacy rules, testing, and Vercel
        deployment.
      </p>
      <p>
        Images: Four AI-generated illustrative images stored locally in public/images/
        (hero-community.jpg, story-disability.jpg, story-teaworker.jpg, legal-aid-desk.jpg); UI
        icons from lucide-react.
      </p>
    </section>
  );
}
