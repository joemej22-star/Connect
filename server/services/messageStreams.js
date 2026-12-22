const connections = new Map();
const MAX_STREAMS = 5;
const MAX_LIFETIME = 50_000;
const HEARTBEAT_MS = 15_000;

export const openMessageStream = (req, res) => {
    const auth = req.messageAuth;
    if (!auth?.userId) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const userId = auth.userId;
    if (req.params?.userId && req.params.userId !== userId) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (!Number.isFinite(auth.expiresAt) || auth.expiresAt <= Date.now()) {
        return res.status(401).json({ success: false, message: 'Session expired' });
    }

    const existing = connections.get(userId) || new Set();
    if (existing.size >= MAX_STREAMS) {
        return res.status(429).json({ success: false, message: 'Too many live connections' });
    }

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let closed = false;
    let heartbeat;
    let expiry;
    const entry = {
        response: res,
        expiresAt: auth.expiresAt,
        close: () => {
            cleanup();
            if (!res.writableEnded && !res.destroyed) res.end();
        }
    };

    function cleanup() {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        clearTimeout(expiry);
        existing.delete(entry);
        if (existing.size === 0) connections.delete(userId);
    }

    existing.add(entry);
    connections.set(userId, existing);
    res.on('close', cleanup);
    res.on('error', cleanup);

    res.write(': connected\n\n');
    heartbeat = setInterval(() => {
        if (closed || res.destroyed || res.writableEnded) {
            cleanup();
            return;
        }
        if (!res.write(': heartbeat\n\n')) entry.close();
    }, HEARTBEAT_MS);

    expiry = setTimeout(entry.close, Math.min(
        MAX_LIFETIME,
        Math.max(1, auth.expiresAt - Date.now())
    ));
};

export function publishMessage(recipientId, message) {
    const recipients = connections.get(recipientId);
    if (!recipients || !message || message.to_user_id !== recipientId) return 0;

    const event = 'data: ' + JSON.stringify(message) + '\n\n';
    let delivered = 0;

    for (const entry of [...recipients]) {
        const res = entry.response;
        if (entry.expiresAt <= Date.now() || res.destroyed || res.writableEnded) {
            entry.close();
            continue;
        }
        try {
            const writable = res.write(event);
            delivered++;
            if (!writable) entry.close();
        } catch {
            entry.close();
        }
    }

    return delivered;
}
