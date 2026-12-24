// Stands in for a Paper server: logs "Done", takes RCON logins at once, and answers commands only
// once it "ticks", FAKE_TICK_AFTER ms later. Without FAKE_TICK_AFTER it exits instead of ticking.
import { createServer } from 'node:net';

const tickAfter = process.env.FAKE_TICK_AFTER;
const AUTH = 3;

function packet(id, type, payload) {
    const body = Buffer.from(payload);
    const out = Buffer.alloc(14 + body.length);
    out.writeInt32LE(10 + body.length, 0);
    out.writeInt32LE(id, 4);
    out.writeInt32LE(type, 8);
    body.copy(out, 12);
    return out;
}

let ticking = false;
const waiting = [];

createServer(socket => {
    socket.on('error', () => {});
    socket.on('data', data => {
        const id = data.readInt32LE(4);
        if (data.readInt32LE(8) === AUTH) {
            socket.write(packet(id, 2, ''));
            return;
        }
        const answer = () => {
            console.log('[INFO]: answered a command');
            socket.write(packet(id, 0, 'ok'));
        };
        if (ticking) answer();
        else waiting.push(answer);
    });
}).listen(Number(process.env.FAKE_RCON_PORT), '127.0.0.1', () => {
    console.log('[INFO]: Done (1.0s)! For help, type "help"');
    if (tickAfter === undefined) {
        setTimeout(() => process.exit(1), 200);
        return;
    }
    setTimeout(() => {
        ticking = true;
        for (const answer of waiting) answer();
    }, Number(tickAfter));
});

process.stdin.on('data', data => {
    if (data.toString().includes('stop')) process.exit(0);
});
