export async function readMessageStream(response, onMessage, signal) {
    if (!response.ok || !response.headers.get('content-type')?.includes('text/event-stream') || !response.body) {
        throw new Error('Live-message connection unavailable');
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    try {
        while (!signal.aborted) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            if (buffer.length > 1_000_000) throw new Error('Live-message buffer exceeded');
            let separator;
            while ((separator = buffer.match(/\r?\n\r?\n/))) {
                const block = buffer.slice(0, separator.index);
                buffer = buffer.slice(separator.index + separator[0].length);
                const data = block.split(/\r?\n/)
                    .filter(line => line.startsWith('data:'))
                    .map(line => line.slice(5).replace(/^ /, ''))
                    .join('\n');
                if (!data) continue;
                let message;
                try {
                    message = JSON.parse(data);
                } catch {
                    continue;
                }
                if (!signal.aborted && message?._id && message?.from_user_id && message?.to_user_id) {
                    onMessage(message);
                }
            }
        }
    } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
    }
}

function pause(ms, signal) {
    return new Promise(resolve => {
        if (signal.aborted) return resolve();
        const finish = () => {
            clearTimeout(timer);
            signal.removeEventListener('abort', finish);
            resolve();
        };
        const timer = setTimeout(finish, ms);
        signal.addEventListener('abort', finish, { once: true });
    });
}

export async function subscribeToMessages({ getToken, onMessage, signal, baseUrl, onReconnect }) {
    const url = (baseUrl || '').replace(/\/$/, '') + '/api/message/stream';
    let delay = 1000;
    let openedBefore = false;

    while (!signal.aborted) {
        try {
            const token = await getToken({ skipCache: true });
            if (signal.aborted) return;
            if (!token) throw new Error('Not authenticated');
            const response = await fetch(url, {
                headers: {
                    Accept: 'text/event-stream',
                    Authorization: 'Bearer ' + token
                },
                cache: 'no-store',
                signal
            });
            if (!response.ok || !response.headers.get('content-type')?.includes('text/event-stream')) {
                await response.body?.cancel().catch(() => {});
                throw new Error('Live-message connection unavailable');
            }
            delay = 1000;
            if (openedBefore) onReconnect?.(token);
            openedBefore = true;
            await readMessageStream(response, onMessage, signal);
        } catch {
            if (signal.aborted) return;
            delay = Math.min(delay * 2, 15_000);
        }
        await pause(delay, signal);
    }
}
