const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./server/initDb');
const routes = require('./server/routes');

initDb();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', routes);

// Serve built frontend in production
const clientDist = path.join(__dirname, 'client/dist');
const fs = require('fs');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*path}', (_, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🌿 Canopy server running on http://localhost:${PORT}`));
