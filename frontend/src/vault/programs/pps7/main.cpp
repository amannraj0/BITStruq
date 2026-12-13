#include <iostream>
using namespace std;

long factorial(int n) {
    return n <= 1 ? 1 : n * factorial(n - 1);
}

void fibonacci(int count) {
    long a = 0, b = 1;
    cout << "Fibonacci:";
    for (int i = 0; i < count; i++) {
        cout << " " << a;
        long next = a + b;
        a = b;
        b = next;
    }
    cout << "\n";
}

int main() {
    cout << "5! = " << factorial(5) << "\n";
    fibonacci(10);
    return 0;
}
