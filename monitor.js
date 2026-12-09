const mqtt = require('mqtt');
const mysql = require('mysql2/promise');
require('dotenv').config();

// ===== CONFIG =====

// MYSQL
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'TCC',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined
};

// MQTT
const MQTT_BROKER = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1885';
const MQTT_TOPIC = process.env.MQTT_TOPIC || 'arduino/comando';

// Intervalo de verificação
const INTERVAL = 3000; // 3 segundos

// Nome da coluna que define ordem (IMPORTANTE)
const ID_COLUMN = 'idtblOperacoes'; // ou 'timestamp', 'created_at', etc.

// ===== MQTT =====
const client = mqtt.connect(MQTT_BROKER);

client.on('connect', () => {
    console.log('✅ Conectado ao MQTT');
});

// ===== CONTROLE =====
let lastId = null;

// ===== FUNÇÃO PRINCIPAL =====
async function checkNewData() {
    let connection;

    try {
        connection = await mysql.createConnection(dbConfig);

        // Pega o registro mais recente
        const [rows] = await connection.execute(`
            SELECT * 
            FROM tblOperacoes
            ORDER BY ${ID_COLUMN} DESC
            LIMIT 1
        `);

        if (rows.length === 0) return;

        const latest = rows[0];

        // Primeira execução
        if (lastId === null) {
            lastId = latest[ID_COLUMN];
            console.log('🔰 Inicializado com ID:', lastId);
            return;
        }

        // Detecta novo registro
        if (latest[ID_COLUMN] > lastId) {
            console.log(`🆕 Novo registro detectado! ID: ${latest[ID_COLUMN]}`);

            // Envia via MQTT
            client.publish(
                MQTT_TOPIC,
                JSON.stringify(latest),
                { qos: 1 },
                (err) => {
                    if (err) {
                        console.error('❌ Erro ao enviar MQTT:', err);
                    } else {
                        console.log('📡 Enviado para MQTT:', latest);
                    }
                }
            );

            lastId = latest[ID_COLUMN];
        }

    } catch (error) {
        console.error('❌ Erro no banco:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

// ===== LOOP =====
setInterval(checkNewData, INTERVAL);
