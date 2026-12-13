"use client"
import { supabaseClient } from "@/lib/supabase";
import { CircleUser, House, Search, SquarePlus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const supabase = supabaseClient();

const Navbar = () => {
    const pathname = usePathname();
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        const getUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUserId(data.user.id);
        };
        getUser();
    }, [pathname]);

    return (
        <nav className="fixed inset-x-0 bottom-0 z-10 border-t bg-background">
            <div className="mx-auto flex h-12 max-w-md items-center justify-around px-4">
                <Link href="/" aria-label="Home" className="flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                    <House className="size-6" />
                </Link>
                <Link href="/createpost" aria-label="Post" className="flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                    <SquarePlus className="size-6" />
                </Link>
                <Link href="/search" aria-label="Search" className="flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                    <Search className="size-6" />
                </Link>
                <Link href={userId ? `/profile/${userId}` : "/login"} aria-label="Profile" className="flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                    <CircleUser className="size-6" />
                </Link>
            </div>
        </nav>
    );
};
export default Navbar;