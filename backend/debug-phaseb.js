const base = 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(base + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  return { status: res.status, ok: res.ok, data };
}

(async () => {
  const customerEmail = process.env.CUSTOMER_EMAIL || 'customer@example.com';
  const customerPassword = process.env.CUSTOMER_PASSWORD || 'ChangeMe123!';
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running this debug script.');
  }

  const customer = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: customerEmail, password: customerPassword }),
  });

  const admin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });

  console.log('CUSTOMER_LOGIN', customer.status, JSON.stringify(customer.data));
  console.log('ADMIN_LOGIN', admin.status, JSON.stringify(admin.data));

  const customerToken = customer.data.token;
  const adminToken = admin.data.token;
  const categories = await request('/api/categories');
  const categoryId = categories.data?.data?.[0]?.id;
  console.log('CATEGORIES', categories.status, JSON.stringify(categories.data));

  if (!categoryId) {
    throw new Error('No category ID returned by /api/categories.');
  }

  const customerCreate = await request('/api/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ name: 'Blocked Product', categoryId, price: 25000 }),
  });
  console.log('CUSTOMER_CREATE', customerCreate.status, JSON.stringify(customerCreate.data));

  const createdProductPayload = {
    name: `NoryFix API Product ${Date.now()}`,
    slug: `noryfix-api-product-${Date.now()}`,
    sku: `NFT-${Date.now()}`,
    brand: 'NoryFix',
    categoryId,
    price: 25000,
    originalPrice: 28000,
    stock: 10,
    description: 'Test product for API validation',
    specifications: 'Display: 6.1\nBattery: 4000mAh',
    warranty: '12 months',
    shipping: 'Free shipping',
    returnPolicy: '14 days',
    isDeal: true,
    isFeatured: true,
    images: [{ url: 'https://example.com/test.jpg', sortOrder: 0 }],
  };

  const createRes = await request('/api/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify(createdProductPayload),
  });
  console.log('ADMIN_CREATE', createRes.status, JSON.stringify(createRes.data));

  const products = await request('/api/products');
  console.log('PUBLIC_PRODUCTS', products.status, JSON.stringify(products.data));

  const productId = createRes.data?.data?.id || products.data?.data?.[0]?.id;
  if (productId) {
    const detail = await request(`/api/products/${productId}`);
    console.log('PRODUCT_DETAIL', detail.status, JSON.stringify(detail.data));

    const update = await request(`/api/admin/products/${productId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ stock: 12, price: 27000 }),
    });
    console.log('ADMIN_UPDATE', update.status, JSON.stringify(update.data));

    const del = await request(`/api/admin/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log('ADMIN_DELETE', del.status, JSON.stringify(del.data));
  }
})();
