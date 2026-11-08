 require('dotenv').config();
//require('dotenv').config({path: __dirname + '/.env'});

const { once } = require('events');
const app = require('./app');
 
const PORT = process.env.PORT || 3009;
 
// app.listen() creates the HTTP server and returns it. once() turns its
// 'listening' event into a Promise; if 'error' fires first (e.g. the
// port is already in use), the Promise rejects and catch runs.
async function startServer() {
  try {
    const server = app.listen(PORT);
    await once(server, 'listening');
    console.log(`Pet Vet Care running on http://localhost:${PORT}`);
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}
 
startServer();