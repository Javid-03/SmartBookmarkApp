"use client"

import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Spinner from "../components/Spinner"



const Dashboard = () => {
    const [user, setUser]=useState<any>(null)
    const [title,setTitle] = useState("")
    const [url,setUrl] = useState("")
    const [bookmarks, setBookmarks]=useState<any[]>([])

    const router = useRouter()

    
    const fetchBookmarks = async ()=>{
        const {data, error} = await supabase.from("bookmarks").select("*").order("created_at",{ascending:false})

         if (error) {
            console.log(error)
            return
        }

        setBookmarks(data)
    }


    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (!session) {
            router.push("/")
            } else {
            setUser(session.user)
            }
        })

        return () => subscription.unsubscribe()
    }, [router])

    
    useEffect(() => {
        if (user) {
            fetchBookmarks()
        }
    }, [user])

    useEffect(() => {
        if (!user) return

        const channel = supabase
            .channel("bookmarks-live")
            .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "bookmarks" },
            () => fetchBookmarks()
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
        }, [user])

    

    const addBookmark = async ()=>{
        if(!title || !url)return

        let formattedUrl = url
        if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
            formattedUrl = "https://" + formattedUrl
        }

        const {error} = await supabase.from("bookmarks").insert({title,url:formattedUrl,user_id:user.id})

        if(error){
            console.log(error)
            return
        }

        setTitle("")
        setUrl("")
        fetchBookmarks()
    }

    const deleteBookmark = async (id: string)=>{
        const {error} = await supabase.from("bookmarks").delete().eq("id",id)

        if(error){
            console.log(error)
            return
        }

        fetchBookmarks()
    }

    const handleLogout = async ()=>{
        await supabase.auth.signOut()
        setUser(null)
    }

    if(!user){
        return <Spinner/>
    }

    return (
        <main className="p-6 max-w-xl mx-auto">
            
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Your Bookmarks</h1>

                <button
                onClick={handleLogout}
                className="text-sm px-3 py-1 border rounded hover:bg-red-500 hover:border-red-500"
                >
                Logout
                </button>
            </div>

            <div className="space-y-2 mb-6">
                <input type="text" placeholder="Title" value={title} onChange={(e)=>{setTitle(e.target.value)}} className="border p-2 w-full" />
                <input type="text" placeholder="URL" value={url} onChange={(e)=>{setUrl(e.target.value)}} className="border p-2 w-full" />
                <button onClick={addBookmark} className="px-4 py-2 bg-blue-500 text-white rounded">Add Bookmark</button>
            </div>

            <div className="space-y-3">
                {bookmarks.map((bm)=>(
                    <div key={bm.id} className="border p-3 rounded flex justify-between items-center">
                        <div>
                            <p className="font-semibold">{bm.title}</p>
                            <a href={bm.url} target="_blank" className="text-blue-500" rel="noopener noreferrer">
                                {bm.url}
                            </a>
                        </div>
                        <button onClick={()=>deleteBookmark(bm.id)} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-500 hover:text-red-600 hover:bg-red-50 transition">&times;</button>
                    </div>
                ))}
            </div>
        </main>
    )

}

export default Dashboard