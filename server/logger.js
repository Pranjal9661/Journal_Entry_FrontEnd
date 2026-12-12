import pino from "pino";
import pinoHttp from "pino-http";
import pretty from "pino-pretty";


const isProd = process.env.NODE_Env === "production";
// Write every log line to the terminal AND to logs/app.log

// --------- Serializers decide exactly what each logged object looks like ----- 

const serializeErr = (err) => ({

type: err.type || err.name,
message: err.message || err.error?.description,
status: err.statusCode,
code: err.error?.code,
stack: 
    err.stack && !err.message?.startsWith("failed with status code")
    ? err.stack : undefined,
});

const serializeReq = (req) => ({

    id: req.id,
    method: req.method,
    url: req.url,
    ip: req.remoteAddress,
});

const serializeRes = (res) => ({ statusCode: res.statusCode});

const serializers = { err: serializeErr, req: serializeReq, res: serializeRes};


// --- Output: one readable line per log in development, JSON in production -----
const prettyOptions = {
    singleLine: true,               // each log stays on one line
    translateTime: "SYS:yyyy-mm-dd HH:MM:ss",    // 2026-12-10 09:13:43
    ignore: "pid,hostname,service",             // hide fields you don't need to read
};

const streams = isProd ? [
    { stream: process.stdout },
    { stream: pino.destination({ dest: "logs/app.log", mkdir: true, sync: false })  },
] :[
    // Terminal: coloured
    { stream: pretty({ ...prettyOptions, colorize: true})},
    // File: same readable lines, colour codes
    {
        stream: pretty({
            ...prettyOptions,
            colorize: false,
            destination: "logs/app.log",
            mkdir: true,
            append: true,
        }),
    },
];

export const logger = pino(
 {
    level: process.env.LOG_LEVEL || "info",
    base: { service: "journal-api"},
    timestamp: pino.stdTimeFunctions.isoTime,
    // Readable level names in the JSON used in production
    ...(isProd && {formatters: {level: (label) => ({level: label}) } }),
    serializers,
    // Never werite these values to the logs 
    redact: ["*.razorpay_signature","*.password","*.userPassword","*.authorization"],
 },
pino.multistream(streams)
);

// Logs every request automatically: method, URL, status code, time taken
export const httpLogger = pinoHttp({
    logger,
    serializers,
     customLogLevel: (req, res, err) => {
        if (err || res.statusCode >=500 ) return "error";
        if (res.statusCode >= 400 ) return "warn";
        return "info";
    },
});