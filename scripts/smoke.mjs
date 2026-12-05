import { io } from "socket.io-client";

const url = process.env.SERVER_URL ?? "http://127.0.0.1:3001";

const a = io(url, { transports: ["websocket"] });
const b = io(url, { transports: ["websocket"] });

const fail = (message) => {
  console.error(message);
  a.close();
  b.close();
  process.exit(1);
};

const wait = (socket, event) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${event}`)), 4000);
    socket.once(event, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });

try {
  await new Promise((resolve, reject) => {
    a.on("connect", resolve);
    a.on("connect_error", reject);
  });
  await new Promise((resolve, reject) => {
    b.on("connect", resolve);
    b.on("connect_error", reject);
  });

  a.emit("join", { nickname: "솔" });
  const welcomeA = await wait(a, "welcome");
  if (welcomeA.self.nickname !== "솔") fail("welcome nickname");

  const seenByA = wait(a, "player:join");
  b.emit("join", { nickname: "포천" });
  const welcomeB = await wait(b, "welcome");
  if (!welcomeB.players.some((player) => player.nickname === "솔")) {
    fail("b snapshot missing 솔");
  }
  const seen = await seenByA;
  if (seen.nickname !== "포천") fail("a did not see b join");

  const moved = wait(b, "player:move");
  a.emit("move", { x: 12, y: 0, z: 4, ry: 0.4, walking: true });
  const pose = await moved;
  if (pose.x !== 12 || pose.z !== 4 || pose.walking !== true) fail(`bad move ${JSON.stringify(pose)}`);

  const chatted = wait(b, "chat");
  a.emit("chat", { text: "1번 홀로 갈까요" });
  const message = await chatted;
  if (message.nickname !== "솔" || message.text !== "1번 홀로 갈까요") {
    fail(`bad chat ${JSON.stringify(message)}`);
  }

  const left = wait(b, "player:leave");
  a.close();
  const gone = await left;
  if (gone.id !== welcomeA.self.id) fail("leave id mismatch");

  b.close();
  console.log("smoke ok");
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
