"use client";

import type { ChangeEvent } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  dotTypeOptions,
  errorCorrectionOptions,
  type QrSettings,
} from "@/lib/qr-options";

type QrControlsProps = {
  settings: QrSettings;
  onChange: (settings: QrSettings) => void;
};

const starterExamples = [
  {
    label: "URL",
    value: "https://example.com",
  },
  {
    label: "매장 안내",
    value: "NSTAR QR 안내 페이지\nhttps://example.com/store",
  },
  {
    label: "Wi-Fi",
    value: "WIFI:T:WPA;S:NSTAR_Guest;P:welcome2026;;",
  },
  {
    label: "이메일",
    value: "mailto:hello@example.com?subject=QR%20문의",
  },
];

export function QrControls({ settings, onChange }: QrControlsProps) {
  const update = <Key extends keyof QrSettings>(
    key: Key,
    value: QrSettings[Key]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...settings,
          logoEnabled: true,
          logoSrc: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>1. 담을 내용</CardTitle>
            <Badge variant="secondary">브라우저에서만 생성</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="qr-data">URL 또는 텍스트</Label>
            <Textarea
              id="qr-data"
              value={settings.data}
              onChange={(event) => update("data", event.target.value)}
              placeholder="https://example.com 또는 자유 텍스트"
              className="min-h-28 resize-none text-base"
            />
            <p className="text-xs text-muted-foreground">
              한글, 링크, Wi-Fi 문자열, 이메일 링크 등을 넣을 수 있어요.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {starterExamples.map((example) => (
              <button
                type="button"
                key={example.label}
                onClick={() => update("data", example.value)}
                className="rounded-full border bg-background px-3 py-1 text-xs font-medium transition hover:bg-muted"
              >
                {example.label} 예시
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>2. 디자인</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <ColorField
              id="foreground"
              label="QR 색상"
              value={settings.foreground}
              onChange={(value) => update("foreground", value)}
            />
            <ColorField
              id="background"
              label="배경 색상"
              value={settings.background}
              onChange={(value) => update("background", value)}
              disabled={settings.transparentBackground}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-1">
              <Label htmlFor="transparent-background">투명 배경</Label>
              <p className="text-xs text-muted-foreground">
                PNG/SVG를 다른 디자인 위에 얹을 때 사용해요.
              </p>
            </div>
            <Switch
              id="transparent-background"
              checked={settings.transparentBackground}
              onCheckedChange={(checked) =>
                update("transparentBackground", checked)
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>도트 스타일</Label>
              <Select
                value={settings.dotType}
                onValueChange={(value) =>
                  update("dotType", value as QrSettings["dotType"])
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dotTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>오류 보정</Label>
              <Select
                value={settings.errorCorrection}
                onValueChange={(value) =>
                  update(
                    "errorCorrection",
                    value as QrSettings["errorCorrection"]
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {errorCorrectionOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label} - {option.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <RangeField
            label={`크기 ${settings.size}px`}
            value={settings.size}
            min={220}
            max={640}
            step={20}
            onChange={(value) => update("size", value)}
          />

          <RangeField
            label={`여백 ${settings.margin}px`}
            value={settings.margin}
            min={0}
            max={40}
            step={2}
            onChange={(value) => update("margin", value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3. 로고</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-1">
              <Label htmlFor="logo-enabled">로고 넣기</Label>
              <p className="text-xs text-muted-foreground">
                로고가 있을 땐 오류 보정 H가 가장 안정적이에요.
              </p>
            </div>
            <Switch
              id="logo-enabled"
              checked={settings.logoEnabled}
              onCheckedChange={(checked) => update("logoEnabled", checked)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logo-upload">로고 이미지 업로드</Label>
            <Input
              id="logo-upload"
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleLogoUpload}
            />
            <p className="text-xs text-muted-foreground">
              업로드한 이미지는 서버에 저장하지 않고 현재 브라우저에서만 사용해요.
            </p>
          </div>

          <RangeField
            label={`로고 크기 ${Math.round(settings.logoSize * 100)}%`}
            value={Math.round(settings.logoSize * 100)}
            min={10}
            max={30}
            step={1}
            onChange={(value) => update("logoSize", value / 100)}
            disabled={!settings.logoEnabled}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ColorField({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          type="color"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-14 p-1"
        />
        <Input
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="font-mono"
        />
      </div>
    </div>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(nextValue) => onChange(nextValue[0])}
      />
    </div>
  );
}
