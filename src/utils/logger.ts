type Level = 'INFO' | 'WARN' | 'ERROR';

function write(level: Level, message: string, details?: unknown): void {
  const prefix = `[${new Date().toISOString()}] [${level}]`;
  if (details === undefined) {
    console.log(`${prefix} ${message}`);
    return;
  }
  console.log(`${prefix} ${message}`, details);
}

export const logger = {
  info: (message: string, details?: unknown) => write('INFO', message, details),
  warn: (message: string, details?: unknown) => write('WARN', message, details),
  error: (message: string, details?: unknown) => write('ERROR', message, details),
};
