const fs = require('fs');
const path = require('path');

const logToFile = (message) => {
  const logDir = path.join(__dirname, '../logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
  }
  const logFile = path.join(logDir, 'activity.json');
  
  const logEntry = {
    timestamp: new Date(),
    message,
  };

  fs.appendFile(logFile, JSON.stringify(logEntry) + '
', (err) => {
    if (err) console.error('Error writing to log file', err);
  });
};

module.exports = { logToFile };