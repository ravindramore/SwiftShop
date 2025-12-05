export class Product {
    id: number;
    name: string;
    description: string;
    price: number;
    category: string;
    rating: number;
    stock: number;

    constructor(id: number, name: string, description: string, price: number, category: string, rating: number, stock: number) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.category = category;
        this.rating = rating;
        this.stock = stock;
    }

    getDetails() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            price: this.price,
            category: this.category,
            rating: this.rating,
            stock: this.stock
        };
    }

    isInStock(quantity: number): boolean {
        return this.stock >= quantity;
    }
}