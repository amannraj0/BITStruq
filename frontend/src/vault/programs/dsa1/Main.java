public class Main {
    static class Account {
        private final String owner;
        private long balance;

        Account(String owner, long balance) { this.owner = owner; this.balance = balance; }
        void deposit(long amount) { balance += amount; }
        boolean withdraw(long amount) {
            if (amount > balance) return false;
            balance -= amount;
            return true;
        }
        long getBalance() { return balance; }
    }

    public static void main(String[] args) {
        Account acc = new Account("Aman", 1000);
        acc.deposit(500);
        System.out.println("Balance: " + acc.getBalance());
        if (!acc.withdraw(2000)) System.out.println("Withdraw 2000: insufficient funds");
        System.out.println("Balance: " + acc.getBalance());
    }
}
