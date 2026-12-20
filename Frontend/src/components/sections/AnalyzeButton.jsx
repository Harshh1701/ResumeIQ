
import { useState } from "react";
import AnalysisResults from "./AnalysisResults";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/api";

function AnalyzeButton({
  resumeFile,
  jobDescription,
  onReset
}) {
  const { token } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleAnalyze() {
    setError("");
    setResult(null);

    if (!resumeFile) {
      setError("Please upload your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a job description first.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("resume", resumeFile);
      formData.append("job_description", jobDescription);

      const data = await apiRequest("/api/analyze", {
        method: "POST",
        body: formData,
        token
      });

      setResult(data);

    } catch (err) {
      setError(err.message || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError("");
    onReset();
  }

  return (
    <section
      id="analyzer"
      className="bg-slate-950 px-6 pb-24 pt-8"
    >
      <div className="mx-auto max-w-5xl text-center">

        {!result && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">

            <h2 className="text-2xl font-bold text-white">
              Ready to analyse your resume?
            </h2>

            <p className="mt-3 text-slate-400">
              Check your resume against your target job description.
            </p>

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="mt-8 w-full rounded-lg bg-blue-600 px-8 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading
                ? "Analysing your resume..."
                : "Analyze My Resume →"}
            </button>

            {error && (
              <p role="alert" className="mt-5 text-sm text-red-400">
                {error}
              </p>
            )}

          </div>
        )}

        {result && (
          <AnalysisResults
            result={result}
            onReset={handleReset}
          />
        )}

      </div>
    </section>
  );
}

export default AnalyzeButton;
