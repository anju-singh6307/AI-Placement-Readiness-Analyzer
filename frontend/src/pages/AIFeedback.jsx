
import { useState } from "react";
import {
  Sparkles,
  Target,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  BookOpen,
  RefreshCw,
  Loader2,
} from "lucide-react";

import api from "../services/api";
import "./AIFeedback.css";

function AIFeedback({ resumeId, jobId }) {
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateFeedback() {
    if (!resumeId || !jobId) {
      setError("Please select a resume and a job before generating AI feedback.");
      return;
    }

    setLoading(true);
    setError("");
    setFeedback(null);

    try {
      const response = await api.post("/analysis/ai-feedback", {
        resume_id: Number(resumeId),
        job_id: Number(jobId),
      });

      setFeedback(response.data);
    } catch (err) {
      console.error("AI Feedback Error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to generate AI feedback. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const ai = feedback?.ai_feedback;

  return (
    <div className="ai-feedback-page">
      <section className="ai-feedback-header">
        <div>
          <span className="ai-feedback-tag">
            <Sparkles size={15} />
            GEMINI AI POWERED
          </span>

          <h2>AI Resume Feedback</h2>

          <p>
            Get personalized resume insights, improvement suggestions,
            recommended projects and a learning roadmap.
          </p>
        </div>

        <button
          className="generate-feedback-btn"
          onClick={generateFeedback}
          disabled={loading || !resumeId || !jobId}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="feedback-spinner" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              {feedback ? "Regenerate Feedback" : "Generate AI Feedback"}
            </>
          )}
        </button>
      </section>

      {(!resumeId || !jobId) && (
        <div className="feedback-notice">
          <AlertCircle size={19} />
          Select a resume and complete a job match before generating feedback.
        </div>
      )}

      {error && (
        <div className="feedback-error">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button onClick={generateFeedback}>Try Again</button>
        </div>
      )}

      {loading && (
        <div className="feedback-loading">
          <Loader2 size={32} className="feedback-spinner" />
          <h3>Analyzing your resume...</h3>
          <p>Gemini AI is preparing your personalized feedback.</p>
        </div>
      )}

      {ai && (
        <>
          <section className="feedback-score-card">
            <div>
              <span>Resume Match Score</span>
              <h2>{feedback.match_percentage}%</h2>
              <p>For {feedback.job_title}</p>
            </div>

            <Target size={42} />
          </section>

          <section className="feedback-panel">
            <h3>
              <Sparkles size={20} />
              Overall Feedback
            </h3>
            <p>{ai.overall_feedback}</p>
          </section>

          <div className="feedback-grid">
            <section className="feedback-panel">
              <h3>
                <CheckCircle2 size={20} />
                Your Strengths
              </h3>

              <ul>
                {(ai.strengths || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="feedback-panel">
              <h3>
                <AlertCircle size={20} />
                Improvement Areas
              </h3>

              <ul>
                {(ai.improvement_areas || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="feedback-panel">
            <h3>
              <Lightbulb size={20} />
              Recommended Projects
            </h3>

            <ul>
              {(ai.recommended_projects || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="feedback-panel">
            <h3>
              <BookOpen size={20} />
              Important Interview Topics
            </h3>

            <ul>
              {(ai.interview_topics || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="feedback-panel">
            <h3>
              <Target size={20} />
              Personalized Learning Roadmap
            </h3>

            <div className="roadmap-list">
              {(ai.learning_roadmap || []).map((item, index) => (
                <div className="roadmap-item" key={index}>
                  <div className="roadmap-item-top">
                    <strong>{item.skill}</strong>
                    <span className={`priority-${(item.priority || "medium").toLowerCase()}`}>
                      {item.priority} Priority
                    </span>
                  </div>

                  <p>{item.reason}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {!feedback && !loading && !error && resumeId && jobId && (
        <div className="feedback-empty">
          <Sparkles size={35} />
          <h3>Your personalized feedback is waiting</h3>
          <p>
            Click Generate AI Feedback to analyze your resume against
            the selected job description.
          </p>
        </div>
      )}
    </div>
  );
}

export default AIFeedback;
