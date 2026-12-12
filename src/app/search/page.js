"use client"
import { Input } from "@/components/ui/input";
import { supabaseClient } from "@/lib/supabase";
import { useEffect, useState } from "react";

const Page = () => {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);
    const supabase = supabaseClient();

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
        <div>
            Search
            <Input onChange={(e) => handleQuery(e.target.value)}/>
            {users.map((user) => {
                return (
                    <div key={user.id}>
                        {user.username}
                    </div>
                )
            })}
        </div>
    )
}
export default Page;