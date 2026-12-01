
import { useState } from "react";

import api from "../services/api";

import {
  UploadCloud,
  FileText,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import "./ResumeUpload.css";

export default function ResumeUpload({ onAnalysisComplete }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function handleFileChange(event) {
    const selected = event.target.files?.[0];

    setError("");
    setResult(null);

    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Please select a PDF resume.");
      event.target.value = "";
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setFile(null);
      setError("Your PDF must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    if (selected.size === 0) {
      setFile(null);
      setError("The selected file is empty.");
      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  async function uploadResume() {
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      // STEP 1: Upload resume to FastAPI.
      const response = await api.post(
        "/resumes/upload",
        formData
      );

      // STEP 2: Inspect the backend response.
      console.log("Complete resume API response:", response.data);

      const uploadData = response.data;

      // STEP 3: Validate candidate profile.
      if (!uploadData?.candidate_profile) {
        console.error("Candidate profile missing:", uploadData);

        throw new Error(
          "Candidate profile was not received from the backend."
        );
      }

      // STEP 4: Validate database Resume ID.
      const receivedResumeId = uploadData?.resume_id;

      if (
        receivedResumeId === undefined ||
        receivedResumeId === null ||
        receivedResumeId === ""
      ) {
        console.error("Resume ID missing:", uploadData);

        throw new Error(
          "Resume ID was not returned by the backend. Please check the upload API response."
        );
      }

      console.log("Resume ID received from backend:", receivedResumeId);

      // STEP 5: Save upload response in component state.
      setResult(uploadData);

      // STEP 6: Send data to parent App.jsx.
      if (typeof onAnalysisComplete === "function") {
        onAnalysisComplete(uploadData);

        console.log(
          "Resume data successfully sent to App.jsx:",
          receivedResumeId
        );
      } else {
        console.error(
          "onAnalysisComplete callback was not provided by App.jsx."
        );

        throw new Error(
          "Resume upload succeeded, but the App.jsx callback is missing."
        );
      }

    } catch (err) {
      console.error("Resume upload failed:", err);

      if (err.response) {
        const detail = err.response.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : `Backend error: HTTP ${err.response.status}`
        );
      } else {
        setError(
          err.message ||
          "Cannot connect to the backend. Make sure FastAPI is running."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="resume-page">

      <div className="resume-page-heading">
        <span className="upload-tag">
          CAREERAI · RESUME INTELLIGENCE
        </span>

        <h2>Resume Analysis</h2>

        <p>
          Upload your resume to extract your skills and professional information.
        </p>
      </div>

      <section className="upload-panel">

        <div className="upload-panel-heading">
          <div>
            <h3>Upload your resume</h3>
            <p>Select a PDF file to begin your analysis.</p>
          </div>

          <FileText size={25} />
        </div>

        <label className="drop-zone" htmlFor="resume-file">
          <UploadCloud size={38} />

          <strong>Choose your resume</strong>

          <span>
            Click here to select a PDF from your computer
          </span>

          <small>PDF only · Maximum 5 MB</small>
        </label>

        <input
          id="resume-file"
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={handleFileChange}
          disabled={loading}
        />

        {file && (
          <div className="selected-file">
            <FileText size={23} />

            <div className="selected-file-details">
              <strong>{file.name}</strong>

              <span>
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setResult(null);
                setError("");

                const input = document.getElementById("resume-file");

                if (input) {
                  input.value = "";
                }
              }}
              disabled={loading}
              aria-label="Remove resume"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="upload-message error-message">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          className="analyze-button"
          onClick={uploadResume}
          disabled={!file || loading}
        >
          {loading ? (
            <>
              <LoaderCircle className="spin-icon" size={19} />
              Uploading and analyzing...
            </>
          ) : (
            <>
              <UploadCloud size={19} />
              Upload & Analyze Resume
            </>
          )}
        </button>

        {result && (
          <div className="result-panel">

            <div className="upload-message success-message">
              <CheckCircle2 size={19} />
              <strong>{result.message}</strong>
            </div>

            <h3>Extracted Candidate Profile</h3>

            <div className="result-grid">

              <div>
                <span>Candidate name</span>

                <strong>
                  {result.candidate_profile.candidate_name || "Not detected"}
                </strong>
              </div>

              <div>
                <span>Email</span>

                <strong>
                  {result.candidate_profile.email || "Not detected"}
                </strong>
              </div>

              <div>
                <span>Phone</span>

                <strong>
                  {result.candidate_profile.phone || "Not detected"}
                </strong>
              </div>

              <div>
                <span>Pages</span>

                <strong>{result.total_pages}</strong>
              </div>

            </div>

            <h4>Detected Skills</h4>

            <div className="result-skills">
              {result.candidate_profile.skills?.length ? (
                result.candidate_profile.skills.map((skill, index) => (
                  <span key={`${skill}-${index}`}>
                    {skill}
                  </span>
                ))
              ) : (
                <p>No technical skills detected.</p>
              )}
            </div>

            <p className="extraction-note">
              Resume ID: {result.resume_id}
            </p>

            <p className="extraction-note">
              Current extraction method:{" "}
              {result.candidate_profile.extraction_method || "Rule-based"}
            </p>

          </div>
        )}

      </section>
    </main>
  );
}
