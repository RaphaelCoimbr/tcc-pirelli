const http = require('http');

const data = JSON.stringify({
  machine_id: 2,
  type: "Superaquecimento",
  severity: "critical",
  message: "Temperatura da Prensa 02 excedeu 120°C!"
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/alerts',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.write(data);
req.end();
