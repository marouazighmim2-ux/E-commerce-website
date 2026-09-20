const base = 'http://localhost:5000';

async function request(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data };
}

(async () => {
  const customerEmail = process.env.CUSTOMER_EMAIL || 'customer@example.com';
  const customerPassword = process.env.CUSTOMER_PASSWORD || 'ChangeMe123!';
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running this debug script.');
  }

  const customerLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: customerEmail, password: customerPassword }),
  });
  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  const customerToken = customerLogin.data.token;
  const adminToken = adminLogin.data.token;
  const categories = await request('/api/categories');
  const categoryId = categories.data.data[0].id;

  const product = await request('/api/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: `Phase C Product ${Date.now()}`,
      slug: `phase-c-product-${Date.now()}`,
      categoryId,
      price: 350000,
      stock: 3,
    }),
  });
  const productId = product.data.data.id;

  const order = await request('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({
      items: [{ productId, quantity: 1 }],
      customerName: 'Customer Test',
      phone: '0550000000',
      email: 'customer@test.com',
      deliveryMethod: 'Delivery',
      paymentMethod: 'Cash on Delivery',
      wilaya: 'Setif',
      commune: 'El Eulma',
      address: 'Example address',
      notes: '',
    }),
  });
  console.log('ORDER_CREATE', order.status, JSON.stringify(order.data));

  const orders = await request('/api/orders', {
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  console.log('CUSTOMER_ORDERS', orders.status, JSON.stringify(orders.data));

  const insufficient = await request('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({
      items: [{ productId, quantity: 5 }],
      customerName: 'Customer Test',
      phone: '0550000000',
      email: 'customer@test.com',
      deliveryMethod: 'Store pickup',
      paymentMethod: 'Cash on Delivery',
      storeName: 'NoryFix El Eulma',
    }),
  });
  console.log('INSUFFICIENT_STOCK', insufficient.status, JSON.stringify(insufficient.data));

  const deleted = await request(`/api/admin/products/${productId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log('CLEANUP_PRODUCT', deleted.status, JSON.stringify(deleted.data));
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
