module.exports = {
  apps: [
    {
      name: "chordmaster-app",
      script: "static-server.js",
      cwd: "C:\\Users\\bryan\\aibry\\projects\\aibry-chordmaster-ui",
      env: {
        NODE_ENV: "production",
        HOST: "0.0.0.0",
        PORT: 3200
      }
    },
    {
      name: "chordmaster-api",
      script: "server.js",
      cwd: "C:\\Users\\bryan\\aibry\\projects\\aibry-chordmaster-api",
      env: {
        NODE_ENV: "production",
        PORT: 3002
      }
    }
  ]
};
