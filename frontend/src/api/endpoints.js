export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  UPDATE_PROFILE: '/auth/profile',

  // Dashboard
  DASHBOARD_STATS: '/dashboard/stats',
  DASHBOARD_CHARTS: '/dashboard/charts',
  DASHBOARD_ACTIVITY: '/dashboard/recent-activity',

  // Products
  PRODUCTS: '/products',
  PRODUCTS_LOW_STOCK: '/products/low-stock',
  PRODUCTS_BULK_DELETE: '/products/bulk-delete',

  // Categories & Suppliers
  CATEGORIES: '/categories',
  SUPPLIERS: '/suppliers',

  // Logistics
  INCOMING_GOODS: '/incoming-goods',
  OUTGOING_GOODS: '/outgoing-goods',

  // Transactions
  TRANSACTIONS: '/transactions',
  TRANSACTIONS_EXPORT_CSV: '/transactions/export/csv',

  // Users
  USERS: '/users',
};
