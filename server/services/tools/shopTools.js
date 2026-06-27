const { tool } = require('@langchain/core/tools');
const { z }=require('zod');
const { getDB } = require('../config/db');

async function checkOrderStatusFunction({ orderId }) {
    try {
        const db = getDB();
        const order = await db.collection('orders').findOne({ orderId });
        if (!order) {
            return 'no order found with id ${orderId}.';
        }
        const itemList = order.itemList.map((item) =>
'${item.quantity}* ${item.name}')
        .join(', ');
        return (
            'Order ${order.orderId} contains: ${itemList}. ' +
            'current status: ${order.status}.'
        );
    } catch (err) {
        return 'could not look up order ${orderId} ${err.message}';
    }
}
const checkOrderStatusTool = tool(checkOrderStatusFunction,{
        name:'check_order_status',
        description:'look up the status of a customer order id.'+
        'Use this when the customer asks about their order.',
        schema:z.object({
            orderId:z
            .string()
            .describe('the order is to look up,for example ORD-1001'),
        }),
    });
    module.exports={checkOrderStatusTool};