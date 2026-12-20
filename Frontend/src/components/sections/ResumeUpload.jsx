
import { useState } from "react";

function ResumeUpload({ file, setFile }) {
  const [error, setError] = useState("");

  function validateFile(selectedFile) {
    if (!selectedFile) return;

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Only PDF and DOCX files are supported.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be 5 MB or less.");
      return;
    }

    setError("");
    setFile(selectedFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    validateFile(event.dataTransfer.files[0]);
  }

  return (
    <section id="features" className="bg-slate-950 px-6 py-20">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            Step 01
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white">
            Upload Your Resume
          </h2>

          <p className="mt-3 text-slate-400">
            Start by uploading your existing resume.
          </p>
        </div>

        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          className="rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900 p-10 text-center transition hover:border-blue-500"
        >
          <div className="mb-4 text-5xl">📄</div>

          <h3 className="text-lg font-semibold text-white">
            Drag and drop your resume here
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            PDF or DOCX · Maximum size 5 MB
          </p>

          <label className="mt-6 inline-block cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">
            Browse Files

            <input
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={(event) => validateFile(event.target.files[0])}
            />
          </label>

          {error && (
            <p className="mt-5 text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          {file && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-950 p-4 text-left">
              <div>
                <p className="text-sm font-semibold text-green-400">
                  ✓ Resume selected
                </p>
                <p className="mt-1 break-all text-sm text-slate-300">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              <button
                onClick={() => {
                  setFile(null);
                  setError("");
                }}
                className="text-sm text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ResumeUpload;
