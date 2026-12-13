#include <iostream>
#include <vector>
using namespace std;

int linearSearch(const vector<int>& a, int key) {
    for (size_t i = 0; i < a.size(); i++)
        if (a[i] == key) return (int)i;
    return -1;
}

int main() {
    vector<int> a = {4, 9, 1, 7, 3};
    for (int key : {7, 8}) {
        int i = linearSearch(a, key);
        if (i >= 0) cout << "Found " << key << " at index " << i << "\n";
        else cout << key << " not found\n";
    }
    return 0;
}
