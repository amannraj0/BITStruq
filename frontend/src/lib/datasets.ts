export const COLLEGE = `DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS students;
CREATE TABLE students (id INT PRIMARY KEY, name STRING, branch STRING, year INT, cgpa NUMBER);
CREATE TABLE courses (code STRING PRIMARY KEY, title STRING, credits INT, dept STRING);
CREATE TABLE enrollments (student_id INT, course_code STRING, marks INT);
INSERT INTO students VALUES
  (1, 'Aman', 'CSE', 3, 8.9), (2, 'Ananya', 'CSE', 3, 9.4), (3, 'Rohit', 'ECE', 2, 7.6),
  (4, 'Sneha', 'CSE', 2, 8.1), (5, 'Vikram', 'EEE', 4, 6.9), (6, 'Priya', 'ECE', 3, 8.7),
  (7, 'Karan', 'MECH', 1, 7.2), (8, 'Isha', 'CSE', 4, 9.1), (9, 'Arjun', 'EEE', 2, 7.9),
  (10, 'Meera', 'MECH', 3, 8.3);
INSERT INTO courses VALUES
  ('CS201', 'Data Structures', 4, 'CSE'), ('CS202', 'Database Systems', 4, 'CSE'),
  ('MA201', 'Discrete Mathematics', 3, 'MATH'), ('EC201', 'Digital Electronics', 3, 'ECE'),
  ('HS101', 'Technical Writing', 2, 'HSS');
INSERT INTO enrollments VALUES
  (1, 'CS201', 88), (1, 'CS202', 91), (1, 'MA201', 79),
  (2, 'CS201', 95), (2, 'CS202', 93), (2, 'MA201', 90),
  (3, 'EC201', 72), (3, 'MA201', 68),
  (4, 'CS201', 81), (4, 'HS101', 85),
  (6, 'EC201', 89), (6, 'CS201', 77),
  (8, 'CS202', 94), (8, 'CS201', 90), (8, 'HS101', 88),
  (9, 'EC201', 74), (10, 'MA201', 83), (10, 'HS101', 79);
SELECT * FROM students;`;

export const STARTER = `-- Load the sample college database with the button above, or write your own tables.
CREATE TABLE IF NOT EXISTS notes (id INT, topic STRING, done BOOLEAN);
INSERT INTO notes VALUES (1, 'Joins', true), (2, 'GROUP BY', false);
SELECT * FROM notes;`;

export type Exercise = { id: string; prompt: string; solution: string; ordered: boolean; hint: string };

export const EXERCISES: Exercise[] = [
  { id: "e1", prompt: "List the names and CGPA of CSE students with CGPA above 8.5, highest first.", hint: "WHERE with two conditions, then ORDER BY … DESC.", ordered: true, solution: "SELECT name, cgpa FROM students WHERE branch = 'CSE' AND cgpa > 8.5 ORDER BY cgpa DESC;" },
  { id: "e2", prompt: "How many students are there in each branch?", hint: "GROUP BY branch with COUNT(*).", ordered: false, solution: "SELECT branch, COUNT(*) AS students FROM students GROUP BY branch;" },
  { id: "e3", prompt: "Show each course title with the average marks of the students enrolled in it.", hint: "JOIN enrollments to courses, then GROUP BY the title.", ordered: false, solution: "SELECT c.title, AVG(e.marks) AS avg_marks FROM enrollments e JOIN courses c ON c.code = e.course_code GROUP BY c.title;" },
  { id: "e4", prompt: "Which students are not enrolled in any course?", hint: "LEFT JOIN and keep the rows where the right side is NULL, or use NOT IN.", ordered: false, solution: "SELECT name FROM students WHERE id NOT IN (SELECT student_id FROM enrollments);" },
  { id: "e5", prompt: "Find the student with the highest CGPA.", hint: "Compare with a subquery: cgpa = (SELECT MAX(cgpa) …).", ordered: false, solution: "SELECT name, cgpa FROM students WHERE cgpa = (SELECT MAX(cgpa) FROM students);" },
  { id: "e6", prompt: "Which courses have more than 3 students enrolled?", hint: "GROUP BY course, then filter groups with HAVING.", ordered: false, solution: "SELECT course_code, COUNT(*) AS enrolled FROM enrollments GROUP BY course_code HAVING COUNT(*) > 3;" },
  { id: "e7", prompt: "Total credits each enrolled student is taking (name and total).", hint: "Join all three tables and SUM the credits per student.", ordered: false, solution: "SELECT s.name, SUM(c.credits) AS credits FROM students s JOIN enrollments e ON e.student_id = s.id JOIN courses c ON c.code = e.course_code GROUP BY s.name;" },
  { id: "e8", prompt: "What is the second-highest CGPA? (A classic interview question.)", hint: "The highest CGPA that is less than the maximum.", ordered: false, solution: "SELECT MAX(cgpa) AS second_highest FROM students WHERE cgpa < (SELECT MAX(cgpa) FROM students);" },
];

/**
 * Is the user's result a correct answer? Column names don't matter and extra columns are allowed:
 * every expected column must equal some column of the user's result (same values, same row count).
 * Row order matters only when the question asks for an order.
 */
export function sameResult(got: Record<string, unknown>[], expected: Record<string, unknown>[], ordered: boolean): boolean {
  if (got.length !== expected.length) return false;
  if (expected.length === 0) return true;
  const norm = (v: unknown) => JSON.stringify(typeof v === "number" ? Math.round(v * 1000) / 1000 : v);
  const cols = (rows: Record<string, unknown>[]) => {
    const keys = Object.keys(rows[0]);
    return keys.map((k) => rows.map((r) => norm(r[k])));
  };
  const key = (col: string[]) => (ordered ? col : [...col].sort()).join("\u0000");
  if (!ordered) {
    // rows can come back in any order, but values in one row must stay together:
    // compare whole rows projected onto the matched columns
    const g = cols(got), e = cols(expected);
    const match = e.map((ec) => g.findIndex((gc) => key(gc) === key(ec)));
    if (match.some((i) => i < 0)) return false;
    const rows = (src: string[][], idx: number[]) => src[0].map((_, r) => idx.map((c) => src[c][r]).join("\u0001")).sort();
    const a = rows(g, match), b = rows(e, e.map((_, i) => i));
    return a.every((v, i) => v === b[i]);
  }
  const g = cols(got);
  return cols(expected).every((ec) => g.some((gc) => key(gc) === key(ec)));
}
