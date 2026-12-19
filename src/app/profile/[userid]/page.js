
"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabaseClient } from "@/lib/supabase";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
 
const supabase = supabaseClient(); // create once, outside the component
 
const Page = () => {
  const params = useParams();
  const profileId = params.userid; // the person whose page we're looking at
 
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [followers, setFollowers] = useState([]); // people who follow them
  const [following, setFollowing] = useState([]); // people they follow
  const [isEditing, setIsEditing] = useState(false); // is the edit dialog open
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
 
  const getUserProfile = async () => {
    const { data } = await supabase
      .from("profile")
      .select("*, posts(*)")
      .eq("id", profileId)
      .single();
    setUserProfile(data);
  };
 
  const getCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    setCurrentUserId(data.user?.id ?? null);
  };
 
  const getFollows = async () => {
    const { data, error } = await supabase
      .from("follow")
      .select("followingUserid, followedUserid")
      .or(`followingUserid.eq.${profileId},followedUserid.eq.${profileId}`);

    if (error) {
      toast.error("Couldn't load followers");
      return;
    }
    setFollowers(data.filter((f) => f.followedUserid === profileId));
    setFollowing(data.filter((f) => f.followingUserid === profileId));
  };
 
  useEffect(() => {
    getCurrentUser();
    getUserProfile();
    getFollows();
  }, [profileId]);
 
  const isMe = currentUserId === profileId;
 
  // Am I in their followers list?
  const amIFollowing = followers.some((f) => f.followingUserid === currentUserId);
 
  const toggleFollow = async () => {
    if (!currentUserId) return; // not logged in
 
    if (amIFollowing) {
      // UNFOLLOW: delete the row "me → them"
      await supabase
        .from("follow")
        .delete()
        .eq("followingUserid", currentUserId)
        .eq("followedUserid", profileId);
    } else {
      // FOLLOW: add the row "me → them"
      await supabase.from("follow").insert({
        followingUserid: currentUserId,
        followedUserid: profileId,
      });
    }
 
    getFollows(); // reload the numbers so the screen updates
  };
 
  const startEditing = () => {
    setUsername(userProfile?.username ?? "");
    setBio(userProfile?.bio ?? "");
    setIsEditing(true);
  };

  const saveProfile = async (e) => {
    e.preventDefault(); // stop the form from reloading the page

    const { data, error } = await supabase
      .from("profile")
      .update({ username, bio })
      .eq("id", currentUserId)
      .select();

    // no rows back means the update was blocked (RLS)
    if (error || data.length === 0) {
      toast.error("Couldn't save profile");
      return;
    }
    setIsEditing(false);
    getUserProfile();
  };

  const posts = userProfile?.posts ?? [];

  return (
    <div className="min-h-screen bg-muted/40 px-4 py-10">
      <div className="mx-auto w-full max-w-md space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>

        <div className="space-y-6 rounded-xl border bg-background p-6 shadow-sm">
          <div className="flex items-center gap-4">
            {userProfile?.profileimage ? (
              <img
                src={userProfile.profileimage}
                alt=""
                className="h-16 w-16 shrink-0 rounded-full border object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-muted text-2xl font-medium uppercase text-muted-foreground"
              >
                {userProfile?.username?.charAt(0)}
              </div>
            )}
            <p className="min-w-0 flex-1 truncate text-lg font-semibold">
              {userProfile?.username}
            </p>
            {isMe && (
              <Button onClick={startEditing} disabled={!userProfile}>Edit</Button>
              )}
            {!isMe && (
              <Button
                variant={amIFollowing ? "outline" : "default"}
                onClick={toggleFollow}
                className="px-4"
              >
                {amIFollowing ? "Unfollow" : "Follow"}
              </Button>
            )}
          </div>
            <p>{userProfile?.bio}</p>

          <div className="grid grid-cols-3 border-t pt-6 text-center text-sm">
            <div>
              <p className="text-lg font-semibold">{posts.length}</p>
              <p className="text-muted-foreground">Posts</p>
            </div>
            <div>
              <p className="text-lg font-semibold">{followers.length}</p>
              <p className="text-muted-foreground">Followers</p>
            </div>
            <div>
              <p className="text-lg font-semibold">{following.length}</p>
              <p className="text-muted-foreground">Following</p>
            </div>
          </div>
        </div>

        {posts.length > 0 && (
          <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-xl border bg-background shadow-sm">
            {posts.map((post) => (
              <img
                key={post.id}
                src={post.imageUrl}
                alt={post.caption || `Photo by ${userProfile.username}`}
                loading="lazy"
                className="aspect-[3/4] h-auto w-full bg-muted object-cover"
              />
            ))}
          </div>
        )}
        {userProfile && posts.length === 0 && (
          <p className="text-center text-sm text-muted-foreground">No posts yet</p>
        )}
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
            </DialogHeader>

            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium">Username</label>
              <Input
                id="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="bio" className="text-sm font-medium">Bio</label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                Cancel
              </DialogClose>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
 
export default Page;