module.exports = {
  apps: [
    {
      name: 'realsocial-backend',
      cwd: './backend',
      script: 'src/server.js',
      watch: true,
      env: {
        NODE_ENV: 'development',
        PORT: 5002
      }
    },
    {
      name: 'realsocial-frontend',
      cwd: './web',
      script: 'node_modules/next/dist/bin/next',
      args: 'dev --webpack -p 3000',
      watch: false, // Next.js handles its own hot-reloading
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      }
    }
  ]
};

