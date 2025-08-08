module.exports = {
  apps: [{
    name: 'cnh-system',
    script: 'npm',
    args: 'start',
    cwd: process.cwd(),
    env: {
      NODE_ENV: 'production',
      SERVER_PORT: '5000',
      SERVER_HOST: '0.0.0.0',
      DOMAIN_URL: 'https://painel.datasistemas.info',
      QR_BASE_URL: 'http://qrcode-certificadodigital-vio.info/',
      DB_TYPE: 'mysql',
      DB_HOSTNAME: 'localhost',
      DB_USER: 'ventura',
      DB_PASSWORD: 'Al061176aa!@@',
      DB_DATABASE: 'cnh',
      DB_PORT: '3306',
      DB_SSL: 'false'
    },
    env_production: {
      NODE_ENV: 'production',
      SERVER_PORT: '5000',
      SERVER_HOST: '0.0.0.0'
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    restart_delay: 1000,
    max_restarts: 10,
    min_uptime: '10s',
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true
  }]
};