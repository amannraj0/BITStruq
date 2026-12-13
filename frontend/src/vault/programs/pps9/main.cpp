#include <iostream>
using namespace std;

void swapByPointer(int* x, int* y) { int t = *x; *x = *y; *y = t; }
void swapByReference(int& x, int& y) { int t = x; x = y; y = t; }  // C++ references

int main() {
    int a = 3, b = 7;
    cout << "Before: a=" << a << " b=" << b << "\n";
    swapByReference(a, b);   // same effect as swapByPointer(&a, &b), cleaner syntax
    cout << "After:  a=" << a << " b=" << b << "\n";
    return 0;
}
