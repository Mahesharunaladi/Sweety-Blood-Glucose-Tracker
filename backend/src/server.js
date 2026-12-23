import app from './app.js';
import { initializeDatabase } from './config/db.js';
const port = process.env.PORT || 4000;
initializeDatabase().then(() => app.listen(port, () => console.log(`Sweety API listening on ${port}`))).catch(error => { console.error('Database startup failed:', error); process.exit(1); });
