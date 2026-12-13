#include <iostream>
using namespace std;

int main() {
    long n;
    cin >> n;
    long sum = 0, rev = 0;
    while (n > 0) {
        int d = n % 10;
        sum += d;
        rev = rev * 10 + d;
        n /= 10;
    }
    cout << "Sum of digits: " << sum << "\nReversed: " << rev << "\n";
    return 0;
}
