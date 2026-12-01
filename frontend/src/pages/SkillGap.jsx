
import "./SkillGap.css";

// Learning resources catalog
const LEARNING_RESOURCES = {
  python: {
    topics: "Variables, functions, OOP, exception handling",
    practice: "Build a Python-based expense tracker",
    duration: "5 days"
  },

  sql: {
    topics: "SELECT, JOIN, GROUP BY, subqueries",
    practice: "Analyze a sales database using SQL",
    duration: "4 days"
  },

  docker: {
    topics: "Images, containers, Dockerfiles, volumes",
    practice: "Containerize your FastAPI application",
    duration: "5 days"
  },

  "react.js": {
    topics: "Components, props, state, hooks",
    practice: "Build a job application dashboard",
    duration: "7 days"
  },

  fastapi: {
    topics: "Routes, Pydantic, validation, middleware",
    practice: "Build a REST API for a student management system",
    duration: "5 days"
  },

  mongodb: {
    topics: "Collections, documents, CRUD, aggregation",
    practice: "Build a MongoDB-backed task manager",
    duration: "4 days"
  },

  postgresql: {
    topics: "Tables, relationships, joins, indexing",
    practice: "Design a relational job portal database",
    duration: "5 days"
  },

  git: {
    topics: "Commits, branches, merge, pull requests",
    practice: "Manage a project using Git branches",
    duration: "3 days"
  },

  javascript: {
    topics: "ES6, functions, arrays, objects, promises",
    practice: "Build an interactive task management app",
    duration: "5 days"
  },

  "machine learning": {
    topics: "Regression, classification, model evaluation",
    practice: "Build a basic house price prediction model",
    duration: "7 days"
  },

  "generative ai": {
    topics: "LLMs, prompts, tokens, embeddings",
    practice: "Build a simple AI question-answering assistant",
    duration: "7 days"
  },

  java: {
    topics: "OOP, collections, exception handling, multithreading",
    practice: "Build a Java-based library management system",
    duration: "7 days"
  },

  "c++": {
    topics: "Pointers, OOP, STL, memory management",
    practice: "Build a student record management system",
    duration: "7 days"
  },

  pandas: {
    topics: "DataFrames, filtering, grouping, data cleaning",
    practice: "Analyze a real-world sales dataset",
    duration: "4 days"
  },

  numpy: {
    topics: "Arrays, indexing, broadcasting, mathematical operations",
    practice: "Perform numerical analysis using NumPy",
    duration: "3 days"
  }
};

// Get learning plan for a particular skill
function getLearningPlan(skill) {
  const normalizedSkill = skill.toLowerCase().trim();

  return (
    LEARNING_RESOURCES[normalizedSkill] || {
      topics: `Understand the fundamentals and core concepts of ${skill}`,
      practice: `Build a small practical project using ${skill}`,
      duration: "5 days"
    }
  );
}

export default function SkillGap({ matchResult }) {

  // Check whether job analysis has been completed
  const hasAnalysis = Boolean(matchResult);

  // Get actual results from backend
  const matchedSkills = matchResult?.matched_skills || [];
  const missingSkills = matchResult?.missing_skills || [];

  // Calculate skill match percentage
  const totalSkills = matchedSkills.length + missingSkills.length;

  const matchPercentage =
    totalSkills > 0
      ? Math.round((matchedSkills.length / totalSkills) * 100)
      : 0;

  // Assign learning priorities
  const getPriority = (skill) => {
    const highPrioritySkills = [
      "Python",
      "SQL",
      "Java",
      "JavaScript",
      "Machine Learning"
    ];

    return highPrioritySkills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    )
      ? "High"
      : "Medium";
  };

  // Show empty state if analysis is unavailable
  if (!hasAnalysis) {
    return (
      <div className="skill-gap-page">

        <div className="skill-gap-header">
          <span className="skill-gap-label">
            CAREERAI · SKILL INTELLIGENCE
          </span>

          <h1>Skill Gap Analysis</h1>

          <p>
            Discover the skills you need to improve your job readiness.
          </p>
        </div>

        <div className="skill-gap-empty">
          <h2>No analysis available yet</h2>

          <p>
            Upload your resume and analyze a job description first.
            Your skill gap results will appear here.
          </p>
        </div>

      </div>
    );
  }

  return (
    <div className="skill-gap-page">

      {/* Page Header */}
      <div className="skill-gap-header">

        <span className="skill-gap-label">
          CAREERAI · SKILL INTELLIGENCE
        </span>

        <h1>Skill Gap Analysis</h1>

        <p>
          Understand your strengths and identify skills you need to learn
          for your target job.
        </p>

      </div>

      {/* Overview Statistics */}
      <div className="skill-gap-stats">

        <div className="skill-gap-stat-card">
          <span>Overall Skill Match</span>

          <h2>{matchPercentage}%</h2>

          <p>Required skills matched</p>
        </div>

        <div className="skill-gap-stat-card">
          <span>Matched Skills</span>

          <h2 className="matched-number">
            {matchedSkills.length}
          </h2>

          <p>Skills found in your resume</p>
        </div>

        <div className="skill-gap-stat-card">
          <span>Missing Skills</span>

          <h2 className="missing-number">
            {missingSkills.length}
          </h2>

          <p>Skills to improve</p>
        </div>

      </div>

      {/* Job Readiness Progress */}
      <div className="skill-gap-card">

        <h2>Job Readiness Progress</h2>

        <div className="skill-progress-track">

          <div
            className="skill-progress-fill"
            style={{
              width: `${matchPercentage}%`
            }}
          ></div>

        </div>

        <p>
          {matchPercentage}% of the required skills are present in your resume.
        </p>

      </div>

      {/* Matched and Missing Skills */}
      <div className="skill-gap-columns">

        {/* Matched Skills */}
        <div className="skill-gap-card">

          <h2>✓ Matched Skills</h2>

          <p className="section-description">
            Skills already identified in your resume.
          </p>

          {matchedSkills.length > 0 ? (

            <div className="skill-tags">

              {matchedSkills.map((skill, index) => (

                <span
                  className="matched-tag"
                  key={`${skill}-${index}`}
                >
                  {skill}
                </span>

              ))}

            </div>

          ) : (

            <p>No matched skills found.</p>

          )}

        </div>

        {/* Missing Skills */}
        <div className="skill-gap-card">

          <h2>! Skills to Improve</h2>

          <p className="section-description">
            Skills required by the job but not identified in your resume.
          </p>

          {missingSkills.length > 0 ? (

            <div className="skill-tags">

              {missingSkills.map((skill, index) => (

                <span
                  className="missing-tag"
                  key={`${skill}-${index}`}
                >
                  {skill}
                </span>

              ))}

            </div>

          ) : (

            <p>No missing skills found. Great work!</p>

          )}

        </div>

      </div>

      {/* Learning Priorities */}
      <div className="skill-gap-card">

        <h2>Recommended Learning Priorities</h2>

        <p className="section-description">
          Focus on the missing skills in your job description.
        </p>

        {missingSkills.length > 0 ? (

          <div className="priority-list">

            {missingSkills.map((skill, index) => {

              const priority = getPriority(skill);

              return (

                <div
                  className="priority-item"
                  key={`${skill}-${index}`}
                >

                  <div>
                    <strong>{skill}</strong>

                    <p>Recommended skill to learn</p>
                  </div>

                  <span
                    className={`priority-badge ${priority.toLowerCase()}`}
                  >
                    {priority} Priority
                  </span>

                </div>

              );

            })}

          </div>

        ) : (

          <p>
            You have matched all the required skills in this analysis.
          </p>

        )}

      </div>

      {/* Personalized Learning Roadmap */}
      <div className="skill-gap-card learning-roadmap">

        <h2>Personalized Learning Roadmap</h2>

        <p className="section-description">
          Follow these practical learning steps to improve your job readiness.
        </p>

        {missingSkills.length > 0 ? (

          <div className="learning-plan-list">

            {missingSkills.map((skill, index) => {

              const plan = getLearningPlan(skill);
              const priority = getPriority(skill);

              return (

                <div
                  className="learning-plan-item"
                  key={`${skill}-${index}`}
                >

                  {/* Learning Plan Header */}
                  <div className="learning-plan-header">

                    <div>

                      <span className="learning-step">
                        STEP {index + 1}
                      </span>

                      <h3>{skill}</h3>

                    </div>

                    <span
                      className={`priority-badge ${priority.toLowerCase()}`}
                    >
                      {priority} Priority
                    </span>

                  </div>

                  {/* Learning Plan Details */}
                  <div className="learning-plan-details">

                    <div>
                      <strong>Topics to learn</strong>

                      <p>{plan.topics}</p>
                    </div>

                    <div>
                      <strong>Practical exercise</strong>

                      <p>{plan.practice}</p>
                    </div>

                    <div>
                      <strong>Estimated learning time</strong>

                      <p>{plan.duration}</p>
                    </div>

                  </div>

                </div>

              );

            })}

          </div>

        ) : (

          <div className="learning-complete">

            <h3>Great work!</h3>

            <p>
              No missing skills were identified in this job comparison.
              Keep practicing your existing skills.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}
