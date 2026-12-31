import {
  ArrowLeft, ArrowRight, AudioLines, Check, CircleStop, Coffee, Crosshair, Delete, FastForward,
  FileText, Globe, Hash, House, Lightbulb, Link, Menu, MessageCircle, MessageCircleQuestion,
  PanelTop, Pause, Pencil, Play, Plug, RotateCcw, ScanEye, Send, Settings, Sparkles, Timer, Undo2,
  Video, VolumeX, WandSparkles, X, Zap, ZoomIn, ZoomOut, type LucideIcon,
} from 'lucide-react'

// Keyed by the label on screen. Words, characters and offered questions have no icon.
const icons: Record<string, LucideIcon> = {
  'Akses cepat': Zap, Bacakan: AudioLines, Batal: X, Beranda: House, Berikutnya: ArrowRight,
  Buka: FileText, 'Cari di web': Globe, 'Cari video': Video, Cari: Globe, 'Coba jeda': Pause,
  'Coba lagi': RotateCcw, 'Daftar PDF': FileText, 'Draf asli': Undo2, 'Draf semula': Undo2,
  Hapus: Delete, 'Hapus huruf': Delete, Hentikan: CircleStop, Istirahat: Coffee,
  Jawaban: MessageCircle, 'Jawaban terakhir': MessageCircle, 'Kalibrasi lengkap': ScanEye,
  'Kalimat baru': MessageCircle, 'Kandidat lain': RotateCcw, 'Kata berikutnya': ArrowRight,
  'Ke PDF': FileText, 'Ke daftar': Undo2, 'Ke hasil': Undo2, 'Ke jawaban': Undo2,
  'Ke kontrol': Undo2, Kembali: Undo2, Kirim: Send, Kontrol: Pause, 'Kontrol IoT': Plug,
  Lanjut: Play, Lanjutkan: Play, 'Lihat sumber': Link, Lompat: Timer, Menu: Menu, Mundur: Undo2,
  Pakai: Check, Panel: PanelTop, 'PDF terakhir': FileText, Percakapan: AudioLines,
  'Posisi semula': Undo2, 'Pusatkan ulang': Crosshair, Putar: Play, 'Putar ulang': RotateCcw,
  'Rapikan, kirim ke AI': WandSparkles, Sebelumnya: ArrowLeft, Selesai: Check,
  'Selesai istirahat': Coffee, Sensitivitas: ScanEye, Setting: Settings, Spasi: Hash,
  Sunting: Pencil, 'Tanpa suara': VolumeX, 'Tanya AI': Send, 'Tanya PDF': MessageCircleQuestion,
  'Tanya lagi': MessageCircleQuestion, Tinjau: ScanEye, Tutup: X, 'Tutup kontrol': X,
  'Ubah': Pencil, 'Ubah kueri': Pencil, 'Usulan lain': RotateCcw, 'Video terakhir': Video,
  'Vision AI': Sparkles, Angka: Hash, 'Saran lain': Lightbulb, Perbesar: ZoomIn,
  Perkecil: ZoomOut, Tampilan: ZoomIn,
}
// A prefix covers labels that end in a word or a number.
export function iconFor(label: string): LucideIcon | undefined {
  if (icons[label]) return icons[label]
  if (label.startsWith('Buka hlm.')) return Link
  if (label.startsWith('Mundur ')) return Undo2
  if (label.startsWith('Maju ')) return FastForward
  if (label.startsWith('Ulang ')) return RotateCcw
  if (label.startsWith('Pakai ')) return Check
  return undefined
}
