import { createApp } from './app.js';
import { config } from './lib/config.js';

createApp().listen(config.port, '0.0.0.0', () => {
  console.log(`S3KITA API berjalan pada port ${config.port}`);
});
