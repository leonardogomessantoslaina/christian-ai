import { createHmac, timingSafeEqual } from "node:crypto";

// Validação oficial do Mercado Pago: manifest
// "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" (omitindo pares
// ausentes), HMAC-SHA256 hexadecimal com a assinatura secreta do painel,
// comparado em tempo constante com v1 do header x-signature.
export function verifyMercadoPagoSignature(input: {
  secret: string;
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}): boolean {
  if (!input.secret || !input.xSignature) return false;
  const parts = new Map<string, string>();
  for (const part of input.xSignature.split(",")) {
    const [key, ...rest] = part.trim().split("=");
    if (key && rest.length) parts.set(key, rest.join("="));
  }
  const ts = parts.get("ts");
  const v1 = parts.get("v1");
  if (!ts || !v1) return false;

  const manifestParts: string[] = [];
  if (input.dataId) manifestParts.push(`id:${input.dataId.toLowerCase()}`);
  if (input.xRequestId) manifestParts.push(`request-id:${input.xRequestId}`);
  manifestParts.push(`ts:${ts}`);
  const manifest = `${manifestParts.join(";")};`;
  const expected = createHmac("sha256", input.secret)
    .update(manifest)
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(v1.toLowerCase(), "utf8");
  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}
