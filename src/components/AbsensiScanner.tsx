'use client'

import { useState, useEffect, useRef } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { submitAbsensiManual } from '@/app/actions/anggota'

export default function AbsensiClient() {
    const [result, setResult] = useState<{ success?: boolean; error?: string; message?: string } | null>(null)
    const [manualToken, setManualToken] = useState('')
    const [scanning, setScanning] = useState(false)
    const [loading, setLoading] = useState(false)
    const scannerRef = useRef<Html5QrcodeScanner | null>(null)
    const mountedRef = useRef(false)

    useEffect(() => {
        if (mountedRef.current) return
        mountedRef.current = true

        const scanner = new Html5QrcodeScanner(
            'qr-reader',
            { fps: 10, qrbox: { width: 250, height: 250 } },
            false
        )

        scanner.render(
            async (decodedText) => {
                if (loading) return
                setLoading(true)
                scanner.clear()
                setScanning(false)
                const res = await submitAbsensiManual(decodedText)
                setResult(res)
                setLoading(false)
            },
            (error) => {
                // scan error - ignore
                void error
            }
        )

        scannerRef.current = scanner
        setScanning(true)

        return () => {
            scanner.clear().catch(() => null)
        }
    }, [loading])

    async function handleManualSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!manualToken.trim() || loading) return
        setLoading(true)
        const res = await submitAbsensiManual(manualToken.trim())
        setResult(res)
        setLoading(false)
    }

    return (
        <div className="space-y-6 max-w-lg mx-auto">
            {result && (
                <div className={`p-4 rounded-lg font-medium ${result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {result.success ? `✅ ${result.message || 'Absensi berhasil!'}` : `❌ ${result.error}`}
                </div>
            )}

            {/* QR Scanner */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="font-semibold mb-4 text-gray-800">📷 Scan QR Code</h2>
                {scanning && <p className="text-sm text-gray-500 mb-2">Arahkan kamera ke QR Code yang ditampilkan pelatih</p>}
                <div id="qr-reader" />
                {loading && <p className="text-sm text-gray-500 mt-2 animate-pulse">Memproses...</p>}
            </div>

            {/* Manual fallback */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="font-semibold mb-2 text-gray-800">⌨️ Input Token Manual</h2>
                <p className="text-sm text-gray-500 mb-4">Jika kamera tidak tersedia, minta token dari pelatih</p>
                <form onSubmit={handleManualSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={manualToken}
                        onChange={e => setManualToken(e.target.value)}
                        required
                        className="flex-1 p-2 border border-gray-300 rounded-md"
                        placeholder="Masukkan token absensi"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-800 disabled:opacity-50"
                    >
                        Absen
                    </button>
                </form>
            </div>
        </div>
    )
}
