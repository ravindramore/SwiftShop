export class Cart {
    userId: string;
    items: Array<{ productId: string; quantity: number }>;

    constructor(userId: string) {
        this.userId = userId;
        this.items = [];
    }

    addItem(productId: string, quantity: number): void {
        const existingItem = this.items.find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ productId, quantity });
        }
    }

    removeItem(productId: string): void {
        this.items = this.items.filter(item => item.productId !== productId);
    }

    adjustQuantity(productId: string, quantity: number): void {
        const existingItem = this.items.find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity = quantity;
            if (existingItem.quantity <= 0) {
                this.removeItem(productId);
            }
        }
    }

    getTotal(itemsPrice: { [key: string]: number }): number {
        return this.items.reduce((total, item) => {
            return total + (itemsPrice[item.productId] || 0) * item.quantity;
        }, 0);
    }

    clearCart(): void {
        this.items = [];
    }
}