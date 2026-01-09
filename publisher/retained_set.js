const mqtt = require("mqtt");

const url = process.env.MQTT_URL || "mqtt://127.0.0.1:1883";
const topic = process.env.TOPIC || "demo/retained";
const value = process.env.VALUE || `retained @ ${new Date().toISOString()}`;

const client = mqtt.connect(url, { clientId: "pub-retained-set", clean: true });

client.on("connect", () => {
  client.publish(topic, value, { qos: 1, retain: true }, (err) => {
    if (err) console.error(err);
    else console.log(`OK retained SET topic="${topic}" payload="${value}"`);
    client.end();
  });
});

client.on("error", (e) => {
  console.error(e.message);
  process.exit(1);
});
