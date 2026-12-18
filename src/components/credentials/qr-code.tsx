"use client";

import { useMemo } from "react";
import QRCodeGenerator from "qrcode";

/** Light modules required around the symbol so scanners can find it. */
const QUIET_ZONE = 4;

type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

/**
 * Encodes `value` into a standards-compliant QR code matrix.
 * Returns the module grid (true = dark) or null when the value can't be encoded
 * (e.g. too long for the largest QR version).
 */
export function encodeQrMatrix(
  value: string,
  errorCorrectionLevel: ErrorCorrectionLevel = "M"
): boolean[][] | null {
  if (!value) return null;
  try {
    const { modules } = QRCodeGenerator.create(value, { errorCorrectionLevel });
    const grid: boolean[][] = [];
    for (let row = 0; row < modules.size; row++) {
      const cells: boolean[] = [];
      for (let col = 0; col < modules.size; col++) {
        cells.push(Boolean(modules.get(row, col)));
      }
      grid.push(cells);
    }
    return grid;
  } catch {
    return null;
  }
}

/**
 * Scannable QR code rendered as an inline SVG.
 * Uses the `qrcode` library to encode `value` (typically a credential
 * verification URL) and draws every dark module as part of a single path.
 */
export function QrCode({
  value,
  size = 160,
  className,
  errorCorrectionLevel = "M",
}: {
  value: string;
  size?: number;
  className?: string;
  errorCorrectionLevel?: ErrorCorrectionLevel;
}) {
  const matrix = useMemo(
    () => encodeQrMatrix(value, errorCorrectionLevel),
    [value, errorCorrectionLevel]
  );

  if (!matrix) {
    return (
      <div
        role="img"
        aria-label="QR code unavailable"
        className={className}
        style={{ width: size, height: size }}
      />
    );
  }

  // Work in module units and let the viewBox scale it to `size`, which keeps
  // every module aligned on whole units and avoids sub-pixel gaps.
  const dimension = matrix.length + QUIET_ZONE * 2;
  let path = "";
  matrix.forEach((row, r) => {
    row.forEach((dark, c) => {
      if (dark) path += `M${c + QUIET_ZONE} ${r + QUIET_ZONE}h1v1h-1z`;
    });
  });

  return (
    <svg
      viewBox={`0 0 ${dimension} ${dimension}`}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={`QR code for ${value}`}
      shapeRendering="crispEdges"
      data-qr-modules={matrix.length}
    >
      <rect width={dimension} height={dimension} fill="#ffffff" />
      <path d={path} fill="#000000" />
    </svg>
  );
}
