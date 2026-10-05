import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { join } from 'path'
import { existsSync } from 'fs'
import { readFile } from 'fs/promises'

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ filename: string }> }
) {
    const session = await auth()
    if (!session || !session.user) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const { filename } = await context.params

    // Periksa apakah user adalah admin
    const user = session.user
    if (user.role !== 'ADMIN') {
        // Jika bukan admin, pastikan bahwa file ini dimiliki oleh user tersebut.
        // Saat ini, file upload hanya digunakan untuk bukti pembayaran iuran.
        const payment = await prisma.duesPayment.findFirst({
            where: {
                buktiUrl: {
                    contains: filename
                },
                userId: user.id
            }
        })

        if (!payment) {
            return new NextResponse('Forbidden', { status: 403 })
        }
    }

    const filePath = join(process.cwd(), 'private_uploads', filename)
    if (!existsSync(filePath)) {
        return new NextResponse('File not found', { status: 404 })
    }

    const fileBuffer = await readFile(filePath)

    // Tentukan content type dasar
    let contentType = 'application/octet-stream'
    if (filename.toLowerCase().endsWith('.jpg') || filename.toLowerCase().endsWith('.jpeg')) {
        contentType = 'image/jpeg'
    } else if (filename.toLowerCase().endsWith('.png')) {
        contentType = 'image/png'
    } else if (filename.toLowerCase().endsWith('.pdf')) {
        contentType = 'application/pdf'
    }

    return new NextResponse(fileBuffer, {
        headers: {
            'Content-Type': contentType,
            'Cache-Control': 'private, max-age=3600'
        }
    })
}
