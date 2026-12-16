// Logs an actions in the browser console and sends it to the server's log file.
// Nver pass passwords, journal text, or Payment details in 'data',

export function logEvent(event, data = {} , level = "info") {
    const method = level === "error" ? "error": level === "warn" ? "warn" : "log";
    console[method](`[${level}] ${event}`, data);

    try{
        fetch(`${API}/api/log`, {
            method: "POST",
            headers: { "Content-Type" : "application/json"},
            body: JSON.stringify({ level, event , data}),
            keepalive: true,
        }).catch(() => {});
    }
    catch{
        
    }
}