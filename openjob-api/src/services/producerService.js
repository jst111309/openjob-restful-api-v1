import { connectRabbitMQ, APPLICATION_QUEUE } from '../config/rabbitmq.js';

let channelPromise = null;

const getChannel = () => {
  if (!channelPromise) {
    channelPromise = (async () => {
      const connection = await connectRabbitMQ();
      const reset = () => { channelPromise = null; };
      connection.on('close', reset);
      connection.on('error', (error) => console.error('[rabbitmq]', error.message));

      const channel = await connection.createChannel();
      await channel.assertQueue(APPLICATION_QUEUE, { durable: true });
      return channel;
    })().catch((error) => {
      channelPromise = null;
      throw error;
    });
  }
  return channelPromise;
};

/**
 * Mengirim message ke RabbitMQ saat kandidat membuat lamaran.
 * Payload hanya berisi application_id.
 */
export const publishApplicationCreated = async (applicationId) => {
  try {
    const channel = await getChannel();
    const payload = JSON.stringify({ application_id: applicationId });
    channel.sendToQueue(APPLICATION_QUEUE, Buffer.from(payload), { persistent: true });
  } catch (error) {
    // Kegagalan message broker tidak boleh menggagalkan proses lamaran.
    console.error('[rabbitmq] gagal mengirim message:', error.message);
  }
};
