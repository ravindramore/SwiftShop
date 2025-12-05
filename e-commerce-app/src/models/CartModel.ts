import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface CartAttributes {
    id: string;
    userId: string;
    sessionId?: string;
    items: string; // JSON string of CartItem[]
}

interface CartCreationAttributes extends Optional<CartAttributes, 'id'> {}

class CartModel extends Model<CartAttributes, CartCreationAttributes> implements CartAttributes {
    public id!: string;
    public userId!: string;
    public sessionId?: string;
    public items!: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

CartModel.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        sessionId: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        items: {
            type: DataTypes.TEXT,
            allowNull: false,
            defaultValue: '[]',
        },
    },
    {
        sequelize,
        tableName: 'carts',
        timestamps: true,
    }
);

export default CartModel;
