/**
 * Logger Configuration using Winston
 */
import winston from "winston";
import config from "./index";
const logger = winston.createLogger({
    level: config.logging.level,
    format: winston.format.combine(winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), winston.format.errors({ stack: true }), config.logging.format === "json"
        ? winston.format.json()
        : winston.format.simple()),
    defaultMeta: { service: config.serviceName },
    transports: [
        new winston.transports.Console({
            format: winston.format.combine(winston.format.colorize(), winston.format.printf(({ level, message, timestamp, ...meta }) => `${timestamp} [${level}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ""}`)),
        }),
        new winston.transports.File({
            filename: "logs/error.log",
            level: "error",
            maxsize: 10485760, // 10MB
            maxFiles: 5,
        }),
        new winston.transports.File({
            filename: "logs/combined.log",
            maxsize: 10485760,
            maxFiles: 5,
        }),
    ],
});
export default logger;
//# sourceMappingURL=logger.js.map