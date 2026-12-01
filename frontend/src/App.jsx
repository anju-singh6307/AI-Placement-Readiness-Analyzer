
import { useEffect, useState } from "react";

import ResumeUpload from "./pages/ResumeUpload";
import JobAnalysis from "./pages/JobAnalysis";
import SkillGap from "./pages/SkillGap";
import LearningProgress from "./pages/LearningProgress";
import AnalysisHistory from "./pages/AnalysisHistory";
import ResumeManagement from "./pages/ResumeManagement";
import JobManagement from "./pages/JobManagement";

import api from "./services/api";
import AIFeedback from "./pages/AIFeedback";
import AIFeedbackHistory from "./pages/AIFeedbackHistory";

import {
  LayoutDashboard,
  FileText,
  Target,
  BriefcaseBusiness,
  Settings,
  Bell,
  Search,
  Upload,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  Clock3,
  GraduationCap,
  History,
} from "lucide-react";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Resume information
  const [resumeProfile, setResumeProfile] = useState(null);
  const [resumeId, setResumeId] = useState(null);

  // Latest analysis result
  const [matchResult, setMatchResult] = useState(null);

  // Selected saved job

  const [selectedJob, setSelectedJob] = useState(null);



  // Sidebar navigation
  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Resume Analysis", icon: FileText },
    { name: "Skill Gap", icon: Target },
    { name: "Job Matches", icon: BriefcaseBusiness },
    { name: "Analysis History", icon: History },
    { name: "Learning Progress", icon: GraduationCap },
    { name: "Resume Management", icon: FileText },
    { name: "Job Management", icon: BriefcaseBusiness },
    { name: "Settings", icon: Settings },
    { name: "AI Feedback", icon: Sparkles },
    { name: "AI Feedback History", icon: History },
    { name: "AI Feedback", icon: Sparkles },
{ name: "AI Feedback History", icon: History },
  ];

  // Restore latest saved analysis after refreshing the browser.
  useEffect(() => {
    const restoreLatestAnalysis = async () => {
      try {
        const response = await api.get("/analysis/history");
        const history = response.data.history || [];

        if (history.length > 0) {
          const latest = history[0];

          setResumeId(latest.resume_id);

          setResumeProfile({
            candidate_name: latest.candidate_name,
            filename: latest.resume_filename,
            skills: latest.resume_skills || [],
            email: null,
            phone: null,
          });

          setMatchResult({
            ...latest,
            job_title: latest.job_title,
            matched_skills: latest.matched_skills || [],
            missing_skills: latest.missing_skills || [],
          });
        }
      } catch (error) {
        console.error("Unable to restore previous analysis:", error);
      }
    };

    restoreLatestAnalysis();
  }, []);

  // Dynamic skill information
  const skills = matchResult
    ? [
        ...(matchResult.matched_skills || []).map((name) => ({
          name,
          status: "matched",
        })),
        ...(matchResult.missing_skills || []).map((name) => ({
          name,
          status: "missing",
        })),
      ]
    : [];

  // Missing skills for recommendations
  const recommendations = matchResult?.missing_skills || [];

  // Handle successful resume upload
  function handleResumeAnalysis(uploadData) {
    console.log("Resume upload response:", uploadData);

    const receivedResumeId = uploadData?.resume_id;
    const receivedProfile = uploadData?.candidate_profile;

    if (!receivedResumeId) {
      console.error("Resume ID is missing from the backend response.");
      return;
    }

    setResumeProfile(receivedProfile || null);
    setResumeId(receivedResumeId);
    setMatchResult(null);
    setSelectedJob(null);

    console.log("Received resume ID:", receivedResumeId);
    console.log("Candidate profile:", receivedProfile);
  }

  // Handle selection of a previously uploaded resume
  function handleSelectSavedResume(resume) {
    setResumeId(resume.resume_id);

    setResumeProfile({
      candidate_name: resume.candidate_name,
      email: resume.email,
      phone: resume.phone,
      skills: resume.skills || [],
      filename: resume.filename,
    });

    setMatchResult(null);
    setSelectedJob(null);
    setActivePage("Job Matches");
  }

  // Handle successful job matching
  function handleMatchComplete(result) {
    console.log("Job matching result:", result);

    setMatchResult(result);
    setActivePage("Dashboard");
  }

  // Handle saved job selection
  function handleSelectSavedJob(job) {
    setSelectedJob(job);
    setActivePage("Job Matches");
  }

  // Handle sidebar navigation
  function handleNavigation(page) {
    setActivePage(page);
    setSidebarOpen(false);
  }

  // Dashboard
  const renderDashboard = () => (
    <>
      <section className="welcome-section">
        <div>
          <div className="welcome-tag">
            <Sparkles size={14} />
            AI CAREER INSIGHTS
          </div>

          <h2>
            Welcome back,{" "}
            {resumeProfile?.candidate_name || "Candidate"}! 👋
          </h2>

          <p>
            Track your career readiness and discover skills
            to improve your placement opportunities.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => handleNavigation("Resume Analysis")}
        >
          <Upload size={17} />
          Upload Resume
        </button>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Resume Analyses</span>
            <div className="stat-icon purple">
              <FileText size={20} />
            </div>
          </div>

          <h3>{resumeProfile ? "01" : "00"}</h3>

          <p>
            <TrendingUp size={15} />
            {resumeProfile
              ? "Resume successfully analyzed"
              : "Upload your resume to begin"}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Average Skill Match</span>
            <div className="stat-icon blue">
              <Target size={20} />
            </div>
          </div>

          <h3>
            {matchResult
              ? `${matchResult.match_percentage}%`
              : "—"}
          </h3>

          <p>
            <TrendingUp size={15} />
            {matchResult
              ? "Based on your latest job analysis"
              : "No job analysis available"}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Skills Matched</span>
            <div className="stat-icon green">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <h3>
            {matchResult?.total_matched_skills ?? "—"}
          </h3>

          <p>
            From {matchResult?.total_required_skills ?? 0} required skills
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Skills To Improve</span>
            <div className="stat-icon orange">
              <AlertCircle size={20} />
            </div>
          </div>

          <h3>
            {matchResult?.total_missing_skills ?? "—"}
          </h3>

          <p>Focus on missing skills</p>
        </div>
      </section>

      <section className="analysis-grid">
        <div className="panel match-panel">
          <div className="panel-heading">
            <div>
              <h3>Job Readiness Overview</h3>

              <p>
                {matchResult
                  ? "Your latest job comparison results"
                  : "Upload your resume and analyze a job to see your results."}
              </p>
            </div>

            {!matchResult && (
              <span className="sample-badge">
                NO ANALYSIS YET
              </span>
            )}
          </div>

          <div className="match-content">
            <div
              className="score-circle"
              style={{
                background: `conic-gradient(#8057ee ${
                  matchResult?.match_percentage || 0
                }%, #eeeafa 0)`,
              }}
            >
              <div className="score-inner">
                <strong>
                  {matchResult
                    ? `${matchResult.match_percentage}%`
                    : "—"}
                </strong>

                <span>Skill Match</span>
              </div>
            </div>

            <div className="match-details">
              <h4>
                {matchResult
                  ? "Your skill coverage"
                  : "Ready to get started?"}
              </h4>

              <p>
                {matchResult
                  ? `You have ${matchResult.total_matched_skills} out of ${matchResult.total_required_skills} required skills.`
                  : "Upload your resume first, then submit a job description to calculate your skill match."}
              </p>

              <div className="legend-item">
                <span className="legend-dot matched-dot" />
                <span>Matched skills</span>
                <strong>
                  {matchResult?.total_matched_skills ?? 0}
                </strong>
              </div>

              <div className="legend-item">
                <span className="legend-dot missing-dot" />
                <span>Missing skills</span>
                <strong>
                  {matchResult?.total_missing_skills ?? 0}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div className="panel recommendation-panel">
          <div className="panel-heading">
            <div>
              <h3>Recommended Actions</h3>
              <p>Suggested next steps</p>
            </div>

            <Sparkles
              size={20}
              className="recommend-icon"
            />
          </div>

          {recommendations.length > 0 ? (
            recommendations.slice(0, 4).map((skill) => (
              <div
                className="recommendation-item"
                key={skill}
              >
                <div className="recommend-icon-box">
                  <Target size={19} />
                </div>

                <div>
                  <strong>Learn {skill}</strong>
                  <p>Develop this skill through practical projects.</p>
                </div>

                <ChevronRight size={18} />
              </div>
            ))
          ) : (
            <p>
              {matchResult
                ? "Great! No missing skills in this job comparison."
                : "Complete a resume and job analysis to get recommendations."}
            </p>
          )}

          <button
            className="text-button"
            onClick={() => handleNavigation("Job Matches")}
          >
            Analyze another job
            <ArrowUpRight size={15} />
          </button>
        </div>
      </section>

      <section className="panel skills-panel">
        <div className="panel-heading">
          <div>
            <h3>Skill Gap Analysis</h3>

            <p>
              {matchResult
                ? "Your latest job comparison results"
                : "Your job comparison results will appear here."}
            </p>
          </div>

          <button
            className="view-all-button"
            onClick={() => handleNavigation("Skill Gap")}
          >
            View details
            <ArrowUpRight size={15} />
          </button>
        </div>

        {matchResult ? (
          <div className="skills-list">
            {skills.map((skill) => (
              <div
                className="skill-row"
                key={skill.name}
              >
                <span className="skill-name">
                  {skill.name}
                </span>

                {skill.status === "matched" ? (
                  <span className="skill-status matched-status">
                    <CheckCircle2 size={15} />
                    Matched
                  </span>
                ) : (
                  <span className="skill-status missing-status">
                    <AlertCircle size={15} />
                    Missing
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>
            Upload your resume and analyze a job to see your skill gaps.
          </p>
        )}
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Activity</h3>
            <p>Your latest resume analysis activities</p>
          </div>

          <Clock3
            size={19}
            className="recent-icon"
          />
        </div>

        {resumeProfile ? (
          <div className="activity-row">
            <div className="activity-icon">
              <FileText size={18} />
            </div>

            <div className="activity-info">
              <strong>Resume skill analysis</strong>
              <span>
                {resumeProfile.candidate_name || "Resume analyzed"}
              </span>
            </div>

            <span className="activity-time">
              Completed
            </span>
          </div>
        ) : (
          <p>No resume analysis activity yet.</p>
        )}

        {matchResult && (
          <div className="activity-row">
            <div className="activity-icon">
              <Target size={18} />
            </div>

            <div className="activity-info">
              <strong>Job skill matching</strong>
              <span>
                {matchResult.job_title || "Job analysis completed"}
              </span>
            </div>

            <span className="activity-time">
              {matchResult.match_percentage}% match
            </span>
          </div>
        )}
      </section>

      <footer className="footer">
        © 2026 CareerAI. AI Placement Readiness Analyzer.
      </footer>
    </>
  );

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={22} />
          </div>

          <div>
            <h2>CareerAI</h2>
            <span>PLACEMENT ANALYZER</span>
          </div>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {item.name === "Skill Gap" &&
                  (matchResult?.total_missing_skills || 0) > 0 && (
                    <span className="nav-count">
                      {matchResult.total_missing_skills}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={20} />

            <h3>Improve your career</h3>

            <p>
              Build skills that match your dream job.
            </p>

            <button
              onClick={() => handleNavigation("Job Matches")}
            >
              Explore jobs <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="profile">
            <div className="avatar">AS</div>

            <div className="profile-info">
              <strong>
                {resumeProfile?.candidate_name || "Candidate"}
              </strong>

              <span>Free Account</span>
            </div>

            <Settings
              size={18}
              className="profile-settings"
            />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="header-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <div className="breadcrumb">
                Workspace / {activePage}
              </div>

              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="header-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span />
            </button>

            <div className="header-avatar">AS</div>
          </div>
        </header>

        <div className="dashboard-content">
          {activePage === "Dashboard" && renderDashboard()}

          {activePage === "Resume Analysis" && (
            <ResumeUpload
              onAnalysisComplete={handleResumeAnalysis}
            />
          )}

  {activePage === "Job Matches" && (
  <JobAnalysis
    resumeId={resumeId}
    resumeSkills={resumeProfile?.skills || []}
    selectedJob={selectedJob}
    onMatchComplete={handleMatchComplete}
  />
)}
{activePage === "AI Feedback" && (
  <AIFeedback
    resumeId={resumeId}
    jobId={matchResult?.job_id || selectedJob?.job_id}
  />
)}
{activePage === "AI Feedback History" && (
  <AIFeedbackHistory />
)}

          {activePage === "Skill Gap" && (
            <SkillGap
              matchResult={matchResult}
            />
          )}

          {activePage === "Learning Progress" && (
            <LearningProgress
              missingSkills={matchResult?.missing_skills || []}
            />
          )}

          {activePage === "Analysis History" && (
            <AnalysisHistory />
          )}

          {activePage === "Resume Management" && (
            <ResumeManagement
              onSelectResume={handleSelectSavedResume}
              selectedResumeId={resumeId}
            />
          )}

          {activePage === "Job Management" && (
            <JobManagement
              onSelectJob={handleSelectSavedJob}
              selectedJobId={selectedJob?.job_id}
            />
          )}
          {activePage === "AI Feedback" && (
  <AIFeedback
    resumeId={resumeId}
    jobId={matchResult?.job_id || selectedJob?.job_id}
  />
)}

          {activePage === "Settings" && (
            <section className="panel">
              <h2>Settings</h2>
              <p>
                Settings page will be available in a future update.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
