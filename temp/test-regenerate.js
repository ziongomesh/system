const http = require('http');

const data = JSON.stringify({
  "cpf": "31231244123",
  "nome": "PEDRO DA SILVA",
  "dataNascimento": "29/01/2000, SALVADOR, BA",
  "categoria": "A", 
  "uf": "MT",
  "sexo": "F"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/cnhs/136',
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`statusCode: ${res.statusCode}`);
  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.write(data);
req.end();