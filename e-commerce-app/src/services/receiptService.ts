import PDFDocument from 'pdfkit';
import { Order } from '../types';
import fs from 'fs';
import path from 'path';

export class ReceiptService {
    private receiptsDir: string;

    constructor() {
        this.receiptsDir = path.join(process.cwd(), 'receipts');
        if (!fs.existsSync(this.receiptsDir)) {
            fs.mkdirSync(this.receiptsDir, { recursive: true });
        }
    }

    async generatePDFReceipt(order: Order): Promise<string> {
        return new Promise((resolve, reject) => {
            try {
                const fileName = `receipt-${order.orderId}.pdf`;
                const filePath = path.join(this.receiptsDir, fileName);
                const doc = new PDFDocument({ margin: 50 });
                const stream = fs.createWriteStream(filePath);

                doc.pipe(stream);

                // Header
                doc.fontSize(20).text('ORDER RECEIPT', { align: 'center' });
                doc.moveDown();
                doc.fontSize(10).text(`Order ID: ${order.orderId}`);
                doc.text(`Date: ${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}`);
                doc.text(`Status: ${order.status}`);
                doc.moveDown();

                // Shipping Address
                if (order.shippingAddress) {
                    doc.fontSize(12).text('Shipping Address:', { underline: true });
                    doc.fontSize(10);
                    doc.text(order.shippingAddress.fullName);
                    doc.text(order.shippingAddress.addressLine1);
                    if (order.shippingAddress.addressLine2) {
                        doc.text(order.shippingAddress.addressLine2);
                    }
                    doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}`);
                    doc.text(order.shippingAddress.country);
                    doc.moveDown();
                }

                // Items Table
                doc.fontSize(12).text('Order Items:', { underline: true });
                doc.moveDown(0.5);

                const tableTop = doc.y;
                const itemX = 50;
                const qtyX = 300;
                const priceX = 380;
                const totalX = 460;

                doc.fontSize(10).font('Helvetica-Bold');
                doc.text('Item', itemX, tableTop);
                doc.text('Qty', qtyX, tableTop);
                doc.text('Price', priceX, tableTop);
                doc.text('Total', totalX, tableTop);

                doc.font('Helvetica');
                let y = tableTop + 20;

                order.items.forEach(item => {
                    const itemTotal = (item.price || 0) * item.quantity;
                    doc.text(item.productName || item.productId, itemX, y, { width: 240 });
                    doc.text(item.quantity.toString(), qtyX, y);
                    doc.text(`$${(item.price || 0).toFixed(2)}`, priceX, y);
                    doc.text(`$${itemTotal.toFixed(2)}`, totalX, y);
                    y += 20;
                });

                doc.moveDown(2);

                // Totals
                const totalsX = 400;
                y = doc.y;

                doc.font('Helvetica');
                doc.text('Subtotal:', totalsX, y);
                doc.text(`$${order.subtotal.toFixed(2)}`, totalX, y);
                y += 20;

                if (order.discount > 0) {
                    doc.text('Discount:', totalsX, y);
                    doc.text(`-$${order.discount.toFixed(2)}`, totalX, y);
                    y += 20;
                }

                doc.text('Tax:', totalsX, y);
                doc.text(`$${order.tax.toFixed(2)}`, totalX, y);
                y += 20;

                doc.text('Shipping:', totalsX, y);
                doc.text(`$${order.shipping.toFixed(2)}`, totalX, y);
                y += 20;

                doc.font('Helvetica-Bold').fontSize(12);
                doc.text('Total:', totalsX, y);
                doc.text(`$${order.total.toFixed(2)}`, totalX, y);

                // Footer
                doc.moveDown(3);
                doc.fontSize(10).font('Helvetica').text('Thank you for your purchase!', { align: 'center' });

                doc.end();

                stream.on('finish', () => {
                    resolve(filePath);
                });

                stream.on('error', (error) => {
                    reject(error);
                });
            } catch (error) {
                reject(error);
            }
        });
    }

    generateHTMLReceipt(order: Order): string {
        const items = order.items.map(item => `
            <tr>
                <td>${item.productName || item.productId}</td>
                <td>${item.quantity}</td>
                <td>$${(item.price || 0).toFixed(2)}</td>
                <td>$${((item.price || 0) * item.quantity).toFixed(2)}</td>
            </tr>
        `).join('');

        const shippingAddress = order.shippingAddress ? `
            <div class="section">
                <h3>Shipping Address</h3>
                <p>
                    ${order.shippingAddress.fullName}<br>
                    ${order.shippingAddress.addressLine1}<br>
                    ${order.shippingAddress.addressLine2 ? order.shippingAddress.addressLine2 + '<br>' : ''}
                    ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
                    ${order.shippingAddress.country}
                </p>
            </div>
        ` : '';

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Order Receipt - ${order.orderId}</title>
                <style>
                    body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .section { margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
                    th { background-color: #f2f2f2; font-weight: bold; }
                    .totals { margin-top: 20px; text-align: right; }
                    .totals-row { display: flex; justify-content: flex-end; margin: 5px 0; }
                    .totals-label { width: 150px; text-align: right; margin-right: 20px; }
                    .totals-value { width: 100px; text-align: right; }
                    .grand-total { font-weight: bold; font-size: 1.2em; margin-top: 10px; padding-top: 10px; border-top: 2px solid #333; }
                    .footer { text-align: center; margin-top: 40px; color: #666; }
                    @media print {
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>ORDER RECEIPT</h1>
                    <p><strong>Order ID:</strong> ${order.orderId}</p>
                    <p><strong>Date:</strong> ${order.createdAt ? new Date(order.createdAt).toLocaleString() : new Date().toLocaleString()}</p>
                    <p><strong>Status:</strong> ${order.status}</p>
                </div>

                ${shippingAddress}

                <div class="section">
                    <h3>Order Items</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items}
                        </tbody>
                    </table>
                </div>

                <div class="totals">
                    <div class="totals-row">
                        <div class="totals-label">Subtotal:</div>
                        <div class="totals-value">$${order.subtotal.toFixed(2)}</div>
                    </div>
                    ${order.discount > 0 ? `
                    <div class="totals-row">
                        <div class="totals-label">Discount:</div>
                        <div class="totals-value">-$${order.discount.toFixed(2)}</div>
                    </div>
                    ` : ''}
                    <div class="totals-row">
                        <div class="totals-label">Tax:</div>
                        <div class="totals-value">$${order.tax.toFixed(2)}</div>
                    </div>
                    <div class="totals-row">
                        <div class="totals-label">Shipping:</div>
                        <div class="totals-value">$${order.shipping.toFixed(2)}</div>
                    </div>
                    <div class="totals-row grand-total">
                        <div class="totals-label">Total:</div>
                        <div class="totals-value">$${order.total.toFixed(2)}</div>
                    </div>
                </div>

                <div class="footer">
                    <p>Thank you for your purchase!</p>
                    <button class="no-print" onclick="window.print()">Print Receipt</button>
                </div>
            </body>
            </html>
        `;
    }
}

export default new ReceiptService();
