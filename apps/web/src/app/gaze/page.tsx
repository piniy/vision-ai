import Link from 'next/link'
import { GazePractice } from './gaze-practice'

export default function GazePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-4 px-5 py-5 sm:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">Latihan kendali mata</h1>
        <Link href="/" className="rounded underline focus-visible:outline-2">
          Kembali ke Vision AI
        </Link>
      </header>
      <GazePractice />
    </main>
  )
}
