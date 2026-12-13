public class Main {
    static class Node {
        int key; Node left, right;
        Node(int k) { key = k; }
    }

    static Node insert(Node r, int key) {
        if (r == null) return new Node(key);
        if (key < r.key) r.left = insert(r.left, key);
        else if (key > r.key) r.right = insert(r.right, key);
        return r;
    }
    static boolean search(Node r, int key) {
        while (r != null && r.key != key) r = key < r.key ? r.left : r.right;
        return r != null;
    }
    static void inorder(Node r, StringBuilder sb) {
        if (r == null) return;
        inorder(r.left, sb);
        sb.append(' ').append(r.key);
        inorder(r.right, sb);
    }
    static int height(Node r) { return r == null ? 0 : 1 + Math.max(height(r.left), height(r.right)); }

    public static void main(String[] args) {
        Node root = null;
        for (int k : new int[] {50, 30, 70, 20, 40, 60, 80}) root = insert(root, k);
        StringBuilder sb = new StringBuilder("Inorder:");
        inorder(root, sb);
        System.out.println(sb);
        System.out.println("Search 60: " + (search(root, 60) ? "found" : "not found"));
        System.out.println("Search 65: " + (search(root, 65) ? "found" : "not found"));
        System.out.println("Height: " + height(root));
    }
}
