// A network that misbehaves on request. It sits between the tills and the shop.
import { createServer, request } from 'node:http';

/** plan(n) says what happens to request number n: 'ok', 'lose-answer', 'copies:5' or 'slow:80'. */
export async function openNetwork(target, plan = () => 'ok') {
  let n = 0;
  const state = { target, down: false, plan };

  const forward = (req, body) => new Promise((done, fail) => {
    const { hostname, port } = new URL(state.target);
    const out = request({ hostname, port, path: req.url, method: req.method, headers: req.headers }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => done({ code: res.statusCode, body: Buffer.concat(chunks) }));
    });
    out.on('error', fail);
    out.end(body);
  });

  const server = createServer(async (req, res) => {
    if (state.down) return req.socket.destroy();
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    n += 1;
    const [what, amount] = state.plan(n).split(':');
    try {
      const copies = what === 'copies' ? Number(amount) : 1;
      const [first] = await Promise.all(Array.from({ length: copies }, () => forward(req, body)));
      if (what === 'lose-answer') return req.socket.destroy();
      if (what === 'slow') await new Promise((done) => { setTimeout(done, Number(amount)); });
      if (!res.destroyed) res.writeHead(first.code, { 'content-type': 'application/json' }).end(first.body);
    } catch {
      req.socket.destroy();
    }
    return undefined;
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  return Object.assign(state, {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((done) => { server.close(done); server.closeAllConnections(); }),
  });
}
