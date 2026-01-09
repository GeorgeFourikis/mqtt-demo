const mqtt = require("mqtt");

const argv = process.argv.slice(2);
const getArg = (name) => {
  const idx = argv.indexOf(name);
  if (idx === -1) return undefined;
  const value = argv[idx + 1];
  return value && !value.startsWith("--") ? value : "";
};

const url =
  getArg("--url") ||
  process.env.MQTT_URL ||
  "mqtt://127.0.0.1:1883";

const topicsRaw =
  getArg("--topics") ||
  getArg("--topic") ||
  process.env.TOPICS ||
  process.env.TOPIC ||
  "demo/burst";

const topics = topicsRaw
  .split(",")
  .map((t) => t.trim())
  .filter(Boolean);

const count = Number(getArg("--count") || process.env.COUNT || 50);
const intervalMs = Number(getArg("--interval") || process.env.INTERVAL_MS || 50);
const qos = Number(getArg("--qos") || process.env.QOS || 0);

const client = mqtt.connect(url, { clientId: "pub-burst", clean: true });

client.on("connect", async () => {
  let i = 0;

  const send = () => {
    i++;
    const payload = JSON.stringify({ seq: i, temp: 20 + Math.random() * 5, ts: new Date().toISOString() });

    const topic = topics[(i - 1) % topics.length];
    client.publish(topic, payload, { qos, retain: false });

    if (i >= count) {
      console.log(`OK burst sent ${count} msgs -> ${topics.join(", ")} (qos=${qos})`);
      client.end();
    } else {
      setTimeout(send, intervalMs);
    }
  };

  send();
});

client.on("error", (e) => {
  console.error(e.message);
  process.exit(1);
});
