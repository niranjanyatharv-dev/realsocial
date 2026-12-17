module.exports = {
  apps: [
    {
      name: 'realsocial-backend',
      cwd: './backend',
      script: 'src/server.js',
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: 5002
      }
    },
    {
      name: 'realsocial-frontend',
      cwd: './web',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};
