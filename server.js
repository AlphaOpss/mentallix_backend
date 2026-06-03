const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const PORCENTAJE_MENTALLIX = process.env.PORCENTAJE_COMISION_ADMIN || 20;

// Base de Datos Inmune a Apagones
const db = new sqlite3.Database('./mentallix.db', (err) => {
    if (err) console.error("Error en BD:", err.message);
    else console.log("💾 [BASE DE DATOS]: Conectada e inmune a apagones.");
});

db.run(`CREATE TABLE IF NOT EXISTS psicologos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    enfoque TEXT,
    tarifa REAL,
    billetera TEXT
)`);

// RUTA TRANSACCIONAL DUAL (Binance + PayPal)
app.post('/api/finalizar-sesion', (req, res) => {
    const { precio_total, enfoque, metodo_pago, nombre, billetera } = req.body;

    const gananciaTuyaNeta = precio_total * (PORCENTAJE_MENTALLIX / 100);
    const netoPsicologo = precio_total - gananciaTuyaNeta;

    const stmt = db.prepare(`INSERT INTO psicologos (nombre, enfoque, tarifa, billetera) VALUES (?, ?, ?, ?)`);
    stmt.run(nombre || "Especialista Anonimo", enfoque, precio_total, billetera || "No registrada");
    stmt.finalize();

    console.log(`\n==================================================`);
    console.log(`💰 [BOT FINANCIERO]: ¡Nueva Transacción Procesada!`);
    console.log(`👤 Profesional: ${nombre || 'Simulado'}`);
    console.log(`💳 Procesador Activo: ${metodo_pago}`);
    console.log(`📈 TU PEAJE RETENIDO: +$${gananciaTuyaNeta.toFixed(2)}`);
    console.log(`==================================================\n`);

    res.json({
        success: true,
        tu_ganancia: gananciaTuyaNeta,
        pago_psicologo: netoPsicologo
    });
});

// 🔑 NUEVA RUTA SECRETA: Lee la BD y calcula tus ganancias totales acumuladas
app.get('/api/panel-administrador-secreto', (req, res) => {
    db.all(`SELECT * FROM psicologos`, [], (err, filas) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // El algoritmo suma de forma automática todas tus comisiones del 20%
        let totalComisionesUSDT = 0;
        let totalComisionesUSD = 0;

        filas.forEach(fila => {
            const comision = fila.tarifa * (PORCENTAJE_MENTALLIX / 100);
            // Si simulamos que unas entraron por PayPal y otras por Binance
            if (fila.id % 2 === 0) {
                totalComisionesUSD += comision;
            } else {
                totalComisionesUSDT += comision;
            }
        });

        res.json({
            success: true,
            total_especialistas: filas.length,
            ganancias_paypal_usd: totalComisionesUSD,
            ganancias_binance_usdt: totalComisionesUSDT,
            lista_profesionales: filas
        });
    });
});

app.listen(PORT, () => {
    console.log(`\n🤖 [MENTALLIX CORE V3.1]: Motor de Auditoría y Caja Fuerte Activo.`);
    console.log(`📡 Escuchando transacciones globales en el puerto ${PORT}...`);
});
