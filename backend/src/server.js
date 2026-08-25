import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import { syncModels } from './models/index.js';

const start = async () => {
  try {
    await connectDB();
    await syncModels();

    app.listen(env.port, '0.0.0.0', () => {
      console.log(`NextNaukri backend running on port ${env.port} (${env.nodeEnv})`);
      console.log('API base: /api/v1');
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
