'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import Image from 'next/image'

export default function QRImageDisplay({ token }: { token: string }) {
    const [dataUrl, setDataUrl] = useState<string>('')

    useEffect(() => {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
        const fullUrl = `${baseUrl}/anggota/absensi?token=${token}`
        QRCode.toDataURL(fullUrl, { width: 200, margin: 2 })
            .then((url) => setDataUrl(url))
            .catch(console.error)
    }, [token])

    if (!dataUrl) return <div className="w-[200px] h-[200px] bg-[var(--tkd-primary-tint)] animate-pulse rounded" />

    return (
        <Image
            src={dataUrl}
            alt={`QR Code untuk token ${token}`}
            className="border-2 border-[var(--tkd-line)] rounded-lg"
            width={200}
            height={200}
            unoptimized
        />
    )
}
