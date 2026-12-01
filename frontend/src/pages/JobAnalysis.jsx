
import { useEffect, useState } from "react";

import {
  BriefcaseBusiness,
  Building2,
  FileText,
  Sparkles,
  Plus,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import api from "../services/api";
import "./JobAnalysis.css";

export default function JobAnalysis({
  resumeId,
  resumeSkills = [],
  selectedJob = null,
  onMatchComplete
}) {
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Fill the form when a saved job is selected.
  useEffect(() => {
    if (selectedJob) {
      setJobTitle(selectedJob.job_title || "");
      setCompany(selectedJob.company || "");
      setDescription(selectedJob.description || "");
      setSkills(selectedJob.required_skills || []);
      setSkillInput("");
      setError("");
      setResult(null);
    }
  }, [selectedJob]);

  // Debug information.
  useEffect(() => {
    console.log("Resume ID:", resumeId);
    console.log("Resume skills:", resumeSkills);
    console.log("Selected saved job:", selectedJob);
  }, [resumeId, resumeSkills, selectedJob]);

  // Add a required skill.
  function addSkill() {
    const skill = skillInput.trim();

    if (!skill) return;

    const alreadyExists = skills.some(
      item => item.toLowerCase() === skill.toLowerCase()
    );

    if (alreadyExists) {
      setError("This skill has already been added.");
      return;
    }

    setSkills(previous => [...previous, skill]);
    setSkillInput("");
    setError("");
  }

  // Remove a required skill.
  function removeSkill(skillToRemove) {
    setSkills(previous =>
      previous.filter(skill => skill !== skillToRemove)
    );
  }

  // Submit a new job or use a saved job.
  async function submitJob(event) {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!resumeId) {
      setError("Please select or upload a resume first.");
      return;
    }

    if (!resumeSkills.length) {
      setError("No resume skills found. Please analyze your resume first.");
      return;
    }

    if (jobTitle.trim().length < 2) {
      setError("Please enter a valid job title.");
      return;
    }

    if (description.trim().length < 50) {
      setError("Job description must contain at least 50 characters.");
      return;
    }

    if (!skills.length) {
      setError("Please add at least one required skill.");
      return;
    }

    setLoading(true);

    try {
      let jobId;

      // OPTION 1: Use an already saved job.
      if (selectedJob?.job_id) {
        jobId = selectedJob.job_id;

        console.log("Using existing saved Job ID:", jobId);
      }

      // OPTION 2: Create a new job.
      else {
        const jobResponse = await api.post("/jobs", {
          job_title: jobTitle.trim(),
          company: company.trim() || null,
          description: description.trim(),
          required_skills: skills
        });

        jobId = jobResponse.data?.job_id;

        console.log("New job saved:", jobResponse.data);

        if (!jobId) {
          throw new Error("Job ID was not returned by the backend.");
        }
      }

      // Match the selected resume and job.
      const matchResponse = await api.post("/analysis/match", {
        resume_id: Number(resumeId),
        job_id: Number(jobId)
      });

      console.log("Match API response:", matchResponse.data);

      const matchData = {
        ...matchResponse.data,
        job_title: jobTitle.trim(),
        company: company.trim() || null
      };

      setResult(matchData);

      if (onMatchComplete) {
        onMatchComplete(matchData);
      }

    } catch (err) {
      console.error("Job matching failed:", err);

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
          "Cannot connect to the backend. Check that FastAPI is running."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="job-page">

      <div className="job-heading">
        <span className="job-tag">
          <Sparkles size={14} />
          CAREERAI · JOB INTELLIGENCE
        </span>

        <h2>Job Description Analysis</h2>

        <p>
          Compare your extracted resume skills with the skills required by a job.
        </p>
      </div>

      {/* Selected job information */}
      {selectedJob?.job_id && (
        <div className="job-result">
          <div className="job-success">
            <CheckCircle2 size={19} />
            Previously saved job selected. No duplicate job will be created.
          </div>

          <p>
            <strong>Saved Job ID:</strong> {selectedJob.job_id}
          </p>
        </div>
      )}

      {/* Resume status */}
      {!resumeId && (
        <div className="job-error">
          <AlertCircle size={18} />
          Resume ID not found. Please select or upload your resume first.
        </div>
      )}

      {resumeId && !resumeSkills.length && (
        <div className="job-error">
          <AlertCircle size={18} />
          Resume ID is available, but no resume skills were received.
        </div>
      )}

      {resumeSkills.length > 0 && (
        <div className="job-result">
          <h3>Resume skills available for matching</h3>

          <div className="job-skill-tags">
            {resumeSkills.map((skill, index) => (
              <span key={`${skill}-${index}`}>{skill}</span>
            ))}
          </div>

          <p className="job-result-note">
            Resume ID: {resumeId}
          </p>
        </div>
      )}

      {/* Job form */}
      <form className="job-form" onSubmit={submitJob}>

        <div className="form-heading">
          <BriefcaseBusiness size={22} />

          <div>
            <h3>
              {selectedJob?.job_id
                ? "Selected saved job"
                : "New job information"}
            </h3>

            <p>
              {selectedJob?.job_id
                ? "Review the saved job details before matching."
                : "Enter the position you want to apply for."}
            </p>
          </div>
        </div>

        <div className="job-fields">

          <div className="form-group">
            <label>Job title *</label>

            <input
              value={jobTitle}
              onChange={event => setJobTitle(event.target.value)}
              placeholder="Example: Python Developer"
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label>Company name</label>

            <div className="input-with-icon">
              <Building2 size={17} />

              <input
                value={company}
                onChange={event => setCompany(event.target.value)}
                placeholder="Example: ABC Technologies"
              />
            </div>
          </div>

        </div>

        <div className="form-group description-group">
          <label>
            <FileText size={16} />
            Job description *
          </label>

          <textarea
            value={description}
            onChange={event => setDescription(event.target.value)}
            placeholder="Paste the complete job description here..."
            minLength={50}
            maxLength={10000}
            rows={9}
            required
          />

          <div className="character-count">
            {description.length}/10000 characters
          </div>
        </div>

        {/* Required skills */}
        <div className="form-group skills-group">
          <label>Required technical skills *</label>

          <div className="skill-input-row">
            <input
              value={skillInput}
              onChange={event => setSkillInput(event.target.value)}
              placeholder="Example: Python"
              onKeyDown={event => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSkill();
                }
              }}
            />

            <button
              type="button"
              className="add-skill-button"
              onClick={addSkill}
            >
              <Plus size={17} />
              Add
            </button>
          </div>

          <div className="job-skill-tags">
            {skills.map(skill => (
              <span key={skill}>
                {skill}

                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>

          <p className="field-hint">
            Add skills individually, such as Python, SQL, React.js and Docker.
          </p>
        </div>

        {error && (
          <div className="job-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <button
          type="submit"
          className="job-submit-button"
          disabled={loading || !resumeSkills.length || !resumeId}
        >
          {loading ? (
            <>
              <LoaderCircle className="job-spin" size={18} />
              Comparing resume and job...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze Job Match
            </>
          )}
        </button>

      </form>

      {/* Matching result */}
      {result && (
        <section className="job-result">

          <div className="job-success">
            <CheckCircle2 size={19} />
            {result.message || "Job matching completed successfully."}
          </div>

          <h3>Skill Matching Results</h3>

          <p>
            <strong>{result.job_title}</strong>
          </p>

          <div className="job-result-stats">
            <div>
              <strong>{result.match_percentage}%</strong>
              <span>Skill match</span>
            </div>

            <div>
              <strong>{result.total_matched_skills}</strong>
              <span>Matched skills</span>
            </div>

            <div>
              <strong>{result.total_missing_skills}</strong>
              <span>Missing skills</span>
            </div>
          </div>

          <h4>Matched skills</h4>

          <div className="job-skill-tags">
            {result.matched_skills?.length > 0 ? (
              result.matched_skills.map(skill => (
                <span key={skill}>{skill}</span>
              ))
            ) : (
              <p>No matched skills found.</p>
            )}
          </div>

          <h4>Skills to improve</h4>

          <div className="job-skill-tags">
            {result.missing_skills?.length > 0 ? (
              result.missing_skills.map(skill => (
                <span key={skill}>{skill}</span>
              ))
            ) : (
              <p>You matched all the listed required skills.</p>
            )}
          </div>

          <p className="job-result-note">
            This percentage represents the coverage of listed required skills.
            It is not a prediction of hiring probability.
          </p>

          <p className="job-result-note">
            Resume ID: {result.resume_id} ·
            Job ID: {result.job_id} ·
            Match ID: {result.match_id}
          </p>

        </section>
      )}

    </main>
  );
}
