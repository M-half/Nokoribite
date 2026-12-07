"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

interface UseCameraScannerOptions {
  formats?: string[];
  onDetected: (rawValue: string) => void | Promise<void>;
}

/**
 * Reusable browser camera scanner hook using getUserMedia + BarcodeDetector API.
 */
export function useCameraScanner({
  formats = ["qr_code", "ean_13", "ean_8", "code_128", "upc_a"],
  onDetected,
}: UseCameraScannerOptions) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const onDetectedRef = useRef(onDetected);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraActive]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Browser tidak mendukung akses kamera atau halaman tidak dibuka lewat HTTPS/localhost."
      );
      return;
    }

    const detectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts?: { formats?: string[] }) => BarcodeDetectorLike;
      }
    ).BarcodeDetector;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);

      if (!detectorCtor) {
        setCameraError(
          "Kamera aktif, namun browser ini belum mendukung auto-deteksi BarcodeDetector (gunakan Chrome/Edge/Android atau masukkan kode manual)."
        );
        return;
      }

      const detector = new detectorCtor({ formats });

      const tick = async () => {
        if (!videoRef.current || !streamRef.current) return;
        if (videoRef.current.readyState >= 2) {
          try {
            const detectedCodes = await detector.detect(videoRef.current);
            const found = detectedCodes.find((item) => item.rawValue)?.rawValue;
            if (found) {
              stopCamera();
              await onDetectedRef.current(found);
              return;
            }
          } catch {
            // Abaikan frame yang gagal terbaca dan lanjutkan scanning
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setCameraError(
        "Izin kamera ditolak atau perangkat tidak memiliki kamera aktif."
      );
      stopCamera();
    }
  }, [formats, stopCamera]);

  return {
    videoRef,
    isCameraActive,
    cameraError,
    setCameraError,
    startCamera,
    stopCamera,
  };
}
