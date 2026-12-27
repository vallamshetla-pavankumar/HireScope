
import { useState, useEffect } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

const initial = {
  Branch: "CSE",
  CGPA: "",
  Active_Backlogs: "",
  Python_Score: "",
  Java_Score: "",
  SQL_Score: "",
  DSA_Score: "",
  Aptitude_Score: "",
  Communication_Score: "",
  Projects_Completed: "",
  Internships_Completed: "",
  Certifications: "",
};

const groups = {
  "Academic Details": [
    ["CGPA", "CGPA", 10, 0.01],
    ["Active_Backlogs", "Active Backlogs", undefined, 1],
  ],
  "Technical Skills": [
    ["Python_Score", "Python", 100, 1],
    ["Java_Score", "Java", 100, 1],
    ["SQL_Score", "SQL", 100, 1],
    ["DSA_Score", "Data Structures", 100, 1],
  ],
  "Aptitude & Communication": [
    ["Aptitude_Score", "Aptitude", 100, 1],
    ["Communication_Score", "Communication", 100, 1],
  ],
  "Practical Experience": [
    ["Projects_Completed", "Projects", undefined, 1],
    ["Internships_Completed", "Internships", undefined, 1],
    ["Certifications", "Certifications", undefined, 1],
  ],
};

function Radar({ skills }) {
  const point = (value, i, radius = 100) => {
    const angle = (i * 2 * Math.PI) / skills.length - Math.PI / 2;
    return [
      190 + radius * (value / 100) * Math.cos(angle),
      150 + radius * (value / 100) * Math.sin(angle),
    ];
  };

  const polygon = (key) =>
    skills.map((s, i) => point(s[key], i).join(",")).join(" ");

  return (
    <svg viewBox="0 0 380 300" className="radar">
      {[20, 40, 60, 80, 100].map((v) => (
        <polygon
          key={v}
          points={skills.map((_, i) => point(v, i).join(",")).join(" ")}
          fill="none"
          stroke="#334155"
        />
      ))}

      {skills.map((s, i) => {
        const [x, y] = point(100, i);
        const [lx, ly] = point(100, i, 126);

        return (
          <g key={s.skill}>
            <line x1="190" y1="150" x2={x} y2={y} stroke="#334155" />
            <text x={lx} y={ly} textAnchor="middle" fill="#cbd5e1" fontSize="11">
              {s.skill}
            </text>
          </g>
        );
      })}

      <polygon points={polygon("benchmark")} fill="#14b8a633"
        stroke="#14b8a6" strokeWidth="2" />

      <polygon points={polygon("score")} fill="#3b82f644"
        stroke="#60a5fa" strokeWidth="2.5" />
    </svg>
  );
}

export default function App() {
  const [form, setForm] = useState(initial);
  const [branches, setBranches] = useState(["CSE"]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/branches`)
      .then((res) => {
        if (!res.ok) throw new Error("Cannot load branches");
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.branches;
        if (Array.isArray(list) && list.length) {
          setBranches(list);
          setForm((prev) => ({
            ...prev,
            Branch: list.includes(prev.Branch) ? prev.Branch : list[0],
          }));
        }
      })
      .catch(() => setError("Could not load branches. Check your backend."));
  }, []);

  async function predict(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        key === "Branch" ? value : Number(value),
      ])
    );

    try {
      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || "Prediction failed")
        );
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header>
        <div className="brand">HireScope<span> 2.0</span></div>
        <p>Student Placement Intelligence</p>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow">DATA SCIENCE · CAREER ANALYTICS</div>
          <h1>Discover your placement potential.</h1>
          <p>Analyze your skills, measure your readiness and explore suitable companies.</p>
        </section>

        <div className="workspace">
          <form onSubmit={predict} className="panel">
            <h2>Student Assessment</h2>
            <p className="muted">Enter your academic and skill details.</p>

            <label>
              Branch
              <select value={form.Branch}
                onChange={(e) => setForm({ ...form, Branch: e.target.value })}>
                {branches.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>

            {Object.entries(groups).map(([title, fields]) => (
              <section className="form-section" key={title}>
                <h3>{title}</h3>
                <div className="fields">
                  {fields.map(([key, name, max, step]) => (
                    <label key={key}>
                      {name}
                      <input
                        type="number"
                        min="0"
                        max={max}
                        step={step}
                        required
                        placeholder={max ? `0 – ${max}` : "Enter count"}
                        value={form[key]}
                        onChange={(e) =>
                          setForm({ ...form, [key]: e.target.value })
                        }
                      />
                    </label>
                  ))}
                </div>
              </section>
            ))}

            <button className="primary" disabled={loading}>
              {loading ? "Analyzing..." : "Predict My Placement →"}
            </button>

            <button type="button" className="secondary"
              onClick={() => {
                setForm({ ...initial, Branch: branches[0] });
                setResult(null);
                setError("");
              }}>
              Reset Assessment
            </button>

            {error && <p className="error">{error}</p>}
          </form>

          <section className="results">
            {!result ? (
              <div className="panel empty">
                <div className="empty-icon">◎</div>
                <h2>Your Placement Analysis</h2>
                <p className="muted">
                  Complete your assessment to unlock your personalized placement dashboard.
                </p>
              </div>
            ) : (
              <>
                <h2>Your Placement Analysis</h2>

                <div className="metrics">
                  <div className="panel metric">
                    <p>Test Eligibility</p>
                    <strong className={
                      result.eligibility === "Eligible" ? "green" : "red"
                    }>{result.eligibility}</strong>
                  </div>

                  <div className="panel metric">
                    <p>Placement Score</p>
                    <strong className="blue">{result.placement_score}%</strong>
                  </div>

                  <div className="panel metric">
                    <p>Readiness Score</p>
                    <strong className="purple">{result.readiness_score}/100</strong>
                  </div>
                </div>

                <div className="panel">
                  <h2>Skill Performance Analysis</h2>
                  <Radar skills={result.skill_analysis} />
                  <div className="legend">
                    <span className="blue">● Your Skills</span>
                    <span className="teal">● Dataset Benchmark</span>
                  </div>
                </div>

                <div className="panel">
                  <h2>Recommended Companies to Try</h2>
                  <p className="muted">Based on your skill profile</p>

                  {result.recommended_companies.map((c, i) => (
                    <div className="company" key={`${c.company}-${i}`}>
                      <div className="company-row">
                        <div className="company-icon">{c.company[0]}</div>
                        <div className="company-info">
                          <strong>{c.company}</strong>
                          <p>{c.role}</p>
                        </div>
                        <div className="match">
                          <strong>{c.skill_match}%</strong>
                          <p>Skill match</p>
                        </div>
                      </div>
                      <div className="track">
                        <div style={{ width: `${c.skill_match}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <h2>Personalized Improvement Suggestions</h2>
                  {result.suggestions.map((s, i) => (
                    <div className="suggestion" key={i}>
                      <span>✦</span>{s}
                    </div>
                  ))}
                </div>

                <p className="disclaimer">{result.disclaimer}</p>
              </>
            )}
          </section>
        </div>
      </main>

      <footer>HireScope 2.0 · Foundation of Data Science Project</footer>
    </div>
  );
}
