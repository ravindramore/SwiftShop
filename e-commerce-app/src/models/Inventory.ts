export class Inventory {
    productId: string;
    stockLevel: number;

    constructor(productId: string, stockLevel: number) {
        this.productId = productId;
        this.stockLevel = stockLevel;
    }

    checkStock(): boolean {
        return this.stockLevel > 0;
    }

    updateStock(amount: number): void {
        this.stockLevel += amount;
    }
}