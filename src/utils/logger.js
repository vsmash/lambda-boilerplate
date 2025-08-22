const IS_LOCAL = process.env.AWS_LAMBDA_FUNCTION_NAME === undefined;

class Logger {
    constructor() {
        this.isLocal = IS_LOCAL;
        this.logs = [];
    }
    _formatMessage(level, args) {
        const timestamp = new Date().toISOString();
        const formattedArgs = args.map(arg => {
            if (arg instanceof Error) {
                return arg.stack || arg.message;
            }
            return typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg);
        });
        return {
            timestamp,
            level: level.toUpperCase(),
            message: formattedArgs.join(' ')
        };
    }
    _addLog(level, ...args) {
        const logEntry = this._formatMessage(level, args);
        this.logs.push(logEntry);
        const consoleMessage = `[${logEntry.timestamp}] ${logEntry.level}: ${logEntry.message}`;
        switch (level) {
            case 'error':
                console.error(consoleMessage);
                break;
            case 'warn':
                console.warn(consoleMessage);
                break;
            case 'info':
            case 'log':
            default:
                console.log(consoleMessage);
                break;
        }
    }
    log(...args) {
        this._addLog('log', ...args);
    }
    error(...args) {
        this._addLog('error', ...args);
    }
    info(...args) {
        this._addLog('info', ...args);
    }
    warn(...args) {
        this._addLog('warn', ...args);
    }
    getLogs() {
        return this.logs;
    }
    clearLogs() {
        this.logs = [];
    }
}

module.exports = new Logger();
