import Link from 'next/link'
import { signup } from '../actions/auth'

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white bg-[linear-gradient(to_bottom,#000,#200D42_34%,#4F21A1_65%,#A46EDB_82%)] px-4">
      <div className="w-full max-w-md bg-white/10 border border-white/20 p-8 rounded-2xl backdrop-blur">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Gecko Social</h1>
          <p className="text-white/70 mt-2">Crée ton compte gratuitement</p>
        </div>

        <form action={signup as unknown as (formData: FormData) => Promise<void>} className="space-y-6">
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-white/80 mb-2">
              Nom complet
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#A46EDB] focus:border-transparent outline-none transition"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-white/80 mb-2">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#A46EDB] focus:border-transparent outline-none transition"
              placeholder="ton@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-white/80 mb-2">
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#A46EDB] focus:border-transparent outline-none transition"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-white text-black py-3 rounded-lg font-semibold hover:bg-white/90 transition duration-200"
          >
            Créer mon compte
          </button>
        </form>

        <p className="text-center mt-6 text-white/70">
          Déjà un compte ?{' '}
        <Link href="/login" className="font-semibold text-white hover:underline">
            Connecte-toi
          </Link>
        </p>
      </div>
    </div>
  )
}