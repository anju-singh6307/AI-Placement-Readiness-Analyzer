
import { useEffect, useState } from "react";
import api from "../services/api";
import "./ResumeManagement.css";

function ResumeManagement({ onSelectResume, selectedResumeId }) {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/resumes");
      setResumes(response.data.resumes || []);
    } catch (err) {
      console.error("Error fetching resumes:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load saved resumes. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleSelectResume = (resume) => {
   

    onSelectResume({
      resume_id: resume.resume_id,
      candidate_name: resume.candidate_name,
      email: resume.email,
      phone: resume.phone,
      skills: resume.skills || [],
      filename: resume.filename,
    });
  };

  if (loading) {
    return (
      <div className="resume-management-page">
        <div className="resume-management-message">
          Loading your saved resumes...
        </div>
      </div>
    );
  }

  return (
    <div className="resume-management-page">
      <div className="resume-management-header">
        <div>
          <h1>Resume Management</h1>
          <p>View and manage your previously uploaded resumes.</p>
        </div>

        <button
          className="resume-refresh-button"
          onClick={fetchResumes}
          disabled={loading}
        >
          Refresh Resumes
        </button>
      </div>

      <div className="resume-management-summary">
        <div className="resume-summary-card">
          <span>Total Saved Resumes</span>
          <strong>{resumes.length}</strong>
        </div>
      </div>

      {error && (
        <div className="resume-management-error">
          {error}
          <button onClick={fetchResumes}>Try Again</button>
        </div>
      )}

      {!error && resumes.length === 0 && (
        <div className="resume-management-empty">
          <h3>No saved resumes found</h3>
          <p>Upload a resume from the Resume Analysis page to see it here.</p>
        </div>
      )}

      <div className="saved-resumes-list">
        {resumes.map((resume) => {
          const isSelected = selectedResumeId === resume.resume_id;

          return (
            <div
              className={`saved-resume-card ${
                isSelected ? "selected-resume-card" : ""
              }`}
              key={resume.resume_id}
            >
              <div className="saved-resume-top">
                <div>
                  <h3>{resume.candidate_name || "Candidate Name Not Found"}</h3>
                  <p className="saved-resume-filename">
                    {resume.filename}
                  </p>
                </div>

                <span className="resume-id-badge">
                  Resume #{resume.resume_id}
                </span>
              </div>

              <div className="saved-resume-contact">
                <p>
                  <strong>Email:</strong> {resume.email || "Not available"}
                </p>
                <p>
                  <strong>Phone:</strong> {resume.phone || "Not available"}
                </p>
                <p>
                  <strong>Total Skills:</strong> {resume.total_skills ?? (resume.skills || []).length}
                </p>
              </div>

              <div className="saved-resume-skills">
                <h4>Extracted Skills</h4>

                <div className="resume-skill-tags">
                  {(resume.skills || []).length > 0 ? (
                    resume.skills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>{skill}</span>
                    ))
                  ) : (
                    <p>No skills extracted.</p>
                  )}
                </div>
              </div>

              <button
                className="select-saved-resume-button"
                onClick={() => handleSelectResume(resume)}
                disabled={isSelected}
                
              >
                {isSelected ? "Selected for Analysis" : "Use This Resume"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ResumeManagement;
