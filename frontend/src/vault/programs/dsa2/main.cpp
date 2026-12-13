#include <iostream>
#include <vector>
using namespace std;
using Matrix = vector<vector<int>>;

Matrix multiply(const Matrix& a, const Matrix& b) {
    size_t n = a.size(), m = b.size(), p = b[0].size();
    Matrix c(n, vector<int>(p, 0));
    for (size_t i = 0; i < n; i++)
        for (size_t j = 0; j < p; j++)
            for (size_t k = 0; k < m; k++)
                c[i][j] += a[i][k] * b[k][j];
    return c;
}

int main() {
    Matrix c = multiply({{1, 2}, {3, 4}}, {{5, 6}, {7, 8}});
    for (auto& row : c) cout << row[0] << " " << row[1] << "\n";
    return 0;
}
