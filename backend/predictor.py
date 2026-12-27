
import joblib
import pandas as pd
import numpy as np
from pathlib import Path

# Load HireScope 2.0 model bundle

BASE_DIR = Path(__file__).resolve().parent.parent

bundle = joblib.load(BASE_DIR / "models" / "HireScope_v2.pkl")

eligibility_model = bundle["eligibility_model"]
placement_model = bundle["placement_model"]

features = bundle["features"]
skills = bundle["skills"]
counts = bundle["counts"]
profiles = bundle["company_profiles"]
branches = bundle["branches"]
skill_medians = bundle["skill_medians"]

print("HireScope 2.0 prediction engine loaded successfully")


# Calculate readiness score

def calculate_readiness(student):

    experience = np.mean([
        min(student[k] / cap, 1)
        for k, cap in zip(counts, [3, 1, 2])
    ])

    score = (
        2 * student["CGPA"]
        + 0.40 * np.mean([student[k] for k in skills[:4]])
        + 0.15 * student["Aptitude_Score"]
        + 0.15 * student["Communication_Score"]
        + 10 * experience
    )

    return round(float(score), 1)


# Recommend companies based on skills

def recommend_companies(student):

    if profiles.empty:
        return []

    benchmarks = profiles[skills].to_numpy(float)

    scores = np.array([student[k] for k in skills])

    match = 100 - np.sqrt(
        np.mean((scores - benchmarks) ** 2, axis=1)
    )

    ranked = profiles.assign(Match=match).sort_values(
        ["Match", "Examples"],
        ascending=False
    )

    ranked = ranked.drop_duplicates("Company_Name").head(5)

    companies = []

    for _, row in ranked.iterrows():

        companies.append({
            "company": str(row["Company_Name"]),
            "role": str(row["Job_Role"]),
            "skill_match": round(float(row["Match"]), 1)
        })

    return companies


# Personalized improvement suggestions

def improvement_suggestions(student):

    suggestions = []

    if student["Active_Backlogs"] > 0:
        suggestions.append("Focus on clearing active backlogs.")

    if student["Projects_Completed"] < 2:
        suggestions.append("Build more real-world projects.")

    if student["CGPA"] < 6:
        suggestions.append("Focus on improving academic performance.")

    skill_tips = {
        "Python_Score": "Improve Python programming skills.",
        "Java_Score": "Improve Java programming skills.",
        "SQL_Score": "Practice SQL queries and database concepts.",
        "DSA_Score": "Strengthen DSA and problem solving.",
        "Aptitude_Score": "Practice aptitude and logical reasoning.",
        "Communication_Score": "Improve communication and interview skills."
    }

    for skill in sorted(skills, key=lambda k: student[k]):

        if student[skill] < 80:
            suggestions.append(skill_tips[skill])

    if student["Internships_Completed"] == 0:
        suggestions.append("Apply for relevant internships.")

    if not suggestions:
        suggestions.append("Practice mock interviews for your preferred role.")

    return suggestions[:3]


# Main prediction function

def predict_student(student):

    if student["Branch"] not in branches:
        raise ValueError("Unsupported branch.")

    data = pd.DataFrame([student], columns=features)

    eligibility = eligibility_model.predict(data)[0]

    positive_index = list(placement_model.classes_).index(1)

    probability = placement_model.predict_proba(data)[0][positive_index]

    return {
        "eligibility": "Eligible" if eligibility == 1 else "Not Eligible",

        "placement_score": round(float(probability) * 100, 1),

        "readiness_score": calculate_readiness(student),

        "skill_analysis": [
            {
                "skill": k.replace("_Score", ""),
                "score": float(student[k]),
                "benchmark": float(skill_medians[k])
            }
            for k in skills
        ],

        "recommended_companies": recommend_companies(student),

        "suggestions": improvement_suggestions(student),

        "disclaimer": (
            "Model estimates and dataset-based skill similarities. "
            "Not guaranteed hiring outcomes."
        )
    }
