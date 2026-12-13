#include <iostream>
#include <string>
using namespace std;

class Account {
    string owner;
    long balance;   // private: only methods can change it
public:
    Account(string o, long b) : owner(move(o)), balance(b) {}
    void deposit(long amount) { balance += amount; }
    bool withdraw(long amount) {
        if (amount > balance) return false;
        balance -= amount;
        return true;
    }
    long getBalance() const { return balance; }
};

int main() {
    Account acc("Aman", 1000);
    acc.deposit(500);
    cout << "Balance: " << acc.getBalance() << "\n";
    if (!acc.withdraw(2000)) cout << "Withdraw 2000: insufficient funds\n";
    cout << "Balance: " << acc.getBalance() << "\n";
    return 0;
}
