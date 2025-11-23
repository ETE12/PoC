import PDFDocument from "pdfkit";
import dayjs from "dayjs";
import { pool } from "../db.js";

async function getAirportInfo(id) {
  if (!id) return null;
  const [rows] = await pool.query(
    "SELECT * FROM airport WHERE airport_id = ?",
    [id]
  );
  return rows[0] || null;
}

async function getAirlineInfo(id) {
  if (!id) return null;
  const [rows] = await pool.query(
    "SELECT * FROM airline WHERE airline_id = ?",
    [id]
  );
  return rows[0] || null;
}


export async function generateReceiptPdf(res, { order, payment }) {
  const [origin, destination, airline] = await Promise.all([
    getAirportInfo(order.from_airport_id),
    getAirportInfo(order.to_airport_id),
    getAirlineInfo(order.airline_id),
  ]);

  const createdAt = dayjs(order.created_at).format("DD/MM/YYYY HH:mm");
  const travelDate = dayjs(order.travel_date).format("DD/MM/YYYY");
  const amount = (order.amount_cents / 100).toFixed(2);
  const currency = order.currency || "MXN";
  const paymentId =
    order.payment_id || payment?.transactionId || payment?.id || "N/D";

  const getAirportCode = (a, fallbackId) =>
    a?.iata ||
    a?.iata_code ||
    a?.code ||
    a?.airport_code ||
    `#${fallbackId}`;

  const getAirportCity = (a) =>
    a?.city || a?.city_name || a?.municipality || "";

  const getAirportCountry = (a) =>
    a?.country || a?.country_name || a?.iso_country || "";

  const originCode = origin
    ? getAirportCode(origin, order.from_airport_id)
    : `#${order.from_airport_id}`;

  const destCode = destination
    ? getAirportCode(destination, order.to_airport_id)
    : `#${order.to_airport_id}`;

  const originLabel = origin
    ? `${origin.name || "Aeropuerto"} (${originCode})` +
    (getAirportCity(origin) || getAirportCountry(origin)
      ? ` · ${[getAirportCity(origin), getAirportCountry(origin)]
        .filter(Boolean)
        .join(", ")}`
      : "")
    : `Aeropuerto ID ${order.from_airport_id}`;

  const destLabel = destination
    ? `${destination.name || "Aeropuerto"} (${destCode})` +
    (getAirportCity(destination) || getAirportCountry(destination)
      ? ` · ${[getAirportCity(destination), getAirportCountry(destination)]
        .filter(Boolean)
        .join(", ")}`
      : "")
    : `Aeropuerto ID ${order.to_airport_id}`;

  const airlineName = airline?.name || "Aerolínea";
  const airlineCode =
    airline?.iata || airline?.iata_code || airline?.code || "";
  const airlineLabel = airlineCode
    ? `${airlineName} (${airlineCode})`
    : airlineName;

  const doc = new PDFDocument({ size: "A4", margin: 40 });
  doc.pipe(res);

  // PALETA GRIS MINIMALISTA
  const primary = "#555555";        // gris oscuro
  const primarySoft = "#e0e0e0";    // gris claro para fondo de cajas
  const textMain = "#111111";       // texto principal
  const textMuted = "#666666";      // texto secundario

  // HEADER
  doc
    .rect(0, 0, doc.page.width, 70)
    .fill(primary);

  doc
    .fillColor("#ffffff")
    .font("Helvetica-Bold")
    .fontSize(20)
    .text("TicketAir Booking", 40, 22);

  doc
    .font("Helvetica")
    .fontSize(11)
    .fillColor(textMuted)
    .text("Boleto / Recibo de compra", 40, 46);

  doc
    .roundedRect(doc.page.width - 160, 22, 120, 24, 12)
    .fill(primarySoft);
  doc
    .fillColor(textMain)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text("Boarding Pass", doc.page.width - 150, 28, { width: 100, align: "center" });

  // Caja principal
  const boxX = 40;
  const boxY = 90;
  const boxW = doc.page.width - 80;
  const boxH = 320;

  doc
    .lineWidth(1)
    .roundedRect(boxX, boxY, boxW, boxH, 18)
    .fillAndStroke(primarySoft, "#cccccc");

  doc
    .moveTo(boxX + boxW * 0.55, boxY + 10)
    .lineTo(boxX + boxW * 0.55, boxY + boxH - 10)
    .dash(3, { space: 4 })
    .stroke("#999999")
    .undash();

  let cursorY = boxY + 22;

  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text("Detalles de la compra", boxX + 20, cursorY);

  cursorY += 20;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Folio de orden:", boxX + 20, cursorY);
  doc
    .fillColor(textMain)
    .font("Helvetica-Bold")
    .text(String(order.id), boxX + 120, cursorY);

  cursorY += 14;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .text("Fecha de emisión:", boxX + 20, cursorY);
  doc
    .fillColor(textMain)
    .text(createdAt, boxX + 120, cursorY);

  cursorY += 14;
  doc
    .fillColor(textMuted)
    .text("Pasajero:", boxX + 20, cursorY);
  doc
    .fillColor(textMain)
    .text(order.customer_name, boxX + 120, cursorY, {
      width: boxW * 0.45 - 140,
    });

  cursorY += 22;
  doc
    .fillColor(textMuted)
    .text("Correo:", boxX + 20, cursorY);

  const emailWidth = boxW * 0.45 - 140;

  doc
    .fillColor(textMain)
    .text(order.customer_email, boxX + 120, cursorY, {
      width: emailWidth,
    });

  const emailHeight = doc.heightOfString(order.customer_email, {
    width: emailWidth,
  });
  cursorY += emailHeight + 10;

  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(11)
    .text("Pago", boxX + 20, cursorY);

  cursorY += 16;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Total pagado:", boxX + 20, cursorY);
  doc
    .fillColor(textMain)
    .font("Helvetica-Bold")
    .text(`${amount} ${currency}`, boxX + 120, cursorY);

  cursorY += 14;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .text("Estatus:", boxX + 20, cursorY);
  doc
    .fillColor(textMain)
    .text(order.status, boxX + 120, cursorY);

  cursorY += 14;
  doc
    .fillColor(textMuted)
    .text("ID de pago:", boxX + 20, cursorY);
  doc
    .fillColor(textMain)
    .text(paymentId, boxX + 120, cursorY, {
      width: boxW * 0.45 - 140,
    });

  const rightX = boxX + boxW * 0.55 + 20;
  let rightY = boxY + 20;

  doc
    .fillColor(primary)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text("Resumen de vuelo", rightX, rightY);

  rightY += 22;
  doc
    .fillColor(textMain)
    .font("Helvetica-Bold")
    .fontSize(20)
    .text(`${originCode}   ➝   ${destCode}`, rightX, rightY);

  rightY += 24;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Origen", rightX, rightY);
  rightY += 12;
  doc
    .fillColor(textMain)
    .font("Helvetica")
    .fontSize(10.5)
    .text(originLabel, rightX, rightY, {
      width: boxW * 0.4 - 30,
    });

  rightY += 32;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Destino", rightX, rightY);
  rightY += 12;
  doc
    .fillColor(textMain)
    .font("Helvetica")
    .fontSize(10.5)
    .text(destLabel, rightX, rightY, {
      width: boxW * 0.4 - 30,
    });

  rightY += 32;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Fecha de viaje", rightX, rightY);
  rightY += 12;
  doc
    .fillColor(textMain)
    .font("Helvetica")
    .fontSize(10.5)
    .text(travelDate, rightX, rightY);

  rightY += 22;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Aerolínea", rightX, rightY);
  rightY += 12;
  doc
    .fillColor(textMain)
    .font("Helvetica")
    .fontSize(10.5)
    .text(airlineLabel, rightX, rightY, {
      width: boxW * 0.4 - 30,
    });

  rightY += 22;
  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text("Pasajeros", rightX, rightY);
  rightY += 12;
  doc
    .fillColor(textMain)
    .font("Helvetica")
    .fontSize(10.5)
    .text(String(order.passengers), rightX, rightY);

  // Código de barras
  const barcodeX = boxX + 40;
  const barcodeY = boxY + boxH - 40;
  const barcodeW = boxW - 80;
  const barHeight = 24;

  doc
    .fillColor("#e0e0e0")
    .roundedRect(barcodeX, barcodeY, barcodeW, barHeight + 8, 8)
    .fill();

  doc.fillColor("#555555");
  const bars = 90;
  const barWidth = barcodeW / bars;
  for (let i = 0; i < bars; i++) {
    const h = barHeight * (0.4 + Math.random() * 0.6);
    const x = barcodeX + i * barWidth;
    const y = barcodeY + barHeight - h + 6;
    doc.rect(x, y, barWidth * 0.6, h).fill();
  }

  const footerY = Math.min(
    doc.page.height - 80,   
    boxY + boxH + 40 
  );

  doc
    .fillColor(textMuted)
    .font("Helvetica")
    .fontSize(9.5)
    .text(
      "Gracias por su compra · TicketAir · Proyecto PoC Universidad · Integración Visa Developer",
      40,
      footerY,
      {
        width: doc.page.width - 80,
        align: "center",
      }
    );

  doc.end();
}
