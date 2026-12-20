
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/sections/Footer";

function StatCard({ title, value, description, color = "text-white" }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <p className="text-sm text-slate-400">{title}</p>
      <h2 className={`mt-3 text-3xl font-bold ${color}`}>
        {value}
      </h2>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function Dashboard() {
  const { user, token } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysing, setAnalysing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [uploadError, setUploadError] = useState("");

  async function fetchHistory() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/history", { token });
      setHistory(data.history || []);
    } catch (err) {
      setError(err.message || "Failed to load analysis history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      fetchHistory();
    } else {
      setLoading(false);
    }
  }, [token]);

  function handleResumeChange(event) {
    const selectedFile = event.target.files?.[0];

    setUploadError("");
    setAnalysisResult(null);

    if (!selectedFile) {
      setResume(null);
      return;
    }

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setUploadError("Only PDF and DOCX files are supported.");
      setResume(null);
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setUploadError("Resume file must be 5 MB or smaller.");
      setResume(null);
      event.target.value = "";
      return;
    }

    setResume(selectedFile);
  }

  async function handleAnalyse() {
    setUploadError("");
    setAnalysisResult(null);

    if (!resume) {
      setUploadError("Please upload your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setUploadError("Please enter a job description.");
      return;
    }

    try {
      setAnalysing(true);

      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("job_description", jobDescription);

      const data = await apiRequest("/api/analyze", {
        method: "POST",
        body: formData,
        token
      });

      setAnalysisResult(data.analysis);

      await fetchHistory();

      setResume(null);
      setJobDescription("");

      const fileInput = document.getElementById("resume-upload");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      setUploadError(err.message || "Resume analysis failed.");
    } finally {
      setAnalysing(false);
    }
  }

  async function handleDelete(analysisId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setDeletingId(analysisId);

      await apiRequest(`/api/history/${analysisId}`, {
        method: "DELETE",
        token
      });

      setHistory((previousHistory) =>
        previousHistory.filter((item) => item.id !== analysisId)
      );
    } catch (err) {
      setError(err.message || "Failed to delete analysis.");
    } finally {
      setDeletingId(null);
    }
  }

  // Analytics calculations
  const analytics = useMemo(() => {
    const sortedHistory = [...history].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );

    const total = sortedHistory.length;

    if (total === 0) {
      return {
        total: 0,
        average: 0,
        best: 0,
        latest: 0,
        improvement: 0,
        trend: [],
        matchedSkills: [],
        missingSkills: [],
        topMatched: null,
        topMissing: null
      };
    }

    const scores = sortedHistory.map((item) =>
      Number(item.match_score || 0)
    );

    const average =
      scores.reduce((sum, score) => sum + score, 0) / total;

    const best = Math.max(...scores);
    const latest = scores[scores.length - 1];

    const improvement =
      total >= 2
        ? scores[scores.length - 1] - scores[0]
        : 0;

    // Count how frequently each skill appears in matched/missing lists.
    const matchedCounts = {};
    const missingCounts = {};

    sortedHistory.forEach((item) => {
      (item.matched_skills || []).forEach((skill) => {
        const normalized = skill.toLowerCase();
        matchedCounts[normalized] = matchedCounts[normalized] || {
          name: skill,
          count: 0
        };
        matchedCounts[normalized].count += 1;
      });

      (item.missing_skills || []).forEach((skill) => {
        const normalized = skill.toLowerCase();
        missingCounts[normalized] = missingCounts[normalized] || {
          name: skill,
          count: 0
        };
        missingCounts[normalized].count += 1;
      });
    });

    const matchedSkills = Object.values(matchedCounts)
      .sort((a, b) => b.count - a.count);

    const missingSkills = Object.values(missingCounts)
      .sort((a, b) => b.count - a.count);

    return {
      total,
      average,
      best,
      latest,
      improvement,
      trend: sortedHistory.slice(-7),
      matchedSkills,
      missingSkills,
      topMatched: matchedSkills[0] || null,
      topMissing: missingSkills[0] || null
    };
  }, [history]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12">

        {/* Dashboard Heading */}
        <div className="mb-10">
          <p className="text-blue-400">Your workspace</p>

          <h1 className="mt-2 text-3xl font-bold">
            Welcome back, {user?.name || "User"}!
          </h1>

          <p className="mt-2 text-slate-400">
            Track your resume performance and improve your job readiness.
          </p>
        </div>

        {/* Resume Analysis Form */}
        <section className="mb-12 rounded-2xl border border-blue-900 bg-slate-900 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              Analyse a New Resume
            </h2>

            <p className="mt-2 text-slate-400">
              Upload your resume and compare it against a job description.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label
                htmlFor="resume-upload"
                className="mb-2 block font-semibold"
              >
                Upload Resume (PDF or DOCX)
              </label>

              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.docx"
                onChange={handleResumeChange}
                disabled={analysing}
                className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-500"
              />

              {resume && (
                <p className="mt-2 text-sm text-green-400">
                  Selected: {resume.name}
                </p>
              )}

              <p className="mt-2 text-xs text-slate-500">
                Maximum file size: 5 MB.
              </p>
            </div>

            <div>
              <label
                htmlFor="job-description"
                className="mb-2 block font-semibold"
              >
                Job Description
              </label>

              <textarea
                id="job-description"
                rows="9"
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                disabled={analysing}
                placeholder="Paste the complete job description here..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-4 text-white placeholder-slate-500 outline-none transition focus:border-blue-500"
              />
            </div>

            {uploadError && (
              <div className="rounded-lg border border-red-900 bg-red-950 p-4 text-sm text-red-300">
                {uploadError}
              </div>
            )}

            <button
              type="button"
              onClick={handleAnalyse}
              disabled={analysing}
              className="rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analysing ? "Analysing Resume..." : "Analyse Resume"}
            </button>
          </div>

          {/* New Analysis Result */}
          {analysisResult && (
            <div className="mt-8 rounded-xl border border-green-800 bg-green-950/30 p-6">
              <h3 className="text-xl font-bold text-green-400">
                Analysis Completed Successfully!
              </h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-900 p-4">
                  <p className="text-sm text-slate-400">
                    Weighted Match Score
                  </p>

                  <p className="mt-2 text-3xl font-bold text-green-400">
                    {Number(
                      analysisResult.weighted_match_score ??
                      analysisResult.match_score ?? 0
                    ).toFixed(2)}%
                  </p>
                </div>

                <div className="rounded-lg bg-slate-900 p-4">
                  <p className="text-sm text-slate-400">
                    Raw Match Score
                  </p>

                  <p className="mt-2 text-3xl font-bold text-blue-400">
                    {Number(analysisResult.raw_match_score || 0).toFixed(2)}%
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2 font-semibold">
                  Matched Skills ({analysisResult.matched_skills?.length || 0})
                </p>

                <div className="flex flex-wrap gap-2">
                  {(analysisResult.matched_skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-green-950 px-3 py-1 text-sm text-green-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2 font-semibold">
                  Missing Skills ({analysisResult.missing_skills?.length || 0})
                </p>

                <div className="flex flex-wrap gap-2">
                  {(analysisResult.missing_skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-red-950 px-3 py-1 text-sm text-red-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-400">
                Your analysis has also been saved to Analysis History.
              </p>
            </div>
          )}
        </section>

        {/* Analytics Overview */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Performance Overview</h2>
            <p className="mt-2 text-sm text-slate-400">
              Your resume matching performance across all saved analyses.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Analyses"
              value={analytics.total}
              description="Completed resume comparisons"
            />

            <StatCard
              title="Average Match Score"
              value={`${analytics.average.toFixed(2)}%`}
              description="Average weighted score"
              color="text-blue-400"
            />

            <StatCard
              title="Best Match Score"
              value={`${analytics.best.toFixed(2)}%`}
              description="Your highest recorded score"
              color="text-green-400"
            />

            <StatCard
              title="Latest Match Score"
              value={`${analytics.latest.toFixed(2)}%`}
              description="Your most recent analysis"
              color="text-purple-400"
            />
          </div>
        </section>

        {/* Score Trend */}
        <section className="mb-12 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">Match Score Trend</h2>
              <p className="mt-2 text-sm text-slate-400">
                Your last seven analyses, arranged from oldest to newest.
              </p>
            </div>

            {analytics.total >= 2 && (
              <div className="rounded-lg bg-slate-800 px-4 py-3">
                <p className="text-xs text-slate-400">
                  Change from first to latest
                </p>

                <p className={`mt-1 text-xl font-bold ${
                  analytics.improvement > 0
                    ? "text-green-400"
                    : analytics.improvement < 0
                      ? "text-red-400"
                      : "text-slate-300"
                }`}>
                  {analytics.improvement > 0 ? "+" : ""}
                  {analytics.improvement.toFixed(2)} percentage points
                </p>
              </div>
            )}
          </div>

          {analytics.trend.length === 0 ? (
            <p className="mt-8 text-slate-400">
              Complete your first analysis to see your score trend.
            </p>
          ) : (
            <div className="mt-8">
              <div className="flex h-64 items-end gap-3 border-b border-slate-700 pb-2">
                {analytics.trend.map((item, index) => {
                  const score = Math.min(
                    100,
                    Math.max(0, Number(item.match_score || 0))
                  );

                  return (
                    <div
                      key={item.id}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-xs font-semibold text-blue-300">
                        {score.toFixed(0)}%
                      </span>

                      <div className="flex w-full flex-1 items-end justify-center">
                        <div
                          title={`${item.filename}: ${score.toFixed(2)}%`}
                          className="w-full max-w-12 rounded-t-md bg-blue-500 transition-all duration-500 hover:bg-blue-400"
                          style={{ height: `${Math.max(score, 2)}%` }}
                        />
                      </div>

                      <span className="text-xs text-slate-500">
                        #{index + 1}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-center text-xs text-slate-500">
                Analysis sequence
              </p>
            </div>
          )}
        </section>

        {/* Skill Insights */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Skill Insights</h2>
            <p className="mt-2 text-sm text-slate-400">
              Skills that appear most often across your analysis history.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold text-green-400">
                Frequently Matched Skills
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Skills you successfully matched across job descriptions.
              </p>

              {analytics.matchedSkills.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">
                  No matched skill data available yet.
                </p>
              ) : (
                <div className="mt-6 space-y-5">
                  {analytics.matchedSkills.slice(0, 6).map((skill) => (
                    <div key={skill.name}>
                      <div className="mb-2 flex justify-between gap-3 text-sm">
                        <span className="font-medium">{skill.name}</span>
                        <span className="text-green-400">
                          {skill.count} {skill.count === 1 ? "time" : "times"}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-green-500"
                          style={{
                            width: `${
                              (skill.count / analytics.total) * 100
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold text-red-400">
                Frequently Missing Skills
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Skills that you may need to develop or highlight better.
              </p>

              {analytics.missingSkills.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">
                  No missing skill data available yet.
                </p>
              ) : (
                <div className="mt-6 space-y-5">
                  {analytics.missingSkills.slice(0, 6).map((skill) => (
                    <div key={skill.name}>
                      <div className="mb-2 flex justify-between gap-3 text-sm">
                        <span className="font-medium">{skill.name}</span>
                        <span className="text-red-400">
                          {skill.count} {skill.count === 1 ? "time" : "times"}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-red-500"
                          style={{
                            width: `${
                              (skill.count / analytics.total) * 100
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Top Skill Insights */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-green-900 bg-green-950/20 p-5">
              <p className="text-sm text-green-400">Strongest recurring skill</p>

              <h3 className="mt-2 text-xl font-bold">
                {analytics.topMatched?.name || "Not available yet"}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {analytics.topMatched
                  ? `Matched in ${analytics.topMatched.count} analysis results.`
                  : "Complete more analyses to generate this insight."}
              </p>
            </div>

            <div className="rounded-xl border border-red-900 bg-red-950/20 p-5">
              <p className="text-sm text-red-400">Most frequently missing skill</p>

              <h3 className="mt-2 text-xl font-bold">
                {analytics.topMissing?.name || "Not available yet"}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {analytics.topMissing
                  ? `Missing in ${analytics.topMissing.count} analysis results.`
                  : "No recurring missing skills found."}
              </p>
            </div>
          </div>
        </section>

        {/* Analysis History */}
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">
            Analysis History
          </h2>

          {loading && (
            <p className="text-slate-400">
              Loading your analysis history...
            </p>
          )}

          {error && (
            <p className="mb-6 rounded-lg border border-red-900 bg-red-950 p-4 text-red-400">
              {error}
            </p>
          )}

          {!loading && history.length === 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
              <h3 className="text-xl font-semibold">
                No analyses yet
              </h3>

              <p className="mt-2 text-slate-400">
                Your completed resume analyses will appear here.
              </p>
            </div>
          )}

          {!loading && history.length > 0 && (
            <div className="space-y-6">
              {history.map((item) => {
                const matchedSkills = item.matched_skills || [];
                const missingSkills = item.missing_skills || [];
                const score = Number(item.match_score || 0);

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {item.filename}
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          {new Date(item.created_at).toLocaleString()}
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          {item.resume_words} words
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-slate-400">
                          Weighted Match Score
                        </p>

                        <p className="text-3xl font-bold text-blue-400">
                          {score.toFixed(2)}%
                        </p>

                        <div className="mt-3 h-2 w-48 overflow-hidden rounded-full bg-slate-700">
                          <div
                            className="h-full rounded-full bg-blue-500 transition-all duration-700"
                            style={{
                              width: `${Math.min(100, Math.max(0, score))}%`
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                      <div>
                        <h4 className="mb-3 font-semibold text-green-400">
                          Matched Skills ({matchedSkills.length})
                        </h4>

                        <div className="flex flex-wrap gap-2">
                          {matchedSkills.length > 0 ? (
                            matchedSkills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full bg-green-950 px-3 py-1 text-sm text-green-300"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <p className="text-sm text-slate-400">
                              No matched skills.
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="mb-3 font-semibold text-red-400">
                          Missing Skills ({missingSkills.length})
                        </h4>

                        <div className="flex flex-wrap gap-2">
                          {missingSkills.length > 0 ? (
                            missingSkills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full bg-red-950 px-3 py-1 text-sm text-red-300"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <p className="text-sm text-slate-400">
                              No missing skills.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
                      <Link
                        to={`/analysis/${item.id}`}
                        className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500"
                      >
                        View Full Analysis →
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId !== null}
                        className="rounded-lg border border-red-800 bg-red-950 px-5 py-3 font-semibold text-red-300 transition hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === item.id
                          ? "Deleting..."
                          : "Delete Analysis"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}

export default Dashboard;
