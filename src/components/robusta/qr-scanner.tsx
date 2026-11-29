import { Scanner } from "@yudiel/react-qr-scanner";

export default function QrScanner({ onResult }: { onResult: (v: string) => void }) {
  return (
    <Scanner
      onScan={(codes) => { const v = codes[0]?.rawValue; if (v) onResult(v); }}
      constraints={{ facingMode: "environment" }}
      components={{ finder: true }}
      styles={{ container: { width: "100%", height: "100%" }, video: { width: "100%", height: "100%", objectFit: "cover" } }}
    />
  );
}
