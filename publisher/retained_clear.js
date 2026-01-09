const mqtt = require("mqtt");

const url = process.env.MQTT_URL || "mqtt://127.0.0.1:1883";
const topic = process.env.TOPIC || "demo/retained";

const client = mqtt.connect(url, { clientId: "pub-retained-clear", clean: true });

client.on("connect", () => {
  // MQTT retained delete: publish empty payload with retain=true
  client.publish(topic, "", { qos: 1, retain: true }, (err) => {
    if (err) console.error(err);
    else console.log(`OK retained CLEARED topic="${topic}"`);
    client.end();
  });
});

client.on("error", (e) => {
  console.error(e.message);
  process.exit(1);
});
