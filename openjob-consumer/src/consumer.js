// Program consumer: memproses message lamaran baru dari RabbitMQ secara
// asynchronous, lalu mengirim email notifikasi ke pemilik lowongan.
import 'dotenv/config';
import pool from './config/db.js';
import createMailer from './config/mailer.js';
import { connectRabbitMQ, APPLICATION_QUEUE } from './config/rabbitmq.js';

const mailer = createMailer();

// Mencari data lamaran, pelamar, dan pemilik lowongan (job owner) dari database.
// Pemilik lowongan adalah user yang membuat job; bila kosong, pemilik perusahaan.
const getNotificationData = async (applicationId) => {
  const result = await pool.query(
    `SELECT a.id, a.created_at,
            applicant.name AS applicant_name, applicant.email AS applicant_email,
            j.title AS job_title, c.name AS company_name,
            owner.name AS owner_name, owner.email AS owner_email
     FROM applications a
     JOIN users applicant ON applicant.id = a.user_id
     JOIN jobs j ON j.id = a.job_id
     JOIN companies c ON c.id = j.company_id
     JOIN users owner ON owner.id = COALESCE(j.owner, c.owner)
     WHERE a.id = $1`,
    [applicationId],
  );
  return result.rows[0];
};

const formatDate = (date) => new Date(date).toLocaleString('id-ID', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const sendNotification = async (data) => {
  const appliedAt = formatDate(data.created_at);

  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.MAIL_USER || 'no-reply@openjob.local',
    to: data.owner_email,
    subject: `Lamaran baru untuk lowongan "${data.job_title}"`,
    text: [
      `Halo ${data.owner_name},`,
      '',
      `Ada kandidat baru yang melamar lowongan "${data.job_title}" di ${data.company_name}.`,
      '',
      `Nama pelamar   : ${data.applicant_name}`,
      `Email pelamar  : ${data.applicant_email}`,
      `Tanggal lamaran: ${appliedAt}`,
      '',
      'Salam,',
      'OpenJob',
    ].join('\n'),
    html: `
      <p>Halo ${escapeHtml(data.owner_name)},</p>
      <p>Ada kandidat baru yang melamar lowongan <strong>${escapeHtml(data.job_title)}</strong>
         di ${escapeHtml(data.company_name)}.</p>
      <table cellpadding="4">
        <tr><td>Nama pelamar</td><td><strong>${escapeHtml(data.applicant_name)}</strong></td></tr>
        <tr><td>Email pelamar</td><td>${escapeHtml(data.applicant_email)}</td></tr>
        <tr><td>Tanggal lamaran</td><td>${escapeHtml(appliedAt)}</td></tr>
      </table>
      <p>Salam,<br>OpenJob</p>`,
  });
};

const handleMessage = async (channel, message) => {
  try {
    const { application_id: applicationId } = JSON.parse(message.content.toString());
    const data = await getNotificationData(applicationId);

    if (!data) {
      console.warn(`[consumer] lamaran ${applicationId} atau pemilik lowongan tidak ditemukan, dilewati`);
    } else {
      await sendNotification(data);
      console.log(`[consumer] notifikasi lamaran ${applicationId} dikirim ke ${data.owner_email}`);
    }
    channel.ack(message);
  } catch (error) {
    console.error('[consumer] gagal memproses message:', error.message);
    // Tidak di-requeue agar message bermasalah tidak berulang tanpa henti.
    channel.nack(message, false, false);
  }
};

const start = async () => {
  const connection = await connectRabbitMQ();
  const channel = await connection.createChannel();
  await channel.assertQueue(APPLICATION_QUEUE, { durable: true });
  await channel.prefetch(1);

  console.log(`[consumer] menunggu message pada queue "${APPLICATION_QUEUE}"...`);
  await channel.consume(APPLICATION_QUEUE, (message) => {
    if (message) handleMessage(channel, message);
  });

  const shutdown = async () => {
    await channel.close().catch(() => {});
    await connection.close().catch(() => {});
    await pool.end();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((error) => {
  console.error('[consumer] gagal dijalankan:', error.message);
  process.exit(1);
});
