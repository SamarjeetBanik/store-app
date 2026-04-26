const express     = require('express');
const mongoose    = require('mongoose');
const cors        = require('cors');
const dotenv      = require('dotenv');
const path        = require('path');
const swaggerUi   = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

// Load variables from .env into process.env
dotenv.config();

const app = express();

// --- Middleware ---
// cors()        : allows the frontend (running on a different port) to call this API
// express.json(): parses incoming JSON request bodies so we can read req.body
app.use(cors());
app.use(express.json());

// --- Serve frontend static files ---
// Express will serve index.html and all CSS/JS from the frontend folder
// when the browser visits http://localhost:5000
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// --- Routes ---
// All authentication endpoints  → /api/auth/...
// All product endpoints         → /api/products/...
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));

// --- Swagger UI ---
// Interactive API docs available at /api/docs
// No auth required to view the docs page itself.
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --- Connect to MongoDB, then start the server ---
// We only start listening for requests AFTER a successful DB connection
// so we never serve traffic against an unavailable database.
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🌐 Open the app at:  http://localhost:${PORT}/index.html`);
      console.log(`📚 API docs at:      http://localhost:${PORT}/api/docs`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
