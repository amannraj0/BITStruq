class Account:
    def __init__(self, owner: str, balance: int):
        self.owner = owner
        self._balance = balance   # leading underscore: internal by convention

    def deposit(self, amount: int) -> None:
        self._balance += amount

    def withdraw(self, amount: int) -> bool:
        if amount > self._balance:
            return False
        self._balance -= amount
        return True

    @property
    def balance(self) -> int:
        return self._balance


acc = Account("Aman", 1000)
acc.deposit(500)
print(f"Balance: {acc.balance}")
if not acc.withdraw(2000):
    print("Withdraw 2000: insufficient funds")
print(f"Balance: {acc.balance}")
