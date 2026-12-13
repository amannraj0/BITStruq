public class Main {
    record Student(int roll, String name, int marks) {}

    public static void main(String[] args) {
        Student[] s = {new Student(1, "Aman", 92), new Student(2, "Ananya", 96), new Student(3, "Rohit", 79)};
        Student top = s[0];
        int total = 0;
        for (Student st : s) {
            total += st.marks();
            if (st.marks() > top.marks()) top = st;
        }
        System.out.println("Topper: " + top.name() + " (" + top.marks() + ")");
        System.out.printf("Class average: %.1f%n", (double) total / s.length);
    }
}
