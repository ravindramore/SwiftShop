import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface DiscountCodeAttributes {
    id: string;
    code: string;
    type: 'percent' | 'fixed';
    value: number;
    minPurchase?: number;
    maxDiscount?: number;
    expiresAt?: Date;
    active: boolean;
}

interface DiscountCodeCreationAttributes extends Optional<DiscountCodeAttributes, 'id'> {}

class DiscountCodeModel extends Model<DiscountCodeAttributes, DiscountCodeCreationAttributes> implements DiscountCodeAttributes {
    public id!: string;
    public code!: string;
    public type!: 'percent' | 'fixed';
    public value!: number;
    public minPurchase?: number;
    public maxDiscount?: number;
    public expiresAt?: Date;
    public active!: boolean;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

DiscountCodeModel.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        code: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        type: {
            type: DataTypes.ENUM('percent', 'fixed'),
            allowNull: false,
        },
        value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        minPurchase: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        maxDiscount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        expiresAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    },
    {
        sequelize,
        tableName: 'discount_codes',
        timestamps: true,
    }
);

export default DiscountCodeModel;
