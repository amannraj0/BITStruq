import type { Lang } from "./vault";

export type RunLang = { id: number; label: Lang; name: string; ext: string; hello: string };

export const RUN_LANGS: RunLang[] = [
  { id: 92, label: "Python", name: "Python 3", ext: "py", hello: 'import sys\n\nname = sys.stdin.readline().strip() or "BIT Mesra"\nprint(f"Hello, {name}!")\n' },
  { id: 50, label: "C", name: "C (GCC)", ext: "c", hello: '#include <stdio.h>\n\nint main(void) {\n    char name[64] = "BIT Mesra";\n    scanf("%63s", name);\n    printf("Hello, %s!\\n", name);\n    return 0;\n}\n' },
  { id: 54, label: "C++", name: "C++ (GCC)", ext: "cpp", hello: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name = "BIT Mesra";\n    cin >> name;\n    cout << "Hello, " << name << "!\\n";\n    return 0;\n}\n' },
  { id: 62, label: "Java", name: "Java", ext: "java", hello: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.hasNext() ? sc.next() : "BIT Mesra";\n        System.out.println("Hello, " + name + "!");\n    }\n}\n' },
];
