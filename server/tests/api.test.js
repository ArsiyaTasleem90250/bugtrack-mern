const test = require('node:test');
const assert = require('node:assert/strict');

const BASE = 'http://localhost:5000/api';
let bugId;

async function request(path, method = 'GET', body) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  return {
    status: response.status,
    data: await response.json(),
  };
}

test('BugTrack API integration tests', async (t) => {
  const title = `Test bug ${Date.now()}`;

  try {
    await t.test('Health check', async () => {
      const res = await request('/health');
      assert.equal(res.status, 200);
    });

    await t.test('Create valid bug', async () => {
      const res = await request('/bugs', 'POST', {
        title,
        description: 'Automated testing',
        priority: 'High',
        severity: 'Major',
        status: 'Open',
      });

      assert.equal(res.status, 201);
      bugId = res.data._id;
      assert.ok(bugId);
    });

    await t.test('Get all bugs', async () => {
      const res = await request('/bugs');
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data));
    });

    await t.test('Get single bug', async () => {
      const res = await request(`/bugs/${bugId}`);
      assert.equal(res.status, 200);
      assert.equal(res.data.title, title);
    });

    await t.test('Update bug status', async () => {
      const res = await request(`/bugs/${bugId}`, 'PATCH', {
        status: 'Resolved',
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.status, 'Resolved');
    });

    await t.test('Search bugs', async () => {
      const res = await request(`/bugs?search=${encodeURIComponent(title)}`);
      assert.equal(res.status, 200);
      assert.ok(res.data.some(bug => bug._id === bugId));
    });

    await t.test('Filter by status', async () => {
      const res = await request('/bugs?status=Resolved');
      assert.equal(res.status, 200);
      assert.ok(res.data.some(bug => bug._id === bugId));
      assert.ok(res.data.every(bug => bug.status === 'Resolved'));
    });

    await t.test('Filter by priority', async () => {
      const res = await request('/bugs?priority=High');
      assert.equal(res.status, 200);
      assert.ok(res.data.every(bug => bug.priority === 'High'));
    });

    await t.test('Reject missing required fields', async () => {
      const res = await request('/bugs', 'POST', {});
      assert.equal(res.status, 400);
    });

    await t.test('Reject invalid priority', async () => {
      const res = await request('/bugs', 'POST', {
        title: 'Invalid test',
        description: 'Testing validation',
        priority: 'Wrong',
      });
      assert.equal(res.status, 400);
    });

    await t.test('Reject invalid ID', async () => {
      const res = await request('/bugs/invalid-id');
      assert.equal(res.status, 400);
    });

    await t.test('Delete bug', async () => {
      const res = await request(`/bugs/${bugId}`, 'DELETE');
      assert.equal(res.status, 200);
    });

    await t.test('Deleted bug returns 404', async () => {
      const res = await request(`/bugs/${bugId}`);
      assert.equal(res.status, 404);
    });

  } finally {
    if (bugId) {
      await request(`/bugs/${bugId}`, 'DELETE');
    }
  }
});