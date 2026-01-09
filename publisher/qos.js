const mqtt = require("mqtt");

const argv = process.argv.slice(2);
const getArg = (name) => {
  const idx = argv.indexOf(name);
  if (idx === -1) return undefined;
  const value = argv[idx + 1];
  return value && !value.startsWith("--") ? value : "";
};

const url = getArg("--url") || process.env.MQTT_URL || "mqtt://127.0.0.1:1883";
const topic = getArg("--topic") || process.env.TOPIC || "demo/qos";
const qos = Number(getArg("--qos") || process.env.QOS || 0);

const client = mqtt.connect(url, { clientId: `pub-qos-${qos}`, clean: true });

client.on("connect", () => {
  const payload = `qos${qos} @ ${new Date().toISOString()}`;
  client.publish(topic, payload, { qos, retain: false }, (err) => {
    if (err) console.error(err);
    else console.log(`OK published QoS${qos} -> ${topic}`);
    client.end();
  });
});

client.on("error", (e) => {
  console.error(e.message);
  process.exit(1);
});
