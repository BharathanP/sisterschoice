const test = require('node:test');
const assert = require('node:assert');
const http = require('http');

function makeRequest(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request('http://localhost:5000' + path, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data), headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, body: data, headers: res.headers });
        }
      });
    });
    req.on('error', reject);
    if (options.body) req.write(JSON.stringify(options.body));
    req.end();
  });
}

test('API Health Check', async () => {
  const res = await makeRequest('/api/v1/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
});

test('Settings: Return public settings without mail configuration', async () => {
  const res = await makeRequest('/api/v1/settings');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.settings);
  assert.strictEqual(res.body.settings.adminEmail, undefined);
  assert.strictEqual(res.body.settings.mailConfig, undefined);
});

test('Auth: Reject login with invalid credentials', async () => {
  const res = await makeRequest('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { email: 'admin@sisterschoice.com', password: 'WrongPassword' },
  });
  assert.strictEqual(res.status, 401);
  assert.strictEqual(res.body.success, false);
});

test('Auth: Successful customer login and receive JWT', async () => {
  const res = await makeRequest('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { email: 'customer@sisterschoice.com', password: 'Customer@12345' },
  });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.token);
  assert.strictEqual(res.body.user.email, 'customer@sisterschoice.com');
});

test('Products: List catalog with pagination & filters', async () => {
  const res = await makeRequest('/api/v1/products?limit=5');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.products.length <= 5);
  assert.ok(res.body.totalProducts > 0);
  assert.ok(res.body.totalProducts >= res.body.products.length);
});

test('Coupons: Validate WELCOME10 coupon logic', async () => {
  const res = await makeRequest('/api/v1/coupons/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { code: 'WELCOME10', orderAmount: 600 },
  });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.coupon.code, 'WELCOME10');
  assert.strictEqual(res.body.coupon.discountAmount, 60); // 10% of 600
});
