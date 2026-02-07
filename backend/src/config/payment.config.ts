export const PAYMENT_CONFIG = {
    // IP o URL de tu servidor para recibir Webhooks (Notificaciones de pago)
    // Cuando despliegues, aquí pondrás tu dominio real
    GATEWAY_WEBHOOK_URL: 'http://192.168.20.25:3000/api/payments/webhook',

    // Cambia esto cuando tengas las llaves reales
    GATEWAY_PUBLIC_KEY: 'pk_test_placeholder',
    GATEWAY_SECRET_KEY: 'sk_test_placeholder',

    CURRENCY: 'COP', // Pesos Colombianos (o USD)
    TRIAL_DAYS: 30,
};