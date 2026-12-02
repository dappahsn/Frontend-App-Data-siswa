import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000/api/siswa';

const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const JURUSAN_PRESETS = [
  'Rekayasa Perangkat Lunak',
  'Teknik Komputer dan Jaringan',
  'Multimedia',
  'Desain Komunikasi Visual',
  'Sistem Informasi',
  'Teknik Informatika',
  'Akuntansi',
  'Administrasi Perkantoran',
];

const FORM_KOSONG = {
  nama_siswa: '',
  tgl_siswa: '',
  jurusan_siswa: '',
};

function formatTanggalIndo(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '-';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return dateStr;
  const bulan = BULAN_INDO[Number(match[2]) - 1];
  return bulan ? `${Number(match[3])} ${bulan} ${Number(match[1])}` : dateStr;
}

export default function App() {
  const [siswa, setSiswa] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [search, setSearch] = useState('');
  const [filterJurusan, setFilterJurusan] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editKode, setEditKode] = useState(null);
  const [form, setForm] = useState(FORM_KOSONG);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  function tampilkanToast(type, message) {
    setToast({ type, message });
  }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function ambilData() {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Gagal memuat data siswa dari server.');
      const data = await res.json();
      setSiswa(Array.isArray(data) ? data : []);
      setApiError('');
    } catch {
      setApiError(`Tidak dapat terhubung ke server backend (${API_URL}). Pastikan Express server dan MySQL aktif.`);
      setSiswa([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadAwal() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Gagal memuat data siswa dari server.');
        const data = await res.json();
        setSiswa(Array.isArray(data) ? data : []);
      } catch {
        setApiError(`Tidak dapat terhubung ke server backend (${API_URL}). Pastikan Express server dan MySQL aktif.`);
      } finally {
        setLoading(false);
      }
    }
    loadAwal();
  }, []);

  function bukaModalTambah() {
    setEditKode(null);
    setForm(FORM_KOSONG);
    setFormError('');
    setModalOpen(true);
  }

  function bukaModalEdit(item) {
    setEditKode(item.kode_siswa);
    setForm({
      nama_siswa: item.nama_siswa,
      tgl_siswa: String(item.tgl_siswa).slice(0, 10),
      jurusan_siswa: item.jurusan_siswa,
    });
    setFormError('');
    setModalOpen(true);
  }

  function tutupModalForm() {
    if (submitting) return;
    setModalOpen(false);
    setEditKode(null);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.nama_siswa.trim() || !form.tgl_siswa.trim() || !form.jurusan_siswa.trim()) {
      setFormError('Semua field bertanda (*) wajib diisi.');
      return;
    }

    setSubmitting(true);
    const url = editKode ? `${API_URL}/${encodeURIComponent(editKode)}` : API_URL;
    const method = editKode ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_siswa: form.nama_siswa.trim(),
          tgl_siswa: form.tgl_siswa.trim(),
          jurusan_siswa: form.jurusan_siswa.trim(),
        }),
      });
      const hasil = await res.json();

      if (!res.ok) {
        setFormError(hasil.message || 'Gagal menyimpan data siswa.');
        return;
      }

      setModalOpen(false);
      setEditKode(null);
      setForm(FORM_KOSONG);
      tampilkanToast('success', hasil.message || 'Data siswa berhasil disimpan.');
      ambilData();
    } catch {
      setFormError('Tidak dapat terhubung ke server backend.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleKonfirmasiHapus(target) {
    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(target.kode_siswa)}`, {
        method: 'DELETE',
      });
      const hasil = await res.json();
      if (!res.ok) {
        tampilkanToast('error', hasil.message || 'Gagal menghapus data siswa.');
        return;
      }
      setDeleteTarget(null);
      tampilkanToast('success', hasil.message || 'Data siswa berhasil dihapus.');
      ambilData();
    } catch {
      tampilkanToast('error', 'Gagal terhubung ke server backend.');
    } finally {
      setDeleting(false);
    }
  }

  const daftarJurusan = Array.from(
    new Set(siswa.map((item) => item.jurusan_siswa).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const kataKunci = search.trim().toLowerCase();
  const dataTampil = siswa.filter((item) => {
    const cocokJurusan = !filterJurusan || item.jurusan_siswa === filterJurusan;
    const cocokCari =
      !kataKunci ||
      item.kode_siswa.toLowerCase().includes(kataKunci) ||
      item.nama_siswa.toLowerCase().includes(kataKunci) ||
      item.jurusan_siswa.toLowerCase().includes(kataKunci);
    return cocokJurusan && cocokCari;
  });

  const hasFilter = Boolean(kataKunci || filterJurusan);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Header */}
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <img src="/logo.png" alt="Logo Data Siswa" className="h-11 w-11 object-contain" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                <span className="text-[#1C1C1C]">Data</span>{' '}
                <span className="font-extrabold text-[#AB4103]">Siswa</span>
              </h1>
              <p className="text-xs text-on-surface-variant">
                Kelola Data Siswa dengan Lebih Mudah dan Terorganisir
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={ambilData}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-medium text-on-surface-variant transition hover:bg-surface-container-low disabled:opacity-50"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182"
                />
              </svg>
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {toast && (
          <div
            role="status"
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm shadow-sm ${
              toast.type === 'success'
                ? 'border-secondary/25 bg-secondary-container/60 text-on-secondary-container'
                : 'border-error/25 bg-error-container text-on-error-container'
            }`}
          >
            <span className="font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-4 cursor-pointer text-xs font-semibold hover:underline"
            >
              Tutup
            </button>
          </div>
        )}

        {apiError && (
          <div className="rounded-2xl border border-error/30 bg-error-container p-4 text-sm text-on-error-container shadow-xs">
            <div className="font-semibold">Koneksi API / Database Bermasalah</div>
            <p className="mt-1">{apiError}</p>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
              Total Data Siswa
            </p>
            <p className="mt-2 text-3xl font-bold text-on-surface">{dataTampil.length}</p>
            <p className="mt-1 text-xs text-on-surface-variant">
              {hasFilter ? 'Sesuai filter aktif' : 'Tersimpan di MySQL'}
            </p>
          </div>

          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
              Jumlah Jurusan
            </p>
            <p className="mt-2 text-3xl font-bold text-primary">{daftarJurusan.length}</p>
            <p className="mt-1 text-xs text-on-surface-variant">Program keahlian terdaftar</p>
          </div>
        </section>

        {/* Toolbar */}
        <section className="flex flex-col gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4 shadow-xs md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode, nama, atau jurusan..."
                className="w-full rounded-xl border border-outline-variant bg-surface-container-low py-2.5 pl-10 pr-4 text-sm text-on-surface placeholder:text-outline transition focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <select
              value={filterJurusan}
              onChange={(e) => setFilterJurusan(e.target.value)}
              aria-label="Filter berdasarkan jurusan"
              className="rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface-variant transition focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-60"
            >
              <option value="">Semua Jurusan</option>
              {daftarJurusan.map((jurusan) => (
                <option key={jurusan} value={jurusan}>
                  {jurusan}
                </option>
              ))}
            </select>

            {hasFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilterJurusan('');
                }}
                className="cursor-pointer rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low"
              >
                Reset
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={bukaModalTambah}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Tambah Siswa
          </button>
        </section>

        {/* Tabel Data Siswa */}
        {loading ? (
          <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-xs">
            <div className="divide-y divide-surface-container-highest">
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex animate-pulse items-center gap-4 py-4">
                  <div className="h-6 w-16 rounded-md bg-surface-container-high" />
                  <div className="h-5 w-44 rounded-md bg-surface-container-high" />
                  <div className="h-5 w-28 rounded-md bg-surface-container" />
                  <div className="h-6 flex-1 rounded-full bg-surface-container" />
                </div>
              ))}
            </div>
          </div>
        ) : dataTampil.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center shadow-xs">
            <h3 className="text-base font-semibold text-on-surface">
              {hasFilter ? 'Data siswa tidak ditemukan' : 'Belum ada data siswa'}
            </h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              {hasFilter
                ? 'Coba ubah kata kunci pencarian atau filter jurusan Anda.'
                : 'Klik tombol "+ Tambah Siswa" untuk menambahkan data siswa pertama.'}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-xs">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-outline-variant text-left text-sm">
                <thead className="bg-surface-container-low text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3.5 text-center">No</th>
                    <th className="px-4 py-3.5">Kode Siswa</th>
                    <th className="px-4 py-3.5">Nama Siswa</th>
                    <th className="px-4 py-3.5">Tgl Siswa</th>
                    <th className="px-4 py-3.5">Jurusan Siswa</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-highest bg-surface-container-lowest">
                  {dataTampil.map((item, index) => (
                    <tr key={item.kode_siswa} className="transition hover:bg-surface">
                      <td className="whitespace-nowrap px-4 py-3.5 text-center font-medium text-on-surface-variant">
                        {index + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="inline-flex items-center rounded-lg bg-surface-container-low px-2.5 py-1 font-mono text-xs font-semibold text-on-surface ring-1 ring-outline-variant">
                          {item.kode_siswa}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-on-surface">
                        {item.nama_siswa}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-on-surface-variant">
                        <div>{formatTanggalIndo(item.tgl_siswa)}</div>
                        <div className="font-mono text-[11px] text-outline">
                          {String(item.tgl_siswa).slice(0, 10)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-on-primary-container px-3 py-1 text-xs font-medium text-primary ring-1 ring-outline-variant">
                          {item.jurusan_siswa}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => bukaModalEdit(item)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-warning/25 bg-warning-container px-2.5 py-1.5 text-xs font-semibold text-on-warning-container transition hover:bg-[#FDE68A]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-error/25 bg-error-container px-2.5 py-1.5 text-xs font-semibold text-on-error-container transition hover:bg-[#FFC7C1]"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal Tambah / Edit */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && tutupModalForm()}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-surface-container-lowest shadow-2xl ring-1 ring-outline-variant">
            <div className="flex items-center justify-between border-b border-surface-container-highest bg-surface-container-low/70 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-on-surface">
                  {editKode ? `Edit Data Siswa (${editKode})` : 'Tambah Data Siswa'}
                </h2>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Lengkapi data siswa di bawah ini.
                </p>
              </div>
              <button
                type="button"
                onClick={tutupModalForm}
                disabled={submitting}
                className="cursor-pointer rounded-lg p-1.5 text-outline transition hover:bg-surface-container-high hover:text-on-surface"
                aria-label="Tutup modal"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
              {formError && (
                <div className="rounded-xl border border-error/25 bg-error-container px-4 py-3 text-sm text-on-error-container">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-on-surface">
                    Kode Siswa
                  </label>
                  <input
                    type="text"
                    value={editKode || 'Otomatis (001, 002, ...)'}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2.5 font-mono text-sm text-on-surface-variant"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-on-surface">
                    Tgl Siswa <span className="text-error">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.tgl_siswa}
                    onChange={(e) => setForm({ ...form, tgl_siswa: e.target.value })}
                    required
                    className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface shadow-xs transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-on-surface">
                  Nama Siswa <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Masukkan nama lengkap siswa"
                  value={form.nama_siswa}
                  onChange={(e) => setForm({ ...form, nama_siswa: e.target.value })}
                  required
                  className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline shadow-xs transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-on-surface">
                  Jurusan Siswa <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  list="jurusan-presets"
                  placeholder="Pilih atau ketik jurusan siswa"
                  value={form.jurusan_siswa}
                  onChange={(e) => setForm({ ...form, jurusan_siswa: e.target.value })}
                  required
                  className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline shadow-xs transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <datalist id="jurusan-presets">
                  {JURUSAN_PRESETS.map((jurusan) => (
                    <option key={jurusan} value={jurusan} />
                  ))}
                </datalist>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-surface-container-highest pt-4">
                <button
                  type="button"
                  onClick={tutupModalForm}
                  disabled={submitting}
                  className="cursor-pointer rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
                >
                  {submitting ? 'Menyimpan...' : editKode ? 'Simpan Perubahan' : 'Simpan Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && !deleting && setDeleteTarget(null)}
        >
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-2xl ring-1 ring-outline-variant">
            <h3 className="text-base font-semibold text-on-surface">Hapus Data Siswa?</h3>
            <p className="mt-2 text-sm text-on-surface-variant">
              Anda yakin ingin menghapus data siswa{' '}
              <span className="font-semibold text-on-surface">{deleteTarget.nama_siswa}</span> (
              <span className="font-mono text-xs font-medium text-primary">
                {deleteTarget.kode_siswa}
              </span>
              )?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="cursor-pointer rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleKonfirmasiHapus(deleteTarget)}
                disabled={deleting}
                className="cursor-pointer rounded-xl bg-error px-4 py-2 text-sm font-semibold text-on-error shadow-xs transition hover:bg-[#93000A] disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
