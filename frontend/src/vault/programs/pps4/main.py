marks = int(input())
if marks >= 90:
    grade = "O"
elif marks >= 80:
    grade = "A"
elif marks >= 70:
    grade = "B"
elif marks >= 60:
    grade = "C"
else:
    grade = "F"
print(f"Marks: {marks}")
print(f"Grade: {grade}")
