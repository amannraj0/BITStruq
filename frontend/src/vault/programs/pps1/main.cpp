#include <iostream>
using namespace std;

// READ a, b, c; max <- a; IF b > max THEN max <- b; IF c > max THEN max <- c; PRINT max
int main() {
    int a, b, c;
    cin >> a >> b >> c;
    int mx = a;
    if (b > mx) mx = b;
    if (c > mx) mx = c;
    cout << "Largest: " << mx << "\n";
    return 0;
}
