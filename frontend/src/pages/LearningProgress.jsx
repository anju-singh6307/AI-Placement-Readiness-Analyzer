
import { useState, useEffect } from "react";
import "./LearningProgress.css";

export default function LearningProgress({ missingSkills = [] }) {
  const [completedSkills, setCompletedSkills] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("careerai_completed_skills") || "[]"
      );
    } catch {
      return [];
    }
  });

  // Save progress whenever completed skills change
  useEffect(() => {
    localStorage.setItem(
      "careerai_completed_skills",
      JSON.stringify(completedSkills)
    );
  }, [completedSkills]);

  const totalSkills = missingSkills.length;

  const completedCount = missingSkills.filter(skill =>
    completedSkills.includes(skill)
  ).length;

  const progress =
    totalSkills > 0
      ? Math.round((completedCount / totalSkills) * 100)
      : 0;

  function toggleSkill(skill) {
    setCompletedSkills(previous =>
      previous.includes(skill)
        ? previous.filter(item => item !== skill)
        : [...previous, skill]
    );
  }

  return (
    <div className="learning-progress-page">

      <div className="learning-progress-header">
        <span>CAREERAI · LEARNING TRACKER</span>
        <h1>Learning Progress</h1>
        <p>Track the skills you have learned for your target job.</p>
      </div>

      <div className="progress-overview">
        <div>
          <span>Overall Progress</span>
          <h2>{progress}%</h2>
          <p>{completedCount} of {totalSkills} skills completed</p>
        </div>

        <div className="progress-bar">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="progress-skills-card">
        <h2>Your Learning Tasks</h2>

        {totalSkills > 0 ? (
          missingSkills.map(skill => {
            const completed = completedSkills.includes(skill);

            return (
              <div className="progress-skill-row" key={skill}>
                <div>
                  <strong>{skill}</strong>
                  <p>
                    {completed
                      ? "You have marked this skill as completed."
                      : "Continue learning and practicing this skill."}
                  </p>
                </div>

                <label className="progress-checkbox">
                  <input
                    type="checkbox"
                    checked={completed}
                    onChange={() => toggleSkill(skill)}
                  />
                  <span>
                    {completed ? "Completed" : "Mark complete"}
                  </span>
                </label>
              </div>
            );
          })
        ) : (
          <p>
            No learning tasks available. Complete a job analysis first
            to identify missing skills.
          </p>
        )}
      </div>

    </div>
  );
}
