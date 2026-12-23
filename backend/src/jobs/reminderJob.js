import { Queue, Worker } from 'bullmq';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pool } from '../config/db.js';
import { createQueueRedisConnection } from '../config/redis.js';
import { localToday, SLOT_LABELS } from '../utils/validation.js';

export const REMINDER_QUEUE='sweety-daily-reminders';
export async function runReminders(now=new Date()) {
  const today=localToday(now);
  const {rows}=await pool.query(`SELECT u.id AS "userId",u.email,COUNT(r.id)::int AS "readingsCount",COALESCE(array_agg(r.slot) FILTER (WHERE r.slot IS NOT NULL),'{}') AS slots
    FROM users u LEFT JOIN readings r ON r.user_id=u.id AND r.reading_date=$1
    WHERE u.role='patient' GROUP BY u.id,u.email ORDER BY u.id`,[today]);
  const reminders=rows.filter(row=>row.readingsCount<4).map(row=>({userId:row.userId,email:row.email,readingsCount:row.readingsCount,missingSlots:SLOT_LABELS.filter(slot=>!row.slots.includes(slot))}));
  for(const reminder of reminders)console.log(JSON.stringify({event:'daily_glucose_reminder',date:today,...reminder}));
  return reminders;
}
export async function startReminderWorker(){
  if(!process.env.REDIS_URL){console.warn('[reminders] REDIS_URL is not configured; worker was not started.');return null;}
  const connection=createQueueRedisConnection();
  const queue=new Queue(REMINDER_QUEUE,{connection});
  const worker=new Worker(REMINDER_QUEUE,async()=>runReminders(),{connection});
  queue.on('error',error=>console.warn(`[reminders] Queue Redis error: ${error.message}`));
  worker.on('failed',(job,error)=>console.error(JSON.stringify({event:'reminder_job_failed',jobId:job?.id,error:error.message})));
  worker.on('error',error=>console.warn(`[reminders] Worker Redis error: ${error.message}`));
  try {
    await queue.add('daily-patient-reminder',{}, {repeat:{pattern:'0 20 * * *',tz:process.env.TZ||'UTC'},removeOnComplete:20,removeOnFail:50});
    console.log(JSON.stringify({event:'reminder_worker_ready',queue:REMINDER_QUEUE,cron:'0 20 * * *',timezone:process.env.TZ||'UTC'}));
    return {queue,worker,connection};
  } catch(error) {
    console.warn(`[reminders] Redis is unavailable; worker was not started: ${error.message}`);
    await worker.close().catch(()=>{});await queue.close().catch(()=>{});connection.disconnect();return null;
  }
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await startReminderWorker();
