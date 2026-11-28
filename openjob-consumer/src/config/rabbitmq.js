import amqp from 'amqplib';

export const APPLICATION_QUEUE = 'application:created';

/**
 * Koneksi RabbitMQ dibaca dari environment variable
 * RABBITMQ_HOST, RABBITMQ_PORT, RABBITMQ_USER, RABBITMQ_PASSWORD
 * (atau AMQP_URL bila diisi).
 */
export const connectRabbitMQ = () => {
  if (process.env.AMQP_URL) {
    return amqp.connect(process.env.AMQP_URL);
  }

  return amqp.connect({
    protocol: 'amqp',
    hostname: process.env.RABBITMQ_HOST || 'localhost',
    port: Number(process.env.RABBITMQ_PORT) || 5672,
    username: process.env.RABBITMQ_USER || 'guest',
    password: process.env.RABBITMQ_PASSWORD || 'guest',
  });
};
