#include <iostream>
using namespace std;

int main() {
    int marks;
    cin >> marks;
    char grade;
    if (marks >= 90) grade = 'O';
    else if (marks >= 80) grade = 'A';
    else if (marks >= 70) grade = 'B';
    else if (marks >= 60) grade = 'C';
    else grade = 'F';
    cout << "Marks: " << marks << "\nGrade: " << grade << "\n";
    return 0;
}
