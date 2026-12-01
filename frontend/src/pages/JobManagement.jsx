
import { useEffect, useState } from "react";
import api from "../services/api";
import "./JobManagement.css";

function JobManagement({ onSelectJob, selectedJobId }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs");
      setJobs(response.data.jobs || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load saved jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSelectJob = (job) => {
    onSelectJob(job);
  };

  if (loading) {
    return (
      <div className="job-management-page">
        <p>Loading saved jobs...</p>
      </div>
    );
  }

  return (
    <div className="job-management-page">
      <div className="job-management-header">
        <div>
          <h1>Job Management</h1>
          <p>View and manage your previously saved job descriptions.</p>
        </div>

        <button
          className="job-refresh-button"
          onClick={fetchJobs}
          disabled={loading}
        >
          Refresh Jobs
        </button>
      </div>

      <div className="job-management-summary">
        <div className="job-summary-card">
          <span>Total Saved Jobs</span>
          <strong>{jobs.length}</strong>
        </div>
      </div>

      {error && (
        <div className="job-management-error">
          {error}
          <button onClick={fetchJobs}>Try Again</button>
        </div>
      )}

      {!error && jobs.length === 0 && (
        <div className="job-management-empty">
          <h3>No saved jobs found</h3>
          <p>Create a job description in Job Analysis to see it here.</p>
        </div>
      )}

      <div className="saved-jobs-list">
        {jobs.map((job) => {
          const isSelected = selectedJobId === job.job_id;

          return (
            <div
              className={`saved-job-card ${
                isSelected ? "selected-job-card" : ""
              }`}
              key={job.job_id}
            >
              <div className="saved-job-top">
                <div>
                  <h3>{job.job_title}</h3>
                  <p>{job.company || "Company not specified"}</p>
                </div>

                <span className="job-id-badge">
                  Job #{job.job_id}
                </span>
              </div>

              <div className="saved-job-description">
                <h4>Job Description</h4>
                <p>{job.description}</p>
              </div>

              <div className="saved-job-skills">
                <h4>Required Skills ({job.total_skills ?? (job.required_skills || []).length})</h4>

                <div className="job-skill-tags">
                  {(job.required_skills || []).length > 0 ? (
                    job.required_skills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>{skill}</span>
                    ))
                  ) : (
                    <p>No required skills listed.</p>
                  )}
                </div>
              </div>

              <button
                className="select-saved-job-button"
                onClick={() => handleSelectJob(job)}
                disabled={isSelected}
              >
                {isSelected ? "Selected for Analysis" : "Use This Job"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default JobManagement;
