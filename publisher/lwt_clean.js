const mqtt = require("mqtt");

const url = process.env.MQTT_URL || "mqtt://127.0.0.1:1883";
const id = process.env.CLIENT_ID || "device-1";
const statusTopic = `demo/status/${id}`;

const client = mqtt.connect(url, {
  clientId: id,
  clean: true,
  keepalive: 5,
  will: {
    topic: statusTopic,
    payload: JSON.stringify({ status: "offline", ts: new Date().toISOString() }),
    qos: 1,
    retain: true
  }
});

client.on("connect", () => {
  client.publish(
    statusTopic,
    JSON.stringify({ status: "online", ts: new Date().toISOString() }),
    { qos: 1, retain: true },
    () => {
      console.log(`ONLINE published -> ${statusTopic}`);
      console.log("Clean disconnect in 2s (Will should NOT fire) ...");

      setTimeout(() => client.end(), 2000);
    }
  );
});

client.on("error", (e) => {
  console.error(e.message);
  process.exit(1);
});
