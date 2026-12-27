from predictor import predict_student

student = {
    "Branch": "CSE",
    "SSC_Percentage": 90,
    "Intermediate_Percentage": 88,
    "CGPA": 8.5,
    "Active_Backlogs": 0,
    "Total_Backlogs": 0,
    "Attendance_Percentage": 92,
    "Coding_Score": 85,
    "DSA_Score": 80,
    "Python_Score": 90,
    "Java_Score": 75,
    "SQL_Score": 80,
    "Technical_Score": 82,
    "Problem_Solving_Score": 85,
    "Aptitude_Score": 80,
    "Logical_Reasoning_Score": 85,
    "Communication_Score": 80,
    "English_Score": 85,
    "Mock_Interview_Score": 80,
    "Projects_Completed": 4,
    "Internships_Completed": 2,
    "Internship_Months": 6,
    "Certifications": 5,
    "Hackathons_Participated": 3
}

result = predict_student(student)

print("\n--- HireScope Prediction ---")
print("Eligibility:", result["Eligibility"])
print("Placement Score:", result["Placement_Score"], "%")
print("Readiness Score:", result["Readiness_Score"])