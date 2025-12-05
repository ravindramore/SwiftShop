import DiscountCodeModel from '../models/DiscountCodeModel';
import { DiscountCode } from '../types';

export class DiscountService {
    async validateDiscountCode(code: string, subtotal: number): Promise<{ valid: boolean; discount: number; message?: string }> {
        try {
            const discountCode = await DiscountCodeModel.findOne({ where: { code } });

            if (!discountCode) {
                return { valid: false, discount: 0, message: 'Invalid discount code' };
            }

            if (!discountCode.active) {
                return { valid: false, discount: 0, message: 'Discount code is inactive' };
            }

            if (discountCode.expiresAt && new Date() > discountCode.expiresAt) {
                return { valid: false, discount: 0, message: 'Discount code has expired' };
            }

            if (discountCode.minPurchase && subtotal < discountCode.minPurchase) {
                return {
                    valid: false,
                    discount: 0,
                    message: `Minimum purchase of $${discountCode.minPurchase} required`,
                };
            }

            let discount = 0;
            if (discountCode.type === 'percent') {
                discount = (subtotal * discountCode.value) / 100;
                if (discountCode.maxDiscount && discount > discountCode.maxDiscount) {
                    discount = discountCode.maxDiscount;
                }
            } else {
                discount = discountCode.value;
            }

            return { valid: true, discount };
        } catch (error) {
            console.error('Error validating discount code:', error);
            throw new Error('Failed to validate discount code');
        }
    }

    async createDiscountCode(discountData: Partial<DiscountCode>): Promise<DiscountCode> {
        try {
            const discount = await DiscountCodeModel.create(discountData as any);
            return discount.toJSON() as DiscountCode;
        } catch (error) {
            console.error('Error creating discount code:', error);
            throw new Error('Failed to create discount code');
        }
    }

    async getActiveDiscounts(): Promise<DiscountCode[]> {
        try {
            const discounts = await DiscountCodeModel.findAll({ where: { active: true } });
            return discounts.map(d => d.toJSON() as DiscountCode);
        } catch (error) {
            console.error('Error fetching active discounts:', error);
            throw new Error('Failed to fetch active discounts');
        }
    }
}

export default new DiscountService();
