'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'

export default function QRImageDisplay({ token }: { token: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [dataUrl, setDataUrl] = useState<string>('')

    useEffect(() => {
        QRCode.toDataURL(token, { width: 200, margin: 2 })
            .then((url) => setDataUrl(url))
            .catch(console.error)
    }, [token])

    if (!dataUrl) return <div className="w-[200px] h-[200px] bg-gray-100 animate-pulse rounded" />

    return (
        <img
            src={dataUrl}
            alt={`QR Code untuk token ${token}`}
            className="border-2 border-gray-200 rounded-lg"
            width={200}
            height={200}
        />
    )
}
