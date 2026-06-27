"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type QRCodeStyling from "qr-code-styling";
import { Download, FileCode2, ImageDown, Loader2 } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  buildQrOptions,
  getQrWarnings,
  type DownloadFormat,
  type QrSettings,
} from "@/lib/qr-options";

type QrPreviewProps = {
  settings: QrSettings;
};

export function QrPreview({ settings }: QrPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const warnings = useMemo(() => getQrWarnings(settings), [settings]);
  const options = useMemo(() => buildQrOptions(settings), [settings]);
  const latestOptionsRef = useRef(options);

  useEffect(() => {
    let mounted = true;

    async function setupQr() {
      try {
        const { default: QRCodeStylingConstructor } = await import(
          "qr-code-styling"
        );

        if (!mounted || !containerRef.current) {
          return;
        }

        qrRef.current = new QRCodeStylingConstructor(latestOptionsRef.current);
        containerRef.current.innerHTML = "";
        qrRef.current.append(containerRef.current);
        setIsReady(true);
      } catch {
        setError("QR 미리보기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    }

    setupQr();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    latestOptionsRef.current = options;
    qrRef.current?.update(options);
  }, [options]);

  const downloadQr = async (format: DownloadFormat) => {
    if (!qrRef.current) {
      return;
    }

    await qrRef.current.download({
      name: "nstar-qr-code",
      extension: format,
    });
  };

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>실시간 미리보기</CardTitle>
            <CardDescription>
              변경 사항이 바로 반영됩니다. 다운로드 전 실제 기기로 스캔해 보세요.
            </CardDescription>
          </div>
          <Badge variant={warnings.length ? "outline" : "secondary"}>
            {warnings.length ? "점검 필요" : "스캔 준비"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-3xl border bg-[radial-gradient(circle_at_top_left,var(--accent),transparent_32%),linear-gradient(135deg,var(--muted),transparent)] p-4">
          <div className="relative flex min-h-[420px] items-center justify-center rounded-2xl bg-background/90 p-6 shadow-sm">
            <div
              ref={containerRef}
              aria-label="생성된 QR 코드 미리보기"
              className="grid place-items-center [&_svg]:h-auto [&_svg]:max-h-[min(70vw,380px)] [&_svg]:w-auto [&_svg]:max-w-full"
            />
            {!isReady && !error ? (
              <div className="absolute flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                QR 준비 중
              </div>
            ) : null}
          </div>
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>미리보기 오류</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {warnings.length ? (
          <Alert>
            <AlertTitle>스캔 안정성 팁</AlertTitle>
            <AlertDescription>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <AlertTitle>좋아요</AlertTitle>
            <AlertDescription>
              현재 설정은 로고, 대비, 크기 기준에서 안정적인 편이에요.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
      <Separator />
      <CardFooter className="flex flex-col gap-3 sm:flex-row">
        <Button
          className="w-full"
          size="lg"
          onClick={() => downloadQr("png")}
          disabled={!isReady}
        >
          <ImageDown />
          PNG 다운로드
        </Button>
        <Button
          className="w-full"
          variant="outline"
          size="lg"
          onClick={() => downloadQr("svg")}
          disabled={!isReady}
        >
          <FileCode2 />
          SVG 다운로드
        </Button>
        <div className="flex items-center gap-2 text-xs text-muted-foreground sm:max-w-32">
          <Download className="size-4" />
          서버 저장 없이 바로 내려받아요.
        </div>
      </CardFooter>
    </Card>
  );
}
