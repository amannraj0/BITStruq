import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        char grade;
        if (marks >= 90) grade = 'O';
        else if (marks >= 80) grade = 'A';
        else if (marks >= 70) grade = 'B';
        else if (marks >= 60) grade = 'C';
        else grade = 'F';
        System.out.println("Marks: " + marks);
        System.out.println("Grade: " + grade);
    }
}
