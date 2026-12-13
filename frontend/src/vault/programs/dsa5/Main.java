public class Main {
    static final int CAP = 3;
    static int[] q = new int[CAP];
    static int front = 0, count = 0;

    static boolean enqueue(int v) {
        if (count == CAP) return false;
        q[(front + count++) % CAP] = v;
        return true;
    }

    static int dequeue() {
        int v = q[front];
        front = (front + 1) % CAP;
        count--;
        return v;
    }

    public static void main(String[] args) {
        enqueue(1); enqueue(2); enqueue(3);
        if (!enqueue(4)) System.out.println("Enqueue 4: queue full");
        System.out.println("Dequeued: " + dequeue());
        enqueue(4);
        StringBuilder sb = new StringBuilder("Queue:");
        for (int i = 0; i < count; i++) sb.append(' ').append(q[(front + i) % CAP]);
        System.out.println(sb);
    }
}
