export const ORDER_COMMANDS = {
  createOrder: 'create_order',
  findAllOrders: 'find_all_orders',
  findOneOrder: 'find_one_order',
  updateOrder: 'update_order',
  removeOrder: 'remove_order',
  changeOrderStatus: 'change_order_status',
  findAllByStatus: 'find_by_status',
} as const;

export const PRODUCT_COMMANDS = {
  createProduct: 'create_product',
  findAllProducts: 'find_all_products',
  findOneProduct: 'find_one_product',
  updateProduct: 'update_product',
  deleteProduct: 'delete_product',
  validateProduct: 'validate_product',
} as const;
