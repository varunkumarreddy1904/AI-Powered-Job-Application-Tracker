/**
 * Server Entry Point
 * 
 * Runs pending database migrations and then starts the Express HTTP server.
 * This file is the main entry point for `npm start` / `npm run dev`.
 */

require('dotenv').config();
const app = require('./src/app');
const db = require('./src/config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Verify database connection
    await db.raw('SELECT 1');
    console.log('✅ Database connected successfully');

    // Run any pending migrations
    const [batch, migrations] = await db.migrate.latest();
    if (migrations.length > 0) {
      console.log(`✅ Ran ${migrations.length} migration(s) in batch ${batch}`);
    } else {
      console.log('✅ Database is up to date (no pending migrations)');
    }

    // Start the HTTP server
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on http://localhost:${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
      console.log(`🏥 Health check: http://localhost:${PORT}/api/health\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
