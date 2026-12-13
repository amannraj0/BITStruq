n = int(input())
total, rev = 0, 0
while n > 0:
    d = n % 10          # last digit
    total += d
    rev = rev * 10 + d
    n //= 10            # drop last digit
print(f"Sum of digits: {total}")
print(f"Reversed: {rev}")
