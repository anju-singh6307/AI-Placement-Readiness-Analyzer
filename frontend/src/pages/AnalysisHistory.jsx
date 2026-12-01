
import { useEffect, useState } from "react";
import {
  History,
  BriefcaseBusiness,
  FileText,
  Target,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  RefreshCw
} from "lucide-react";

import api from "../services/api";
import "./AnalysisHistory.css";

export default function AnalysisHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/analysis/history");
      setHistory(response.data?.history || []);
    } catch (err) {
      console.error("Failed to load analysis history:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load analysis history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <main className="history-page">
      <section className="history-heading">
        <div>
          <span className="history-tag">
            <History size={14} />
            CAREERAI · SAVED ANALYSES
          </span>

          <h2>Analysis History</h2>

          <p>
            View your previously saved resume and job matching results.
          </p>
        </div>

        <button
          type="button"
          className="history-refresh-button"
          onClick={loadHistory}
          disabled={loading}
        >
          {loading ? (
            <LoaderCircle className="history-spin" size={17} />
          ) : (
            <RefreshCw size={17} />
          )}
          Refresh
        </button>
      </section>

      <section className="history-summary">
        <div className="history-summary-card">
          <FileText size={21} />
          <div>
            <span>Total saved analyses</span>
            <strong>{history.length}</strong>
          </div>
        </div>

        <div className="history-summary-card">
          <Target size={21} />
          <div>
            <span>Average skill match</span>
            <strong>
              {history.length
                ? `${(
                    history.reduce(
                      (total, item) =>
                        total + Number(item.match_percentage || 0),
                      0
                    ) / history.length
                  ).toFixed(1)}%`
                : "—"}
            </strong>
          </div>
        </div>
      </section>

      {loading && (
        <div className="history-state">
          <LoaderCircle className="history-spin" size={25} />
          <p>Loading your saved analyses...</p>
        </div>
      )}

      {!loading && error && (
        <div className="history-error">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button type="button" onClick={loadHistory}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="history-empty">
          <History size={38} />
          <h3>No analysis history yet</h3>
          <p>
            Upload your resume and analyze a job to see your saved results here.
          </p>
        </div>
      )}

      {!loading && !error && history.length > 0 && (
        <section className="history-records">
          {history.map((item) => (
            <article
              className="history-card"
              key={item.match_id}
            >
              <div className="history-card-top">
                <div className="history-job-icon">
                  <BriefcaseBusiness size={21} />
                </div>

                <div className="history-job-details">
                  <h3>{item.job_title || "Untitled job"}</h3>
                  <p>{item.company || "Company not specified"}</p>
                </div>

                <div className="history-score">
                  <strong>
                    {Number(item.match_percentage || 0)}%
                  </strong>
                  <span>Skill match</span>
                </div>
              </div>

              <div className="history-meta">
                <span>
                  <FileText size={15} />
                  {item.resume_filename || "Resume"}
                </span>

                <span>
                  Candidate: {item.candidate_name || "Not detected"}
                </span>

                <span>
                  Match ID: #{item.match_id}
                </span>
              </div>

              <div className="history-progress-track">
                <div
                  className="history-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(item.match_percentage || 0))
                    )}%`
                  }}
                />
              </div>

              <div className="history-skill-summary">
                <div className="history-skill-column">
                  <h4>
                    <CheckCircle2 size={16} />
                    Matched skills ({item.total_matched_skills ?? 0})
                  </h4>

                  <div className="history-tags">
                    {item.matched_skills?.length ? (
                      item.matched_skills.map((skill) => (
                        <span
                          className="history-matched-tag"
                          key={skill}
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="history-no-skills">
                        No matched skills
                      </span>
                    )}
                  </div>
                </div>

                <div className="history-skill-column">
                  <h4>
                    <AlertCircle size={16} />
                    Missing skills ({item.total_missing_skills ?? 0})
                  </h4>

                  <div className="history-tags">
                    {item.missing_skills?.length ? (
                      item.missing_skills.map((skill) => (
                        <span
                          className="history-missing-tag"
                          key={skill}
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="history-no-skills">
                        No missing skills
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="history-card-footer">
                <span>Resume ID: {item.resume_id}</span>
                <span>Job ID: {item.job_id}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
