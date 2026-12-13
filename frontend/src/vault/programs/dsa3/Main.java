public class Main {
    static class Node {
        int data; Node next;
        Node(int d, Node n) { data = d; next = n; }
    }

    static Node head;

    static void pushFront(int v) { head = new Node(v, head); }
    static void pushBack(int v) {
        if (head == null) { head = new Node(v, null); return; }
        Node t = head;
        while (t.next != null) t = t.next;
        t.next = new Node(v, null);
    }
    static void remove(int v) {
        Node dummy = new Node(0, head), p = dummy;
        while (p.next != null && p.next.data != v) p = p.next;
        if (p.next != null) p.next = p.next.next;
        head = dummy.next;
    }
    static void reverse() {
        Node prev = null, cur = head;
        while (cur != null) { Node next = cur.next; cur.next = prev; prev = cur; cur = next; }
        head = prev;
    }
    static String show() {
        StringBuilder sb = new StringBuilder();
        for (Node t = head; t != null; t = t.next) sb.append(t.data).append(t.next != null ? " -> " : "");
        return sb.toString();
    }

    public static void main(String[] args) {
        pushBack(10); pushBack(20); pushBack(30);
        pushFront(5);
        System.out.println("List: " + show());
        remove(20);
        System.out.println("After deleting 20: " + show());
        reverse();
        System.out.println("Reversed: " + show());
    }
}
