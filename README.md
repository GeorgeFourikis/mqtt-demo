# MQTT Demo (MQTTX + tiny Node publishers)

Minimal, step-by-step demo you can follow after cloning this repo.

## Prereqs
- Docker (to run a local broker)
- Node.js (to run the tiny publishers)
- MQTTX (to observe/subscribe)

## 1) Start a broker (recommended: EMQX)

If you already started a broker on port 1883, stop/remove it first to avoid port conflicts.

Start EMQX (recommended, supports all steps below including offline queue):
```sh
docker run -d --name emqx -p 1883:1883 -p 18083:18083 emqx/emqx:latest
```

Optional alternative: NanoMQ (fine for A/B/C/E; step D may not work with default settings):
```sh
docker run -d --name nanomq -p 1883:1883 -p 8083:8083 -p 8883:8883 emqx/nanomq:latest
```

## 2) Install publisher deps
```sh
cd publisher
npm install
```

## 3) Open MQTTX (viewer)
- Connect to `localhost:1883`
- Subscribe to `demo/#`

## 4) Run the demo (in this order)

### A) Retained message (late subscriber gets last value)
```sh
npm run retained:set
```
- Observe in MQTTX on `demo/retained`.

Optional cleanup:
```sh
npm run retained:clear
```

### B) Burst across multiple topics (wildcards + volume)
```sh
npm run burst:multi
```
- Observe in MQTTX on `demo/burst/#`.

### C) QoS 0 vs 1 vs 2 (single script)
```sh
npm run qos:0
npm run qos:1
npm run qos:2
```
- Observe in MQTTX on `demo/qos`.

### D) Offline queue (persistent session)
Important: this only works if the broker already has a stored session + subscription.
So you must connect + subscribe once *before* you disconnect.

Also: not every broker queues offline messages by default. If you run the provided NanoMQ container and this step doesn’t work, switch to EMQX (see broker note above).

In MQTTX (MQTT v5 UI):
1) Create (or edit) a connection:
	- Host: `localhost`
	- Port: `1883`
	- `Client ID`: `sub-queue` (must stay the same)
	- **Clean Start**: OFF
	- **Session Expiry Interval**: set to a non-zero value (example: `60` seconds)
	  - If this is `0`, the broker deletes the session on disconnect, so nothing can be queued.
2) Connect.
3) Subscribe to topic `demo/queue` with QoS `1`.
4) Disconnect (do NOT delete the connection).

Now publish while the subscriber is offline:
```sh
npm run burst:queue
```

Reconnect MQTTX (same `Client ID`, Clean Session OFF):
- You should receive the queued messages after reconnect.

If nothing arrives:
- Confirm the subscription still exists (it must be created while Clean Session is OFF).
- Confirm `demo/queue` subscription QoS is 1.

Alternative (often simpler): in MQTTX switch protocol version to MQTT 3.1.1 and set **Clean Session = OFF**.

Quick verification (optional):
```sh
node queue_test.js
```

### E) LWT (Last Will) / device status
```sh
npm run lwt:clean
npm run lwt:crash
```
- Observe in MQTTX on `demo/status/#`.

___
# MQTT Cheatsheet
## Retained Messages
The **Retained** have to do with the Broker. We request to keep the last message and give it straight to the subscriber upon connecting. In reality, it is like a *"Last known state"*.

## QoS
This has to do with Delivery Guarantees, meaning what should the effort be to deliver a message and what duplicates or overheads are accepted. 

### QoS 0 [At most once]
The fastest of all but can lose messages. Use that for high rate telemetry. 

### QoS 1 [At least once]
Reliable delivery but duplicates could occur. Use it when you can afford to have some duplicates. 

### QoS 2 [Exactly once]
Strongest Guarantee but highest overhead. Use it when the volume is low and the duplicates are not acceptable.

## Topics
Topics are a routing mechanism and a core part of the MQTT protocol. Using topics we can structure some sort of Hierarchy but it is important to note that all this is a mental model and nothing is forced in anyway to the Data and Hierarchies. 

## LWT [Last Will and Testament]
LWT is a message the broker publishes on behalf of a client if it disappears unexpectedly (power loss, crash, network drop). It’s a simple way to broadcast "I died".