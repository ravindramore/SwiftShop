import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface OrderAttributes {
    id: string;
    userId: string;
    items: string; // JSON string of CartItem[]
    subtotal: number;
    discount: number;
    tax: number;
    shipping: number;
    total: number;
    status: 'Pending' | 'Paid' | 'Shipped' | 'Delivered' | 'Cancelled';
    shippingAddress?: string; // JSON string
    paymentInfo?: string; // JSON string
}

interface OrderCreationAttributes extends Optional<OrderAttributes, 'id'> {}

class OrderModel extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
    public id!: string;
    public userId!: string;
    public items!: string;
    public subtotal!: number;
    public discount!: number;
    public tax!: number;
    public shipping!: number;
    public total!: number;
    public status!: 'Pending' | 'Paid' | 'Shipped' | 'Delivered' | 'Cancelled';
    public shippingAddress?: string;
    public paymentInfo?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

OrderModel.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        items: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        subtotal: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        discount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        tax: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        shipping: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'),
            allowNull: false,
            defaultValue: 'Pending',
        },
        shippingAddress: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        paymentInfo: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'orders',
        timestamps: true,
    }
);

export default OrderModel;
