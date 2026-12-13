#include <stdio.h>

typedef struct {
    int roll;
    char name[20];
    int marks;
} Student;

int main(void) {
    Student s[] = {{1, "Aman", 92}, {2, "Ananya", 96}, {3, "Rohit", 79}};
    int n = sizeof s / sizeof s[0];
    int top = 0, total = 0;
    for (int i = 0; i < n; i++) {
        total += s[i].marks;
        if (s[i].marks > s[top].marks) top = i;
    }
    printf("Topper: %s (%d)\n", s[top].name, s[top].marks);
    printf("Class average: %.1f\n", (double)total / n);
    return 0;
}
