export const logger = {
  info: (message: string, meta?: unknown) => {
    const timestamp = new Date().toISOString();
    if (meta !== undefined) {
      console.log(`[${timestamp}] INFO: ${message}`, meta);
    } else {
      console.log(`[${timestamp}] INFO: ${message}`);
    }
  },
  warn: (message: string, meta?: unknown) => {
    const timestamp = new Date().toISOString();
    if (meta !== undefined) {
      console.warn(`[${timestamp}] WARN: ${message}`, meta);
    } else {
      console.warn(`[${timestamp}] WARN: ${message}`);
    }
  },
  error: (message: string, meta?: unknown) => {
    const timestamp = new Date().toISOString();
    if (meta !== undefined) {
      console.error(`[${timestamp}] ERROR: ${message}`, meta);
    } else {
      console.error(`[${timestamp}] ERROR: ${message}`);
    }
  },
};
