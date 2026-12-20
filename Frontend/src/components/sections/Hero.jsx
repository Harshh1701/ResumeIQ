
function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-slate-950 px-6 py-28 md:py-36"
    >
      <div className="absolute left-1/2 top-0 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-5xl text-center">
        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400">
          AI-POWERED RESUME ANALYSIS
        </span>

        <h1 className="mt-8 text-5xl font-bold leading-tight text-white md:text-7xl">
          Your resume deserves
          <span className="text-blue-500"> more than a guess.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-400">
          Discover how well your resume matches a job description.
          Identify missing skills, uncover opportunities and make
          your next career move with confidence.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href="#analyzer"
            className="rounded-lg bg-blue-600 px-8 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            Analyze My Resume →
          </a>

          <a
            href="#how-it-works"
            className="rounded-lg border border-slate-700 px-8 py-4 font-semibold text-slate-300 transition hover:border-blue-500 hover:text-white"
          >
            How It Works
          </a>
        </div>

        <div
  id="how-it-works"
  className="mt-16 grid grid-cols-1 gap-4 text-left sm:grid-cols-3"
>
          {[
            ["01", "Upload Resume", "Add your existing resume."],
            ["02", "Add Job Description", "Tell us which role you want."],
            ["03", "Get Insights", "Discover your strengths and gaps."],
          ].map(([number, title, description]) => (
            <div
              key={number}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <p className="text-sm font-bold text-blue-400">{number}</p>
              <h3 className="mt-3 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;
