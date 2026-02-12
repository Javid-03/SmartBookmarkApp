"use client"

import { useEffect,useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import { FaGoogle } from "react-icons/fa"


export default function Home(){
  const [user, setUser]= useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        router.replace("/dashboard")
      }
    })

    return () => subscription.unsubscribe()
  }, [router])


  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/dashboard`,
      },
    })
  }



  return (
  <main className="min-h-screen flex flex-col items-center justify-center space-y-6">
    

    <h1 className="text-3xl font-bold">
      Welcome to Bookmark Manager
    </h1>

    <p className="text-gray-500">
      Sign in to start saving your bookmarks.
    </p>

    <button
      onClick={handleLogin}
      className="flex items-center gap-3 border border-gray-300 rounded-lg px-6 py-3
                 hover:bg-gray-100 transition"
    >
      <FaGoogle className="text-red-500 text-lg" />
      <span className="font-medium">Sign in with Google</span>
    </button>

  </main>
)

}