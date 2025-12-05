import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface AddressAttributes {
    id: string;
    userId: string;
    fullName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
    isDefault: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

interface AddressCreationAttributes extends Optional<AddressAttributes, 'id' | 'addressLine2' | 'isDefault' | 'createdAt' | 'updatedAt'> {}

class UserAddressModel extends Model<AddressAttributes, AddressCreationAttributes> implements AddressAttributes {
    public id!: string;
    public userId!: string;
    public fullName!: string;
    public addressLine1!: string;
    public addressLine2?: string;
    public city!: string;
    public state!: string;
    public postalCode!: string;
    public country!: string;
    public phone!: string;
    public isDefault!: boolean;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

UserAddressModel.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id',
            },
        },
        fullName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        addressLine1: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        addressLine2: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        city: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        state: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        postalCode: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        country: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        isDefault: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    },
    {
        sequelize,
        tableName: 'user_addresses',
        timestamps: true,
    }
);

export default UserAddressModel;
