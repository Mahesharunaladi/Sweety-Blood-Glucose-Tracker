import { initializeDatabase, pool } from '../config/db.js';
import { runReminders } from './reminderJob.js';
try { await initializeDatabase();const reminders=await runReminders();console.log(JSON.stringify({event:'reminder_run_complete',notifiedCount:reminders.length})); }
catch(error){console.error('Reminder run failed:',error.message);process.exitCode=1;}
finally{await pool.end();}
