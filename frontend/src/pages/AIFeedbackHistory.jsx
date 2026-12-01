
import { useEffect, useState } from "react";
import {
  Sparkles,
  History,
  RefreshCw,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Target,
  CheckCircle2,
  Lightbulb,
  BookOpen,
} from "lucide-react";

import api from "../services/api";
import "./AIFeedbackHistory.css";

function AIFeedbackHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  async function fetchHistory() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/analysis/ai-feedback/history");
      setRecords(response.data.history || []);
    } catch (err) {
      console.error("AI Feedback History Error:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load AI feedback history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  function formatDate(dateString) {
    if (!dateString) return "Date unavailable";

    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="ai-history-page">
      <section className="ai-history-header">
        <div>
          <span className="ai-history-tag">
            <Sparkles size={15} />
            YOUR AI INSIGHTS
          </span>

          <h2>AI Feedback History</h2>

          <p>
            Review your previously generated AI resume feedback,
            improvement suggestions and learning recommendations.
          </p>
        </div>

        <button
          className="ai-history-refresh"
          onClick={fetchHistory}
          disabled={loading}
        >
          {loading ? (
            <Loader2 size={17} className="ai-history-spinner" />
          ) : (
            <RefreshCw size={17} />
          )}
          Refresh History
        </button>
      </section>

      {!loading && !error && (
        <div className="ai-history-summary">
          <div className="ai-history-summary-icon">
            <History size={23} />
          </div>

          <div>
            <strong>{records.length}</strong>
            <span>Saved AI Feedback Records</span>
          </div>
        </div>
      )}

      {loading && (
        <div className="ai-history-state">
          <Loader2 size={32} className="ai-history-spinner" />
          <h3>Loading your feedback history...</h3>
          <p>Please wait while we retrieve your saved records.</p>
        </div>
      )}

      {error && (
        <div className="ai-history-error">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchHistory}>Try Again</button>
        </div>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="ai-history-state">
          <Sparkles size={35} />
          <h3>No AI feedback history yet</h3>
          <p>
            Generate AI feedback from the AI Feedback page.
            Your saved reports will appear here.
          </p>
        </div>
      )}

      {!loading &&
        !error &&
        records.map((record) => {
          const ai = record.ai_feedback || {};
          const isExpanded = expandedId === record.feedback_id;

          return (
            <article
              className="ai-history-card"
              key={record.feedback_id}
            >
              <div className="ai-history-card-top">
                <div className="ai-history-card-title">
                  <div className="ai-history-card-icon">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <h3>{record.job_title || "Untitled Job"}</h3>
                    <p>{record.company || "Company not specified"}</p>
                  </div>
                </div>

                <div className="ai-history-score">
                  <Target size={17} />
                  <strong>{record.match_percentage}%</strong>
                  <span>Match</span>
                </div>
              </div>

              <div className="ai-history-meta">
                <span>
                  <strong>Candidate:</strong>{" "}
                  {record.candidate_name || "Not available"}
                </span>

                <span>
                  <strong>Resume:</strong>{" "}
                  {record.resume_filename || "Not available"}
                </span>

                <span>
                  <strong>Generated:</strong>{" "}
                  {formatDate(record.created_at)}
                </span>
              </div>

              <button
                className="ai-history-expand"
                onClick={() =>
                  setExpandedId(isExpanded ? null : record.feedback_id)
                }
              >
                {isExpanded ? "Hide Feedback" : "View Full Feedback"}

                {isExpanded ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>

              {isExpanded && (
                <div className="ai-history-details">
                  <section>
                    <h4>
                      <Sparkles size={17} />
                      Overall Feedback
                    </h4>
                    <p>{ai.overall_feedback || "Not available"}</p>
                  </section>

                  <section>
                    <h4>
                      <CheckCircle2 size={17} />
                      Strengths
                    </h4>
                    <ul>
                      {(ai.strengths || []).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h4>
                      <AlertCircle size={17} />
                      Improvement Areas
                    </h4>
                    <ul>
                      {(ai.improvement_areas || []).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h4>
                      <Lightbulb size={17} />
                      Recommended Projects
                    </h4>
                    <ul>
                      {(ai.recommended_projects || []).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h4>
                      <BookOpen size={17} />
                      Interview Topics
                    </h4>
                    <ul>
                      {(ai.interview_topics || []).map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h4>
                      <Target size={17} />
                      Learning Roadmap
                    </h4>

                    <div className="ai-history-roadmap">
                      {(ai.learning_roadmap || []).map((item, index) => (
                        <div key={index}>
                          <strong>{item.skill}</strong>
                          <span>
                            {item.priority || "Medium"} Priority
                          </span>
                          <p>{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}
            </article>
          );
        })}
    </div>
  );
}

export default AIFeedbackHistory;
