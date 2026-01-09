const mqtt = require("mqtt");

const url = process.env.MQTT_URL || "mqtt://127.0.0.1:1883";
const topic = process.env.TOPIC || "demo/queue";
const clientId = process.env.CLIENT_ID || "sub-queue-test";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect(options) {
  const client = mqtt.connect(url, options);
  await new Promise((resolve, reject) => {
    client.once("connect", resolve);
    client.once("error", reject);
  });
  return client;
}

(async () => {
  // Step 1: create a persistent session + subscription
  console.log("1) connect+subscribe (clean=false)");
  const sub1 = await connect({ clientId, clean: false });
  await new Promise((resolve, reject) => {
    sub1.subscribe(topic, { qos: 1 }, (err) => (err ? reject(err) : resolve()));
  });
  sub1.end(true);

  // Step 2: publish while subscriber is offline
  console.log("2) publish while offline (qos=1)");
  const pub = await connect({ clientId: "pub-queue-test", clean: true });
  for (let i = 1; i <= 3; i++) {
    await new Promise((resolve, reject) => {
      pub.publish(topic, `msg-${i}`, { qos: 1 }, (err) => (err ? reject(err) : resolve()));
    });
  }
  pub.end(true);

  // Step 3: reconnect with same session and wait for queued messages
  console.log("3) reconnect and wait for queued msgs");
  const got = [];
  const sub2 = await connect({ clientId, clean: false });
  sub2.on("message", (_t, m) => {
    got.push(m.toString());
    console.log("got", m.toString());
  });

  // NOTE: for persisted subscriptions, re-subscribing isn't required, but it's harmless.
  // Some brokers/clients behave more predictably if we call subscribe again.
  await new Promise((resolve, reject) => {
    sub2.subscribe(topic, { qos: 1 }, (err) => (err ? reject(err) : resolve()));
  });

  await sleep(1500);
  sub2.end(true);

  console.log("DONE got=", got.join(",") || "(none)");
})().catch((e) => {
  console.error("FAIL", e?.message || e);
  process.exit(1);
});
