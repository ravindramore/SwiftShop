export class Order {
    orderId: string;
    userId: string;
    items: Array<{ productId: string; quantity: number }>;
    total: number;
    status: string;

    constructor(orderId: string, userId: string, items: Array<{ productId: string; quantity: number }>, total: number, status: string = 'Pending') {
        this.orderId = orderId;
        this.userId = userId;
        this.items = items;
        this.total = total;
        this.status = status;
    }

    createOrder(): void {
        // Logic to create an order in the database
    }

    updateStatus(newStatus: string): void {
        this.status = newStatus;
        // Logic to update the order status in the database
    }
}