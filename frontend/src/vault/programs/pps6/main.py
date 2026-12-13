n = int(input())
a = list(map(int, input().split()))[:n]
print(f"Max: {max(a)}")
print(f"Min: {min(a)}")

s = input().strip()
i, j, ok = 0, len(s) - 1, True
while i < j:
    if s[i] != s[j]:
        ok = False
        break
    i, j = i + 1, j - 1
print(f"{s} is {'a palindrome' if ok else 'not a palindrome'}")
