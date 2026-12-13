#include <iomanip>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Student {
    int roll;
    string name;
    int marks;
};

int main() {
    vector<Student> s = {{1, "Aman", 92}, {2, "Ananya", 96}, {3, "Rohit", 79}};
    const Student* top = &s[0];
    int total = 0;
    for (const auto& st : s) {
        total += st.marks;
        if (st.marks > top->marks) top = &st;
    }
    cout << "Topper: " << top->name << " (" << top->marks << ")\n";
    cout << fixed << setprecision(1) << "Class average: " << (double)total / s.size() << "\n";
    return 0;
}
