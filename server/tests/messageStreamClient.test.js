import test from 'node:test';
import assert from 'node:assert/strict';
import { readMessageStream } from '../../client/src/api/messageStream.js';

test('handles SSE chunk boundaries and skips comments and malformed JSON', async () => {
    const encoder = new TextEncoder();
    const blocks = [
        ': connected\n\ndata: {',
        '"_id":"one","from_user_id":"sender",',
        '"to_user_id":"me","text":"hello"}\r\n\r\n',
        'data: broken\n\n: heartbeat\n\n'
    ];
    const response = new Response(new ReadableStream({
        start(controller) {
            blocks.forEach(x => controller.enqueue(encoder.encode(x)));
            controller.close();
        }
    }), { headers: { 'Content-Type': 'text/event-stream' } });
    const messages = [];
    await readMessageStream(response, m => messages.push(m), new AbortController().signal);
    assert.equal(messages.length, 1);
    assert.equal(messages[0].text, 'hello');
});
