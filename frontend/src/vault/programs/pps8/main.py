from dataclasses import dataclass


@dataclass
class Student:
    roll: int
    name: str
    marks: int


students = [Student(1, "Aman", 92), Student(2, "Ananya", 96), Student(3, "Rohit", 79)]
top = max(students, key=lambda s: s.marks)
print(f"Topper: {top.name} ({top.marks})")
print(f"Class average: {sum(s.marks for s in students) / len(students):.1f}")
