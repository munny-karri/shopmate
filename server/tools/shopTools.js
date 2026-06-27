// Minimal stub tool for agentServices to prevent MODULE_NOT_FOUND on startup
// Exports checkOrderStatusTool used by ../services/agentServices

const checkOrderStatusTool = {
  name: 'checkOrderStatus',
  description: 'Check order status by orderId',
  // simple run function; real implementation can query DB or external API
  run: async ({ orderId }) => {
    if (!orderId) return 'No orderId provided';
    // Placeholder response
    return `Order ${orderId}: status unknown (stub)`;
  },
};

module.exports = { checkOrderStatusTool };