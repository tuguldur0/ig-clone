"use client"
import { Button } from "@/components/ui/button";
import { supabaseClient } from "@/lib/supabase"
import { formatDistanceToNowStrict } from "date-fns";
import { Heart, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react"

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState([]); // ids of the posts I liked
  const [userdata, setUserData] = useState([]);
  const busy = useRef(new Set()); // posts with a like still saving
  const supabase = supabaseClient();
  const router = useRouter();

  const getPosts = async () => {
    const { data, error } = await supabase.from("posts").select("*, profile(username), comments(count), like(count)");
    if (data) setPosts(data);
    else console.log("Error:", error);
  };
  const getUser = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.log("Error getting user:", error);
      return;
    }
    const { data: myLikes, error: likesError } = await supabase
      .from("like").select("postid").eq("userid", data.user.id);
    if (likesError) {
      console.log("Error getting likes:", likesError);
      return;
    }
    setLikes(myLikes.map((like) => like.postid));
    setUserData(data);
  }

  const push = (id) => {
    router.push(`/comment/${id}`)
  }
  const showLike = (postid, liked) => {
    setLikes((current) => liked ? [...current, postid] : current.filter((id) => id !== postid));
    setPosts((current) => current.map((post) => post.id === postid
      ? { ...post, like: [{ count: post.like[0].count + (liked ? 1 : -1) }] }
      : post));
  }

  const likePost = async (postid) => {
    const userid = userdata.user?.id;
    if (!userid || busy.current.has(postid)) return;
    busy.current.add(postid);

    const liked = !likes.includes(postid);
    showLike(postid, liked);

    const { error } = liked
      ? await supabase.from("like").insert({ userid, postid })
      : await supabase.from("like").delete().eq("userid", userid).eq("postid", postid);

    if (error) {
      console.log("Like failed:", error);
      showLike(postid, !liked); // undo
    }
    busy.current.delete(postid);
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
            <Button variant="ghost" size="icon" aria-label={likes.includes(post.id) ? "Unlike" : "Like"} onClick={() => likePost(post.id)}>
              <Heart className={likes.includes(post.id) ? "fill-red-500 text-red-500" : ""} />
            </Button>
            <span className="text-sm">{post.like[0].count}</span>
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