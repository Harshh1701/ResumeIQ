
function JobDescription({ description, setDescription }) {
  const maxCharacters = 12000;

  return (
    <section className="bg-slate-950 px-6 py-16">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            Step 02
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white">
            Add Job Description
          </h2>

          <p className="mt-3 text-slate-400">
            Paste the job description you want your resume compared against.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Paste the complete job description here..."
            rows={10}
            maxLength={maxCharacters}
            className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 text-white placeholder-slate-500 outline-none transition focus:border-blue-500"
          />

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Include responsibilities, requirements and desired skills.
            </p>

            <p className="shrink-0 text-sm text-slate-400">
              {description.length}/{maxCharacters}
            </p>
          </div>

          <button
            onClick={() => setDescription("")}
            disabled={!description}
            className="mt-5 text-sm text-blue-400 transition hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear text
          </button>
        </div>
      </div>
    </section>
  );
}

export default JobDescription;
