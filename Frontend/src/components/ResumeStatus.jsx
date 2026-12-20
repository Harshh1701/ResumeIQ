import { useState } from "react";

function ResumeStatus() {
  const [isUploaded, setIsUploaded] = useState(false);

  return (
    <section>
      <h2>Resume Upload Status</h2>

      {isUploaded ? (
        <p>Resume uploaded successfully!</p>
      ) : (
        <p>No resume uploaded yet.</p>
      )}

      <button onClick={() => setIsUploaded(!isUploaded)}>
        {isUploaded ? "Remove Resume" : "Upload Resume"}
      </button>
    </section>
  );
}

export default ResumeStatus;