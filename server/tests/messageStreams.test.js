import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { openMessageStream, publishMessage } from '../services/messageStreams.js';

class Response extends EventEmitter {
    chunks = [];
    headers = {};
    statusCode = 200;
    writableEnded = false;
    destroyed = false;
    status(code) { this.statusCode = code; return this; }
    json(value) { this.value = value; return this; }
    setHeader(name,value) { this.headers[name] = value; }
    flushHeaders() {}
    write(chunk) { this.chunks.push(chunk); return true; }
    end() { this.writableEnded = true; this.emit('close'); }
}

const request = (userId, requestedId = undefined, expiresAt = Date.now() + 10000) => ({
    params: { userId: requestedId },
    messageAuth: userId ? { userId, expiresAt } : undefined
});

test('denies anonymous and cross-user stream subscriptions', () => {
    const anon = new Response();
    openMessageStream(request(null, 'victim'), anon);
    assert.equal(anon.statusCode, 401);
    const cross = new Response();
    openMessageStream(request('other', 'victim'), cross);
    assert.equal(cross.statusCode, 403);
    const expired = new Response();
    openMessageStream(request('victim', 'victim', Date.now() - 1), expired);
    assert.equal(expired.statusCode, 401);
});

test('delivers only to the authenticated intended recipient, across tabs', () => {
    const a = new Response(), b = new Response(), other = new Response();
    openMessageStream(request('victim'), a);
    openMessageStream(request('victim', 'victim'), b);
    openMessageStream(request('other'), other);
    try {
        const message = { _id: 'm1', from_user_id: 'sender', to_user_id: 'victim', text: 'Test' };
        assert.equal(publishMessage('victim', message), 2);
        assert.equal(a.chunks.length, 2);
        assert.equal(b.chunks.length, 2);
        assert.equal(other.chunks.length, 1);
        assert.equal(publishMessage('other', message), 0);
        a.end();
        assert.equal(publishMessage('victim', message), 1);
    } finally {
        a.end(); b.end(); other.end();
    }
});
