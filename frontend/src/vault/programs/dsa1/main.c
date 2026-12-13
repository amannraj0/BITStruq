#include <stdio.h>

typedef struct {
    char owner[20];
    long balance;
} Account;

void deposit(Account *acc, long amount) { acc->balance += amount; }

int withdraw(Account *acc, long amount) {
    if (amount > acc->balance) return 0;   /* rule enforced in one place */
    acc->balance -= amount;
    return 1;
}

int main(void) {
    Account acc = {"Aman", 1000};
    deposit(&acc, 500);
    printf("Balance: %ld\n", acc.balance);
    if (!withdraw(&acc, 2000)) printf("Withdraw 2000: insufficient funds\n");
    printf("Balance: %ld\n", acc.balance);
    return 0;
}
