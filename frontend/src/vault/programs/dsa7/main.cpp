#include <iostream>
#include <utility>
#include <vector>
using namespace std;

pair<int, int> binarySearch(const vector<int>& a, int key) {   // {index, steps}
    int lo = 0, hi = (int)a.size() - 1, steps = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        steps++;
        if (a[mid] == key) return {mid, steps};
        if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return {-1, steps};
}

int main() {
    vector<int> a = {1, 3, 5, 7, 9, 11, 13};
    auto [i, s] = binarySearch(a, 11);
    cout << "Found 11 at index " << i << " in " << s << " steps\n";
    auto [j, t] = binarySearch(a, 4);
    if (j < 0) cout << "4 not found (" << t << " steps)\n";
    return 0;
}
