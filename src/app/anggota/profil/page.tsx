import { auth } from "@/lib/auth"

export default async function ProfilAnggota() {
  const session = await auth()

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Profil Saya</h1>
      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama</label>
            <input type="text" readOnly defaultValue={session?.user?.name || ''} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" readOnly defaultValue={session?.user?.email || ''} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nomor WhatsApp</label>
            <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
          </div>
          <div className="pt-4 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Ubah Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Password Lama</label>
                <input type="password" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password Baru</label>
                <input type="password" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <button type="button" className="bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-800 text-sm font-medium">Simpan Perubahan</button>
          </div>
        </form>
      </div>
    </div>
  )
}
