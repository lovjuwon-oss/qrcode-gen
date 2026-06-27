"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { ShieldCheck, Sparkles, WandSparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { QrControls } from "@/components/qr/qr-controls";
import { QrPreview } from "@/components/qr/qr-preview";
import { defaultQrSettings, type QrSettings } from "@/lib/qr-options";

export function QrGenerator() {
  const [settings, setSettings] = useState<QrSettings>(defaultQrSettings);

  return (
    <main className="min-h-screen overflow-hidden">
      <section className="relative border-b">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_10%_10%,var(--accent),transparent_26%),radial-gradient(circle_at_90%_15%,var(--secondary),transparent_24%)] opacity-40" />
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-3xl space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge>Soft Pop Theme</Badge>
              <Badge variant="secondary">Next.js QR Maker</Badge>
            </div>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                예쁘고 잘 읽히는 QR 코드를 빠르게 만드세요.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                링크나 텍스트를 넣고 색상, 로고, 오류 보정을 조정하면 바로
                미리보고 PNG/SVG로 내려받을 수 있어요.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <FeatureCard
              icon={<WandSparkles className="size-5" />}
              title="친절한 시작"
              description="URL, Wi-Fi, 이메일 예시로 빠르게 시작할 수 있어요."
            />
            <FeatureCard
              icon={<Sparkles className="size-5" />}
              title="브랜드 스타일"
              description="로고와 색상을 조정해 브랜드에 맞는 QR을 만들어요."
            />
            <FeatureCard
              icon={<ShieldCheck className="size-5" />}
              title="스캔 안정성"
              description="대비, 로고 크기, 오류 보정 경고를 함께 보여줘요."
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)] lg:px-8 lg:py-8">
        <QrControls settings={settings} onChange={setSettings} />
        <QrPreview settings={settings} />
      </section>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="bg-card/80 backdrop-blur">
      <CardContent className="flex gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          {icon}
        </div>
        <div>
          <h2 className="font-medium">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
