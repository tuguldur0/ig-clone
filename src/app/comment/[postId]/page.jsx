"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabaseClient } from "@/lib/supabase";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const Page = () => {
    const router = useRouter();
    const supabase = supabaseClient()
    const { postId } = useParams();
    const [comments, setComments] = useState([]);
    const [content, setContent] = useState("");

    useEffect(() => {
        const getComments = async () => {
            const { data, error } = await supabase
                .from("comments")
                .select("*, profile(username)")
                .eq("postid", postId)
                .order("created_at", { ascending: true });
            if (error) toast.error("Couldn't load comments");
            else setComments(data);
        };
        getComments();
    }, [postId]);

    const addComment = async (content) => {
        const { data, error } = await supabase
            .from("comments")
            .insert({ postid: postId, content: content })
            .select("*, profile(username)")
            .single();

        if (error) {
            toast.error(error.message);
            return;
        }
        setComments((current) => [...current, data]);
        setContent("");
    };

    return (
        <div className="mx-auto w-full max-w-md space-y-4 px-4 py-10">
            <Button onClick={() => router.push("/")}>Back</Button>
            <h1 className="text-2xl font-semibold tracking-tight">Comments</h1>

            <div className="flex gap-2">
                <Input
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Add a comment..."
                    aria-label="Comment"
                />
                <Button onClick={() => addComment(content)} type="submit">Post</Button>
            </div>
            {comments.map((comment) => (
                <p key={comment.id} className="text-sm">
                    <span className="font-bold">{comment.profile?.username}</span>{" "}
                    {comment.content}
                </p>
            ))}

        </div>
    );
};
export default Page;