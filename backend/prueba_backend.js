import { procesarPagoVisa } from './src/services/visaClient.js';

const prueba = async () => {
    try {
        const resultado = await procesarPagoVisa({
            monto: 1500,
            tarjeta: '4111-XXXX',
            referencia: 'REF123'
        });
        console.log("RESULTADO FINAL:", resultado);
    } catch (e) {
        console.log("FALLO:", e.message);
    }
};

prueba();