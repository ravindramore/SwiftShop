export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    rating: number;
    stock: number;
    imageUrl?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CartItem {
    productId: string;
    quantity: number;
    price?: number;
    productName?: string;
}

export interface Cart {
    userId: string;
    items: CartItem[];
    sessionId?: string;
}

export interface Order {
    orderId: string;
    userId: string;
    items: CartItem[];
    subtotal: number;
    discount: number;
    tax: number;
    shipping: number;
    total: number;
    status: OrderStatus;
    shippingAddress?: ShippingAddress;
    paymentInfo?: PaymentInfo;
    createdAt?: Date;
    updatedAt?: Date;
}

export type OrderStatus = 'Pending' | 'Paid' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface ShippingAddress {
    fullName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
}

export interface PaymentInfo {
    method: 'credit_card' | 'debit_card' | 'paypal' | 'mock';
    last4?: string;
    transactionId?: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    createdAt?: Date;
}

export interface DiscountCode {
    code: string;
    type: 'percent' | 'fixed';
    value: number;
    minPurchase?: number;
    maxDiscount?: number;
    expiresAt?: Date;
    active: boolean;
}

export interface InventoryAlert {
    productId: string;
    productName: string;
    currentStock: number;
    threshold: number;
}

export interface FilterOptions {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    search?: string;
    sort?: 'price_asc' | 'price_desc' | 'rating_desc' | 'name_asc';
}