fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'customer@test.com',
    password: 'Customer123!',
    fullName: 'Customer Test'
  })
})
  .then(async (res) => {
    const text = await res.text();
    console.log('STATUS', res.status);
    console.log(text);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
