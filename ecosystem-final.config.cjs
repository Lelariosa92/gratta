module.exports = {
  apps: [
    {
      name: 'grattavinci-server',
      script: 'final-server.cjs',
      cwd: '/home/user/webapp',
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      },
      watch: false,
      instances: 1,
      exec_mode: 'fork',
      restart_delay: 1000,
      max_restarts: 10,
      autorestart: true,
      log_file: '/tmp/grattavinci-server.log',
      out_file: '/tmp/grattavinci-server-out.log',
      error_file: '/tmp/grattavinci-server-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
}