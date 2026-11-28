import nodemailer from 'nodemailer';

/**
 * Kredensial email dibaca dari environment variable
 * MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASSWORD.
 */
const createMailer = () => {
  const port = Number(process.env.MAIL_PORT) || 587;
  const auth = process.env.MAIL_USER
    ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASSWORD }
    : undefined;

  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port,
    secure: port === 465,
    auth,
  });
};

export default createMailer;
