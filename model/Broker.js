const mqtt = require('mqtt');
require('dotenv').config();

class Broker {
  static client = null;
  static topic = process.env.MQTT_TOPIC; //|| "tcc/operacoes"
  static conectado = false;

  static connectar() {
    if (this.client) {
      return; // já conectado
    }

    const brokerUrl = process.env.MQTT_BROKER_URL; //|| "mqtt://localhost:1885"
    this.client = mqtt.connect(brokerUrl, {
      reconnectPeriod: 2000 // tenta reconectar a cada 2s
    });

    this.client.on("connect", () => {
      this.conectado = true;
      console.log("✅ Conectado ao MQTT Broker");
    });

    this.client.on("error", (err) => {
      console.error("❌ Erro MQTT:", err.message);
    });

    this.client.on("reconnect", () => {
      console.log("🔄 Tentando reconectar ao MQTT...");
    });

    this.client.on("offline", () => {
      this.conectado = false;
      console.log("⚠️ MQTT offline");
    });
  }

  static enviar(mensagem) {
    if (!this.client || !this.conectado) {
      console.warn("⚠️ MQTT não conectado. Mensagem não enviada.");
      return false;
    }

    this.client.publish(this.topic, String(mensagem), (err) => {
      if (err) {
        console.error("❌ Erro ao publicar:", err);
      } else {
        console.log("📡 Mensagem enviada:", mensagem);
      }
    });

    return true;
  }
}

module.exports = Broker;
