import { Resend } from 'resend';
import type { Order, OrderItem } from '@/lib/types';

// Check for the API key at the module level and log a clear warning if it's missing.
if (!process.env.RESEND_API_KEY) {
    console.warn(
        '***********************************************************************************\n' +
        '*** WARNING: RESEND_API_KEY is not set in your environment variables.           ***\n' +
        '*** Email notifications will be skipped.                                        ***\n' +
        '*** To enable emails, add RESEND_API_KEY to your .env file and restart the server. ***\n' +
        '***********************************************************************************'
    );
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const fromEmail = 'Farm2Mart <onboarding@resend.dev>';
const adminEmail = 'abudha592@gmail.com';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'NPR',
    }).format(amount).replace('NPR', 'Rs');
};

const generateOrderTable = (order: Order) => `
    <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
        <thead>
            <tr>
                <th style="border-bottom: 1px solid #ddd; padding: 12px; text-align: left;">Item</th>
                <th style="border-bottom: 1px solid #ddd; padding: 12px; text-align: right;">Quantity</th>
                <th style="border-bottom: 1px solid #ddd; padding: 12px; text-align: right;">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            ${order.items.map((item: OrderItem) => `
                <tr>
                    <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.name}</td>
                    <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${item.quantity}kg</td>
                    <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(item.price * item.quantity)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    <div style="text-align: right; margin-top: 20px; padding-right: 10px;">
        <p style="margin: 5px 0;"><strong>Subtotal:</strong> ${formatCurrency(order.subtotal)}</p>
        <p style="margin: 5px 0;"><strong>Delivery Fee:</strong> ${formatCurrency(order.deliveryFee)}</p>
        <p style="margin: 10px 0; font-size: 1.2em;"><strong>Total:</strong> ${formatCurrency(order.total)}</p>
    </div>
`;

export const sendAdminNewOrderNotification = async (order: Order): Promise<'sent' | 'failed' | 'skipped'> => {
    if (!resend) {
        // The warning at the top of the file will have already notified the developer.
        return 'skipped';
    }
    
    try {
        const payload = {
            from: fromEmail,
            to: adminEmail,
            subject: `New Order Received from Farm2Mart: #${order.id}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; color: #333;">
                    <h1 style="color: #111;">New Order Received: #${order.id}</h1>
                    
                    <h2 style="border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 20px;">Customer Details</h2>
                    <table style="width: 100%; text-align: left; border-collapse: collapse; margin-top: 10px;">
                        <tr><th style="padding: 5px 10px 5px 0; vertical-align: top;">Name:</th><td style="padding: 5px 0;">${order.customerName}</td></tr>
                        <tr><th style="padding: 5px 10px 5px 0; vertical-align: top;">Email:</th><td style="padding: 5px 0;">${order.customerEmail || 'Not provided'}</td></tr>
                        <tr><th style="padding: 5px 10px 5px 0; vertical-align: top;">Contact:</th><td style="padding: 5px 0;">${order.customerContact || 'Not provided'}</td></tr>
                    </table>

                    <h2 style="border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 30px;">Order Summary</h2>
                    ${generateOrderTable(order)}
                    
                    <h2 style="border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 30px;">Delivery Information</h2>
                    <p><strong>Address:</strong> ${order.deliveryAddress}</p>
                    <p><strong>Scheduled For:</strong> ${new Date(order.deliverySchedule).toLocaleString()}</p>
                </div>
            `,
        };

        await resend.emails.send(payload);
        console.log(`Admin notification email sent successfully to ${adminEmail}`);
        return 'sent';
    } catch (error) {
        console.error(`Error sending admin notification email:`, error);
        return 'failed';
    }
};

export const sendCustomerOrderConfirmation = async (order: Order): Promise<'sent' | 'failed' | 'skipped'> => {
    if (!resend) {
        // The warning at the top of the file will have already notified the developer.
        return 'skipped';
    }
    if (!order.customerEmail) {
        console.warn(`Customer email not found for order #${order.id}. Skipping customer confirmation email.`);
        return 'skipped';
    }

    try {
        const payload = {
            from: fromEmail,
            to: order.customerEmail,
            subject: `Your Farm2Mart Order is Confirmed: #${order.id}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; color: #333;">
                    <h1 style="color: #111;">Thanks for your order, ${order.customerName}!</h1>
                    <p>We've received your order #${order.id} and are getting it ready for you. Here is a summary of your purchase:</p>

                    <h2 style="border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 30px;">Order Summary</h2>
                    ${generateOrderTable(order)}

                    <h2 style="border-bottom: 2px solid #eee; padding-bottom: 10px; margin-top: 30px;">Delivery Details</h2>
                    <p><strong>Delivery Address:</strong> ${order.deliveryAddress}</p>
                    <p><strong>Scheduled For:</strong> ${new Date(order.deliverySchedule).toLocaleString()}</p>
                    <p>You will receive another notification when your order is out for delivery.</p>
                    <br/>
                    <p>Thank you for shopping with Farm2Mart!</p>
                </div>
            `,
        };
        await resend.emails.send(payload);
        console.log(`Customer confirmation email sent successfully to ${order.customerEmail}`);
        return 'sent';
    } catch(error) {
        console.error(`Error sending customer confirmation email for order #${order.id}:`, error);
        return 'failed';
    }
}
