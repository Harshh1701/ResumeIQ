
function AnalysisResults({ result, onReset }) {
  const analysis = result.analysis;

  const score = analysis.match_score;

  const getScoreLabel = () => {
    if (score >= 80) return "Strong Match";
    if (score >= 60) return "Good Match";
    if (score >= 40) return "Moderate Match";
    return "Needs Improvement";
  };

  const getScoreColor = () => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#3b82f6";
    if (score >= 40) return "#eab308";
    return "#ef4444";
  };

  return (
    <section className="mt-10 space-y-6 text-left">

      {/* Dashboard Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            Analysis Report
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Your Resume Insights
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Results for {result.filename}
          </p>
        </div>

        <button
          onClick={onReset}
          className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-white transition hover:border-blue-500 hover:bg-slate-800"
        >
          Analyze Another Resume
        </button>
      </div>

      {/* Score Card */}

      <div className="grid gap-6 md:grid-cols-2">

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">

          <p className="text-sm font-semibold text-slate-400">
            OVERALL MATCH SCORE
          </p>

          <div className="mt-6 flex items-center gap-6">

            <div
              className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(${getScoreColor()} ${score}%, #1e293b ${score}%)`
              }}
            >
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-slate-900">
                <span className="text-3xl font-bold text-white">
                  {score}%
                </span>
              </div>
            </div>

            <div>
              <h3
                className="text-xl font-bold"
                style={{ color: getScoreColor() }}
              >
                {getScoreLabel()}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {analysis.total_matched_skills} of{" "}
                {analysis.total_required_skills} required skills found.
              </p>
            </div>

          </div>
        </div>

        {/* Statistics */}

        <div className="grid grid-cols-2 gap-4">

          <div className="rounded-2xl border border-green-500/20 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Matched Skills</p>
            <h3 className="mt-3 text-4xl font-bold text-green-400">
              {analysis.total_matched_skills}
            </h3>
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Missing Skills</p>
            <h3 className="mt-3 text-4xl font-bold text-red-400">
              {analysis.missing_skills.length}
            </h3>
          </div>

          <div className="rounded-2xl border border-blue-500/20 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Additional Skills</p>
            <h3 className="mt-3 text-4xl font-bold text-blue-400">
              {analysis.extra_skills.length}
            </h3>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Resume Words</p>
            <h3 className="mt-3 text-4xl font-bold text-white">
              {result.resume_words}
            </h3>
          </div>

        </div>

      </div>

      {/* Matched Skills */}

      <div className="rounded-2xl border border-green-500/20 bg-slate-900 p-6">

        <h3 className="text-lg font-bold text-green-400">
          ✓ Matched Skills
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Skills recognised in both your resume and the job description.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {analysis.matched_skills.length > 0 ? (
            analysis.matched_skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-2 text-sm text-green-400"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-sm text-slate-400">
              No matched skills detected.
            </p>
          )}
        </div>

      </div>

      {/* Missing Skills */}

      <div className="rounded-2xl border border-red-500/20 bg-slate-900 p-6">

        <h3 className="text-lg font-bold text-red-400">
          Missing Skills
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Recognised job requirements not found in your resume.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {analysis.missing_skills.length > 0 ? (
            analysis.missing_skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm text-red-400"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-sm text-slate-400">
              No missing skills detected.
            </p>
          )}
        </div>

      </div>

      {/* Additional Skills */}

      <div className="rounded-2xl border border-blue-500/20 bg-slate-900 p-6">

        <h3 className="text-lg font-bold text-blue-400">
          Additional Skills
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Other recognised skills found in your resume.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {analysis.extra_skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-400"
            >
              {skill}
            </span>
          ))}
        </div>

      </div>

      {/* Recommendations */}

      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">

        <h3 className="text-xl font-bold text-white">
          Improvement Recommendations
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Suggestions based on the current skill comparison.
        </p>

        <div className="mt-5 space-y-3">

          {analysis.recommendations.map((recommendation, index) => (
            <div
              key={index}
              className="rounded-xl border border-slate-700 bg-slate-950 p-4"
            >
              <p className="text-sm leading-6 text-slate-300">
                {recommendation}
              </p>
            </div>
          ))}

        </div>

      </div>

      <p className="text-center text-xs leading-5 text-slate-500">
        This score measures recognised skill coverage only. It does not
        establish overall candidate suitability or verify skill proficiency.
      </p>

    </section>
  );
}

export default AnalysisResults;

