#include <stdio.h>

int main(void) {
    int marks;
    scanf("%d", &marks);
    char grade;
    if (marks >= 90) grade = 'O';
    else if (marks >= 80) grade = 'A';
    else if (marks >= 70) grade = 'B';
    else if (marks >= 60) grade = 'C';
    else grade = 'F';
    printf("Marks: %d\nGrade: %c\n", marks, grade);
    return 0;
}
