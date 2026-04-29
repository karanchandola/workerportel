async function run() {
  try {
    console.log('GET /api/dev/test-category-requests');
    let res = await fetch('http://localhost:3000/api/dev/test-category-requests');
    let json = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(json));
    console.log('category requests:', JSON.stringify(json.requests?.length));

    console.log('GET /api/dev/test-worker-verifications');
    res = await fetch('http://localhost:3000/api/dev/test-worker-verifications');
    json = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(json));
    console.log('worker verifications rows:', JSON.stringify(json.rows?.length));

    console.log('GET /api/dev/test-requests');
    res = await fetch('http://localhost:3000/api/dev/test-requests');
    json = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(json));
    console.log('test request id:', json.request?._id);

    console.log('All dev endpoints responded correctly.');
    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(2);
  }
}

run();
