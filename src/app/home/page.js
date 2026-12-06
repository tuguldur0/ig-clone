"use client"
import { Button } from "@/components/ui/button";
import { supabaseClient } from "@/lib/supabase"
import { formatDistanceToNowStrict } from "date-fns";
import { Heart, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react"

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState([]);
  const [userdata, setUserData] = useState([]);
  const supabase = supabaseClient();
  const router = useRouter();

  const getPosts = async () => {
    const { data, error } = await supabase.from("posts").select("*, profile(username), comments(count), like(count)");
    if (data) setPosts(data);
    else console.log("Error:", error);
  };
  const getUser = async () => {
    const response = await supabase.auth.getUser();
    if(response.data) setUserData(response.data)
    else console.log("Error getting user: ", response.error);
  }

  const push = (id) => {
    router.push(`/comment/${id}`)
  }
  const likePost = async (postid) => {
    const { count, error: checkerror } = await supabase
      .from("like")
      .select('*', { count: 'exact', head: true })
      .eq('userid', userdata.user.id)
      .eq('postid', postid);
    if(count <= 0){
      const { data, error } = await supabase.from("like").insert({
        postid: postid, 
      })
    }
    else {
      const { error } = await supabase
        .from('like')
        .delete()
        .eq('userid', userdata.user.id)
        .eq('postid', postid); 
        if(error) console.log(error);

    }
  }
  useEffect(() => {
    getPosts();
    getUser()
  }, [])


  return (
    <div className="min-h-screen bg-muted/40 px-4 py-10">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">Home</h1>
        </div>

        {posts.map((post) => (
          <article
            key={post.id}
            className="overflow-hidden rounded-xl border bg-background shadow-sm"
          >
            <div className="flex items-center gap-3 p-4">
              {post.profile.profileimage ? (
                <img
                  src={post.profile.profileimage}
                  alt=""
                  className="h-9 w-9 rounded-full border object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-medium uppercase text-muted-foreground"
                >
                  {post.profile.username?.charAt(0)}
                </div>
              )}
              <span className="text-sm font-medium leading-none">
                {post.profile.username}
              </span>
              <div>{formatDistanceToNowStrict(post.created_at, {addSuffix: true})}</div>
            </div>

            <img
              src={post.imageUrl}
              alt={post.caption || `Photo by ${post.profile.username}`}
              
              
              loading="lazy"
              className="aspect-[3/4] h-auto w-full border-y bg-muted object-cover"
            />
            <Button variant="ghost" size="icon" aria-label="Comments" onClick={() => likePost(post.id)}>
              <Heart fill="red"/>
            </Button>
            <Button variant="ghost" size="icon" aria-label="Comments" onClick={() => push(post.id)}>
              <MessageCircle />
            </Button>
            {post.caption && (
              <p className="whitespace-pre-line break-words p-4 text-sm leading-relaxed">
                <span className="font-medium">{post.profile.username}</span>{" "}
                {post.caption}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
export default Home;