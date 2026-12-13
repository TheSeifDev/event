import * as QRCode from "qrcode";

// Same shape as a real ticket: the QR payload is the raw 64-character hex token.
export const SAMPLE_PAYLOAD =
  "9f2c4a7e1b8d3f6a0c5e2d9b7a4f1e8c3d6b9a2f5e8c1d4b7a0f3e6c9d2b5a8f";

export function buildQrPath(payload: string): { path: string; size: number } {
  const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let path = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (data[row * size + col]) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  return { path, size };
}
