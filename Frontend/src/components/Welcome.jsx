import { useState } from "react";

function Welcome(props) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <section>
      <h1>Welcome to {props.name}</h1>

      <p>{props.description}</p>

      <button onClick={() => setShowInfo(!showInfo)}>
        {showInfo ? "Hide Information" : "Show Information"}
      </button>

      {showInfo && (
        <p>
          ResumeIQ helps you compare your resume
          with job descriptions.
        </p>
      )}
    </section>
  );
}

export default Welcome;