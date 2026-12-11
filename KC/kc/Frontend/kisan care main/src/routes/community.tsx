import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MobileTabBar from "@/components/dashboard/MobileTabBar";
import { Users, MessageSquare, Heart, Share2, Landmark, Flag } from "lucide-react";
import { post, get, del } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Farmer Community — Kisan Care" },
      {
        name: "description",
        content: "Join public farmer discussions about crops, weather and farm practices.",
      },
    ],
  }),
  component: CommunityPage,
});

interface Post {
  id: string;
  author: string;
  location: string;
  avatarColor: string;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  likedByMe: boolean;
  isOwner: boolean;
  createdAt: string;
}

interface CommunityComment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

function CommunityPage() {
  const [tab, setTab] = useState<"discussions" | "loans">("discussions");
  const [posts, setPosts] = useState<Post[]>([]);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [newPostText, setNewPostText] = useState("");
  const [newPostTag, setNewPostTag] = useState("General");
  const [publicPostAcknowledged, setPublicPostAcknowledged] = useState(false);
  const [commentsPost, setCommentsPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      const res = await get("/api/community/posts");
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error("Failed to fetch community posts:", err);
    }
  }

  function handleLike(postId: string) {
    post(`/api/community/posts/${postId}/like`, {}).then(async (res) => {
      if (res.ok) {
        const data = await res.json();
        setLikedPosts((prev) => ({ ...prev, [postId]: data.likedByMe }));
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: data.likes } : p)));
      }
    });
  }

  async function openComments(targetPost: Post) {
    setCommentsPost(targetPost);
    setComments([]);
    setCommentText("");
    setCommentError("");
    try {
      const res = await get("/api/community/posts/" + targetPost.id + "/comments");
      if (res.ok) setComments(await res.json());
      else setCommentError("Could not load replies.");
    } catch {
      setCommentError("Could not connect to the server.");
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentsPost || !commentText.trim()) return;
    setCommentError("");
    try {
      const res = await post("/api/community/posts/" + commentsPost.id + "/comments", {
        content: commentText.trim(),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommentError(data.error || "Could not add reply.");
        return;
      }
      setComments((previous) => [...previous, data]);
      setCommentText("");
      setPosts((previous) =>
        previous.map((item) =>
          item.id === commentsPost.id ? { ...item, comments: item.comments + 1 } : item,
        ),
      );
    } catch {
      setCommentError("Could not connect to the server.");
    }
  }

  async function sharePost(targetPost: Post) {
    const url = window.location.origin + "/community#post-" + encodeURIComponent(targetPost.id);
    const shareData = { title: "Kisan Care community post", text: targetPost.content, url };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(url);
        window.alert("Post link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      window.prompt("Copy this post link", url);
    }
  }

  async function deletePost(targetPost: Post) {
    if (!window.confirm("Delete this post and its replies?")) return;
    try {
      const res = await del("/api/community/posts/" + targetPost.id);
      if (res.ok) setPosts((previous) => previous.filter((item) => item.id !== targetPost.id));
      else window.alert("Could not delete this post.");
    } catch {
      window.alert("Could not connect to the server.");
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!newPostText.trim()) return;

    if (!publicPostAcknowledged) return;

    const res = await post("/api/community/posts", {
      content: newPostText.trim(),
      tags: newPostTag !== "General" ? [newPostTag] : ["General"],
      publicPostAcknowledged: true,
    });

    if (res.ok) {
      const newPost = await res.json();
      setPosts((prev) => [newPost, ...prev]);
      setNewPostText("");
      setPublicPostAcknowledged(false);
      setNewPostOpen(false);
      await fetchPosts();
    }
  }

  return (
    <div className="flex min-h-screen bg-kc-bg text-kc-text antialiased">
      <Sidebar />
      <MobileTabBar />

      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 space-y-5 max-w-[1200px] w-full mx-auto pb-20 sm:pb-24 lg:pb-7">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-kc-text tracking-tight flex items-center gap-2">
                <span>Kisan Community</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-kc-green-light text-kc-green font-semibold">
                  Public discussions
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-kc-muted mt-0.5">
                Share practical farming knowledge, discuss solutions, and access institutional
                finance.
              </p>
            </div>

            {/* Segmented Top Tabs */}
            <div className="flex items-center bg-gray-100 p-1 rounded-2xl shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setTab("discussions")}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 ${
                  tab === "discussions"
                    ? "bg-white text-kc-green shadow-xs"
                    : "text-kc-muted hover:text-kc-text"
                }`}
              >
                <Users className="w-4 h-4" /> Discussions
              </button>
              <button
                type="button"
                onClick={() => setTab("loans")}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 ${
                  tab === "loans"
                    ? "bg-white text-kc-green shadow-xs"
                    : "text-kc-muted hover:text-kc-text"
                }`}
              >
                <Landmark className="w-4 h-4" /> Farm Loans
              </button>
            </div>
          </div>

          {/* TAB 1: DISCUSSIONS */}
          {tab === "discussions" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Sticky "Ask the Community" input bar */}
              <div
                onClick={() => setNewPostOpen(true)}
                className="bg-white rounded-2xl border border-kc-border p-3 sm:p-4 shadow-xs flex items-center gap-3 cursor-pointer hover:border-[#bde4c5] active:scale-[0.99] transition-all"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#44a838] to-[#2f9e44] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  P
                </div>
                <div className="flex-1 text-xs sm:text-sm text-kc-muted">
                  Ask a question or share a farming tip with the community...
                </div>
                <button
                  type="button"
                  className="px-3.5 py-1.5 rounded-xl bg-kc-green hover:bg-[#28883a] text-white text-xs font-bold shrink-0 shadow-xs"
                >
                  Post
                </button>
              </div>

              {/* Feed of Posts */}
              <div className="space-y-3.5">
                {posts.map((post) => {
                  const isLiked = likedPosts[post.id];
                  return (
                    <div
                      key={post.id}
                      id={"post-" + post.id}
                      className="bg-white rounded-2xl border border-kc-border p-4 sm:p-5 shadow-xs space-y-3 hover:border-gray-300 transition-all"
                    >
                      {/* Author Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full ${post.avatarColor} text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs`}
                          >
                            {post.author.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-kc-text">{post.author}</span>
                            </div>
                            <div className="text-xs text-kc-muted flex items-center gap-1.5 mt-0.5">
                              {post.location && (
                                <>
                                  <span>{post.location}</span> ·{" "}
                                </>
                              )}
                              <span>{post.createdAt}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <p className="text-xs sm:text-sm text-kc-text leading-relaxed">
                        {post.content}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-medium text-kc-muted bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded-lg transition"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Action Bar */}
                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-kc-muted font-semibold">
                        <button
                          type="button"
                          onClick={() => handleLike(post.id)}
                          className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition active:scale-95 ${
                            isLiked
                              ? "text-kc-red bg-red-50"
                              : "hover:bg-gray-50 hover:text-kc-text"
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isLiked ? "fill-kc-red text-kc-red" : ""}`}
                          />
                          <span>{post.likes}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void openComments(post)}
                          className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-gray-50 hover:text-kc-text transition active:scale-95"
                        >
                          <MessageSquare className="w-4 h-4 text-gray-400" />
                          <span>{post.comments} Replies</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void sharePost(post)}
                          className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-gray-50 hover:text-kc-text transition active:scale-95"
                        >
                          <Share2 className="w-4 h-4 text-gray-400" />
                          <span className="hidden sm:inline">Share</span>
                        </button>
                        <a
                          href={
                            "mailto:madhuramohite36@gmail.com?subject=" +
                            encodeURIComponent("Report community post " + post.id)
                          }
                          className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-gray-50 hover:text-kc-text transition"
                          aria-label="Report this community post by email"
                        >
                          <Flag className="w-4 h-4 text-gray-400" />
                          <span className="hidden sm:inline">Report</span>
                        </a>
                        {post.isOwner && (
                          <button
                            type="button"
                            onClick={() => void deletePost(post)}
                            className="py-1 px-2.5 rounded-lg hover:bg-red-50 hover:text-red-700 transition"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Roadmap Item: Coming Soon Village Training Card */}
              <div className="bg-gradient-to-br from-[#1b4332] to-[#2d6a4f] rounded-2xl p-4 sm:p-5 text-white shadow-xs flex flex-column sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-white/20">
                      Future Scope / Coming Soon
                    </span>
                    <span className="text-xs text-green-200">Idea under consideration</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Village Natural Fertilizer Training Camps
                  </h3>
                  <p className="text-xs text-green-100 max-w-xl">
                    This is a future idea only. Kisan Care has no government department or training
                    partnership.
                  </p>
                </div>
                <button
                  type="button"
                  className="px-3.5 py-2 rounded-xl bg-white text-[#1b4332] text-xs font-bold whitespace-nowrap shadow-xs hover:bg-green-50 active:scale-95 transition"
                >
                  Notify My Village
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: LOAN INFORMATION */}
          {tab === "loans" && (
            <section className="rounded-2xl border border-kc-border bg-white p-5 sm:p-7">
              <h2 className="text-base font-bold text-kc-text">Loan information</h2>
              <p className="mt-2 text-sm leading-relaxed text-kc-muted">
                Kisan Care does not arrange loans, accept applications, or send your information to
                banks. This page has no live bank offers. Interest rates, eligibility and documents
                must be confirmed directly with an official bank or government source.
              </p>
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                Do not enter Aadhaar, bank account details, passwords or OTPs here. Never pay an
                agent who claims Kisan Care has approved or submitted a loan for you.
              </p>
            </section>
          )}
        </main>
      </div>

      {/* New Post Sheet */}
      <Sheet
        open={newPostOpen}
        onOpenChange={(open) => {
          setNewPostOpen(open);
          if (!open) setPublicPostAcknowledged(false);
        }}
      >
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 sm:p-6 bg-white border-t border-kc-border shadow-2xl"
        >
          <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4 shrink-0" />
          <SheetHeader className="text-left pb-2 border-b border-gray-100">
            <SheetTitle className="text-lg font-bold text-kc-text">
              Create Community Post
            </SheetTitle>
            <p className="text-xs text-kc-muted">
              Posts and comments are public. Your account name and post text can be seen by other
              visitors. Do not include phone numbers, addresses, Aadhaar, bank details or OTPs.
            </p>
          </SheetHeader>

          <form onSubmit={handleCreatePost} className="space-y-4 pt-3">
            <div>
              <label className="block text-xs font-semibold text-kc-muted mb-1">
                Category / Topic
              </label>
              <select
                value={newPostTag}
                onChange={(e) => setNewPostTag(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-kc-border text-xs sm:text-sm font-semibold text-kc-text focus:outline-none focus:border-kc-green"
              >
                <option value="Pest Control">Pest Control & Disease</option>
                <option value="Sowing Guidance">Sowing Guidance</option>
                <option value="Govt Schemes">Government Schemes & Subsidy</option>
                <option value="Mandi Rates">Mandi Rates & Storage</option>
                <option value="Success Story">Success Story</option>
                <option value="General">General Question</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-kc-muted mb-1">
                Your Question or Tip
              </label>
              <textarea
                rows={4}
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                placeholder="What's happening in your farm? Ask or share details..."
                className="w-full p-3 rounded-xl border border-kc-border text-xs sm:text-sm text-kc-text focus:outline-none focus:border-kc-green"
              />
            </div>

            <label className="flex items-start gap-2 text-xs leading-relaxed text-kc-muted">
              <input
                type="checkbox"
                checked={publicPostAcknowledged}
                onChange={(e) => setPublicPostAcknowledged(e.target.checked)}
                className="mt-0.5 accent-[#2f9e44]"
                required
              />
              <span>
                I understand this post and my account name will be public. I will not include
                private or financial identifiers.
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-kc-green hover:bg-[#28883a] text-white text-xs sm:text-sm font-bold shadow-xs active:scale-[0.98] transition"
            >
              Publish Post
            </button>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet open={!!commentsPost} onOpenChange={(open) => !open && setCommentsPost(null)}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 sm:p-6 bg-white border-t border-kc-border shadow-2xl"
        >
          <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4 shrink-0" />
          <SheetHeader className="text-left pb-3 border-b border-gray-100">
            <SheetTitle className="text-lg font-bold text-kc-text">Community replies</SheetTitle>
            <p className="text-xs text-kc-muted">Replies are public and show your account name.</p>
          </SheetHeader>
          <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
            {comments.map((comment) => (
              <div key={comment.id} className="py-3">
                <p className="text-xs font-bold text-kc-text">{comment.author}</p>
                <p className="mt-1 text-sm text-kc-muted whitespace-pre-wrap break-words">
                  {comment.content}
                </p>
              </div>
            ))}
            {comments.length === 0 && !commentError && (
              <p className="py-5 text-center text-sm text-kc-muted">No replies yet.</p>
            )}
          </div>
          {commentError && (
            <p role="alert" className="mt-2 text-xs text-red-700">
              {commentError}
            </p>
          )}
          <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={2000}
              placeholder="Write a public reply"
              className="min-w-0 flex-1 rounded-xl border border-kc-border px-3 py-2 text-sm outline-none focus:border-kc-green"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="rounded-xl bg-kc-green px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              Reply
            </button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
