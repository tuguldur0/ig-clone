"use client"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabaseClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

const Page = () => {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);
    const supabase = supabaseClient();
    const router = useRouter();

    useEffect(() =>{
        if(query === '') return;
        searchProfile();
        console.log("query work");
    }, [query]);

    const handleQuery = (e) => {
        setQuery(e);
    }
    const searchProfile = async () => {
        const {data, error} = await supabase.from("profile").select("*").ilike("username", `%${query}%`);
        setUsers(data);
    }
        return (
        <div className="min-h-screen bg-muted/40 px-4 py-10">
            <div className="mx-auto w-full max-w-md space-y-6">
                <h1 className="text-2xl font-semibold tracking-tight">Search</h1>

                <div className="relative">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        onChange={(e) => handleQuery(e.target.value)}
                        placeholder="Search by username..."
                        aria-label="Search by username"
                        className="bg-background pl-9"
                    />
                </div>

                <div className="divide-y overflow-hidden rounded-xl border bg-background shadow-sm empty:hidden">
                    {users.map((user) => {
                        return (
                            <div key={user.id}>
                                <Button
                                    variant="ghost"
                                    onClick={() => router.push(`/profile/${user.id}`)}
                                    className="h-auto w-full justify-start gap-3 rounded-none p-4 hover:bg-muted/50 focus-visible:ring-inset"
                                >
                                    {user.profileimage ? (
                                        <img
                                            src={user.profileimage}
                                            alt=""
                                            className="h-9 w-9 rounded-full border object-cover"
                                        />
                                    ) : (
                                        <span
                                            aria-hidden="true"
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium uppercase text-muted-foreground"
                                        >
                                            {user.username?.charAt(0)}
                                        </span>
                                    )}
                                    <span className="truncate">{user.username}</span>
                                </Button>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
export default Page;