#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    int mx = a[0], mn = a[0];
    for (int x : a) { mx = max(mx, x); mn = min(mn, x); }
    cout << "Max: " << mx << "\nMin: " << mn << "\n";

    string s;
    cin >> s;
    bool ok = true;
    for (int i = 0, j = (int)s.size() - 1; i < j; i++, j--)
        if (s[i] != s[j]) { ok = false; break; }
    cout << s << " is " << (ok ? "a palindrome" : "not a palindrome") << "\n";
    return 0;
}
