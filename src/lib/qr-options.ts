import type {
  CornerDotType,
  CornerSquareType,
  DotType,
  ErrorCorrectionLevel,
  Options,
} from "qr-code-styling";

export type DownloadFormat = "png" | "svg";

export type QrSettings = {
  data: string;
  foreground: string;
  background: string;
  size: number;
  margin: number;
  dotType: DotType;
  cornerSquareType: CornerSquareType;
  cornerDotType: CornerDotType;
  errorCorrection: ErrorCorrectionLevel;
  logoEnabled: boolean;
  logoSrc: string;
  logoSize: number;
  transparentBackground: boolean;
};

export const defaultQrSettings: QrSettings = {
  data: "https://example.com",
  foreground: "#141414",
  background: "#ffffff",
  size: 360,
  margin: 16,
  dotType: "rounded",
  cornerSquareType: "extra-rounded",
  cornerDotType: "dot",
  errorCorrection: "H",
  logoEnabled: true,
  logoSrc: "/logo-nstar.png",
  logoSize: 0.18,
  transparentBackground: false,
};

export const dotTypeOptions: { label: string; value: DotType }[] = [
  { label: "둥근 도트", value: "rounded" },
  { label: "동글동글", value: "dots" },
  { label: "클래식", value: "classy" },
  { label: "클래식 라운드", value: "classy-rounded" },
  { label: "정사각형", value: "square" },
  { label: "더 둥글게", value: "extra-rounded" },
];

export const errorCorrectionOptions: {
  label: string;
  value: ErrorCorrectionLevel;
  description: string;
}[] = [
  { label: "L", value: "L", description: "작은 QR, 로고 없음" },
  { label: "M", value: "M", description: "일반 텍스트용" },
  { label: "Q", value: "Q", description: "디자인 변경이 있을 때" },
  { label: "H", value: "H", description: "로고 포함 추천" },
];

export function normalizeQrData(value: string) {
  return value.trim() || defaultQrSettings.data;
}

export function buildQrOptions(settings: QrSettings): Partial<Options> {
  const backgroundColor = settings.transparentBackground
    ? "transparent"
    : settings.background;

  return {
    type: "svg",
    width: settings.size,
    height: settings.size,
    margin: settings.margin,
    data: normalizeQrData(settings.data),
    image: settings.logoEnabled ? settings.logoSrc : undefined,
    qrOptions: {
      errorCorrectionLevel: settings.errorCorrection,
    },
    dotsOptions: {
      color: settings.foreground,
      type: settings.dotType,
    },
    cornersSquareOptions: {
      color: settings.foreground,
      type: settings.cornerSquareType,
    },
    cornersDotOptions: {
      color: settings.foreground,
      type: settings.cornerDotType,
    },
    backgroundOptions: {
      color: backgroundColor,
    },
    imageOptions: {
      crossOrigin: "anonymous",
      hideBackgroundDots: true,
      imageSize: settings.logoSize,
      margin: 6,
    },
  };
}

export function getQrWarnings(settings: QrSettings) {
  const warnings: string[] = [];
  const dataLength = normalizeQrData(settings.data).length;
  const contrast = getContrastRatio(settings.foreground, settings.background);

  if (!settings.data.trim()) {
    warnings.push("입력값이 비어 있어 예시 URL로 미리보기를 보여주고 있어요.");
  }

  if (dataLength > 900) {
    warnings.push("데이터가 길수록 QR이 촘촘해져 스캔이 어려울 수 있어요.");
  }

  if (!settings.transparentBackground && contrast < 4.5) {
    warnings.push("전경색과 배경색 대비를 더 크게 하면 스캔 안정성이 좋아져요.");
  }

  if (settings.logoEnabled && settings.errorCorrection !== "H") {
    warnings.push("로고를 넣을 때는 오류 보정 레벨 H를 추천해요.");
  }

  if (settings.logoEnabled && settings.logoSize > 0.24) {
    warnings.push("로고가 너무 크면 일부 스캐너에서 인식률이 떨어질 수 있어요.");
  }

  if (settings.size < 280) {
    warnings.push("인쇄나 공유용으로는 280px 이상 크기를 추천해요.");
  }

  if (settings.transparentBackground) {
    warnings.push("투명 배경은 놓이는 바탕색에 따라 스캔 품질이 달라질 수 있어요.");
  }

  return warnings;
}

function getContrastRatio(foreground: string, background: string) {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);

  if (!fg || !bg) {
    return 21;
  }

  const fgLum = getRelativeLuminance(fg);
  const bgLum = getRelativeLuminance(bg);
  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);

  return (lighter + 0.05) / (darker + 0.05);
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return null;
  }

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function getRelativeLuminance(rgb: { r: number; g: number; b: number }) {
  const channels = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const value = channel / 255;
    return value <= 0.03928
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
