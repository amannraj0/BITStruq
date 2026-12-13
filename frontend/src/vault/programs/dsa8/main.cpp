#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int bubbleSort(vector<int>& a) {
    int passes = 0, n = (int)a.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        passes++;
        for (int j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }
        if (!swapped) break;
    }
    return passes;
}

int main() {
    vector<int> a = {5, 1, 4, 2, 8};
    int passes = bubbleSort(a);
    cout << "Sorted:";
    for (int x : a) cout << " " << x;
    cout << "\nPasses: " << passes << "\n";
    return 0;
}
