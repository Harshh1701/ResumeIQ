import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/sections/Footer";

function StatCard({ label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>

      <p className="mt-3 text-3xl font-bold text-white">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

function SkillList({ title, skills, color }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <h3 className="mb-4 font-semibold text-white">
        {title}
      </h3>

      {skills.length === 0 ? (
        <p className="text-sm text-slate-500">
          No skills to display.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className={`rounded-lg border px-3 py-2 text-sm ${color}`}
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalysisDetails() {
  const { id } = useParams();
  const { token } = useAuth();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAnalysis() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(
          `/api/history/${id}`,
          { token }
        );

        if (active) {
          setRecord(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAnalysis();

    return () => {
      active = false;
    };
  }, [id, token]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading analysis...
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-20 text-center text-white">
        <h2 className="text-2xl font-bold">
          Unable to load analysis
        </h2>

        <p className="mt-3 text-red-400">
          {error || "Analysis not found."}
        </p>

        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const analysis = record.analysis || {};

  const score = Number(
    analysis.weighted_match_score ??
    analysis.match_score ??
    0
  );

  const rawScore = Number(analysis.raw_match_score ?? 0);

  const matchedSkills = Array.isArray(analysis.matched_skills)
    ? analysis.matched_skills
    : [];

  const missingSkills = Array.isArray(analysis.missing_skills)
    ? analysis.missing_skills
    : [];

  const extraSkills = Array.isArray(analysis.extra_skills)
    ? analysis.extra_skills
    : [];

  const skillDetails = Array.isArray(analysis.skill_weight_details)
    ? analysis.skill_weight_details
    : [];

  const gaps = Array.isArray(analysis.skill_gap_analysis)
    ? analysis.skill_gap_analysis
    : [];

  // Correct backend format: an array of category objects.
  const categories = Array.isArray(analysis.category_performance)
    ? analysis.category_performance
    : [];

  const recommendations = Array.isArray(analysis.recommendations)
    ? analysis.recommendations
    : [];

  const learningPaths = Array.isArray(analysis.learning_paths)
    ? analysis.learning_paths
    : [];

  const improvementPlan = analysis.improvement_plan || {};

  const priorityColor = {
    High: "text-red-400 border-red-900 bg-red-950/30",
    Medium: "text-yellow-400 border-yellow-900 bg-yellow-950/30",
    Low: "text-green-400 border-green-900 bg-green-950/30"
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-12">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <Link
              to="/dashboard"
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-bold">
              Analysis Report
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              {record.filename}
            </p>
          </div>

          <div className="text-sm text-slate-500">
            {record.created_at
              ? new Date(record.created_at).toLocaleString()
              : ""}
          </div>

        </div>

        {/* OVERALL SCORE */}

        <section className="mb-8 rounded-3xl border border-slate-800 bg-slate-900 p-8">

          <div className="flex flex-wrap items-center justify-between gap-8">

            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
                Weighted Match Score
              </p>

              <h2 className="mt-3 text-6xl font-bold">
                {score.toFixed(1)}%
              </h2>

              <p className="mt-3 text-lg font-semibold text-blue-400">
                {analysis.score_category || "Analysis"}
              </p>

              <p className="mt-2 max-w-xl text-sm text-slate-400">
                {analysis.score_description ||
                  "Weighted coverage of the skills identified in the job description."}
              </p>
            </div>

            <div className="min-w-48">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-400">Skill coverage</span>
                <span>{score.toFixed(1)}%</span>
              </div>

              <div className="h-4 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, score))}%`
                  }}
                />
              </div>
            </div>

          </div>

        </section>

        {/* STATISTICS */}

        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            label="Raw Match Score"
            value={`${rawScore.toFixed(1)}%`}
            description="Unweighted skill coverage"
          />

          <StatCard
            label="Matched Skills"
            value={matchedSkills.length}
          />

          <StatCard
            label="Missing Skills"
            value={missingSkills.length}
          />

          <StatCard
            label="Resume Words"
            value={record.resume_words || 0}
          />

        </section>

        {/* WEIGHTED SKILL BREAKDOWN */}

        <section className="mb-10">

          <h2 className="mb-5 text-2xl font-bold">
            Weighted Skill Breakdown
          </h2>

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

            {skillDetails.length === 0 ? (
              <p className="p-6 text-slate-400">
                No individual skill details available.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">

                  <thead className="bg-slate-800 text-slate-300">
                    <tr>
                      <th className="px-5 py-4">Skill</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Weight</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {skillDetails.map((item, index) => (
                      <tr
                        key={`${item.skill}-${index}`}
                        className="border-t border-slate-800"
                      >
                        <td className="px-5 py-4 font-medium">
                          {item.skill}
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {item.category}
                        </td>

                        <td className="px-5 py-4">
                          {item.weight}
                        </td>

                        <td className="px-5 py-4">
                          {item.matched ? (
                            <span className="text-green-400">
                              Matched
                            </span>
                          ) : (
                            <span className="text-red-400">
                              Missing
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

          </div>

          <p className="mt-3 text-xs text-slate-500">
            Core technical skills have greater assigned weights than
            supporting tools and soft skills. These are project-defined
            scoring weights, not universal hiring standards.
          </p>

        </section>

        {/* CATEGORY PERFORMANCE */}

        <section className="mb-10">

          <h2 className="mb-5 text-2xl font-bold">
            Category Performance
          </h2>

          {categories.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-400">
              Category performance is not available.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">

              {categories.map((category) => (
                <div
                  key={category.category}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >

                  <div className="mb-4 flex justify-between gap-4">
                    <h3 className="font-semibold">
                      {category.category}
                    </h3>

                    <span className="font-bold text-blue-400">
                      {Number(category.match_percentage || 0).toFixed(1)}%
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            Number(category.match_percentage || 0)
                          )
                        )}%`
                      }}
                    />
                  </div>

                  <div className="mt-4 flex justify-between text-xs text-slate-400">
                    <span>
                      {category.matched_skills || 0} matched
                    </span>

                    <span>
                      {category.total_skills || 0} required
                    </span>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* SKILL LISTS */}

        <section className="mb-10 grid gap-5 lg:grid-cols-3">

          <SkillList
            title="Matched Skills"
            skills={matchedSkills}
            color="border-green-900 bg-green-950/30 text-green-300"
          />

          <SkillList
            title="Missing Skills"
            skills={missingSkills}
            color="border-red-900 bg-red-950/30 text-red-300"
          />

          <SkillList
            title="Additional Skills"
            skills={extraSkills}
            color="border-blue-900 bg-blue-950/30 text-blue-300"
          />

        </section>

        {/* SKILL GAP PRIORITIES */}

        <section className="mb-10">

          <h2 className="mb-5 text-2xl font-bold">
            Skill Gap Analysis
          </h2>

          {gaps.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-green-400">
              No missing skills were identified.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">

              {gaps.map((gap) => (
                <div
                  key={gap.skill}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >

                  <div className="flex items-center justify-between gap-3">

                    <h3 className="font-semibold">
                      {gap.skill}
                    </h3>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs ${
                        priorityColor[gap.priority] ||
                        priorityColor.Low
                      }`}
                    >
                      {gap.priority || "Low"} Priority
                    </span>

                  </div>

                  <p className="mt-3 text-sm text-slate-400">
                    Category: {gap.category || "Technical Skills"}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    Assigned weight: {gap.weight || 0}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    Potential score impact:{" "}
                    {Number(gap.score_impact || 0).toFixed(2)} percentage points
                  </p>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* RECOMMENDATIONS */}

        <section className="mb-10">

          <h2 className="mb-5 text-2xl font-bold">
            Recommendations
          </h2>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            {recommendations.length === 0 ? (
              <p className="text-slate-400">
                No recommendations available.
              </p>
            ) : (
              <ul className="space-y-4">
                {recommendations.map((recommendation, index) => (
                  <li
                    key={index}
                    className="flex gap-3 text-sm leading-6 text-slate-300"
                  >
                    <span className="text-blue-400">✦</span>
                    <span>{recommendation}</span>
                  </li>
                ))}
              </ul>
            )}

          </div>

        </section>

        {/* IMPROVEMENT PLAN */}

        <section className="mb-10">

          <h2 className="mb-5 text-2xl font-bold">
            Improvement Plan
          </h2>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <p className="mb-5 text-slate-300">
              {improvementPlan.summary ||
                "Focus on the missing skills and strengthen your existing skills."}
            </p>

            <div className="grid gap-4 md:grid-cols-2">

              {(improvementPlan.actions || []).map((action, index) => (
                <div
                  key={`${action.title}-${index}`}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-5"
                >

                  <h3 className="font-semibold text-blue-400">
                    {action.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {action.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(action.skills || []).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                </div>
              ))}

            </div>

          </div>

        </section>

        {/* LEARNING PATHS */}

        <section className="mb-10">

          <h2 className="mb-5 text-2xl font-bold">
            Suggested Learning Paths
          </h2>

          {learningPaths.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-400">
              No learning paths are needed for this analysis.
            </p>
          ) : (
            <div className="space-y-5">

              {learningPaths.map((path) => (
                <div
                  key={path.skill}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
                >

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <h3 className="text-lg font-semibold">
                      {path.skill}
                    </h3>

                    <span className="text-xs text-blue-400">
                      {path.level}
                    </span>

                  </div>

                  <ol className="mt-5 space-y-3">

                    {(path.steps || []).map((step, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-sm text-slate-300"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600/20 text-xs text-blue-400">
                          {index + 1}
                        </span>

                        <span>{step}</span>
                      </li>
                    ))}

                  </ol>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>

      <Footer />

    </div>
  );
}

export default AnalysisDetails;