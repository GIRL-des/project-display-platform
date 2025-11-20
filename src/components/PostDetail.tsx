import React from "react";
import { useQuery } from "@tanstack/react-query";
import type { Post } from "./PostList";
import { supabase } from "../supabase-client";
import { LikeButton } from "./LikeButton";
import { CommentSection } from "./CommentSection";

interface Props {
  postId: number;
}

const fetchPostById = async (id: number): Promise<Post> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data as Post;
};

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

/**
 * PostDetail — updated UI
 * - left column: banner (large) + stacked demo images (consistent)
 * - right column: title, repo, content, likes, comments
 * - theme: warm-beige palette, black text
 */
export const PostDetail = ({ postId }: Props) => {
  const { data, error, isLoading } = useQuery<Post, Error>({
    queryKey: ["post", postId],
    queryFn: () => fetchPostById(postId),
  });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="h-8 bg-[#EFE9E3] rounded w-1/3 mb-6 animate-pulse" />
        <div className="space-y-4">
          <div className="h-96 bg-[#EFE9E3] rounded animate-pulse" />
          <div className="h-6 bg-[#EFE9E3] rounded w-full animate-pulse" />
          <div className="h-32 bg-[#EFE9E3] rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-6 text-red-600">
        Error loading post: {error.message}
      </div>
    );
  }

  if (!data) {
    return <div className="max-w-5xl mx-auto p-6">Post not found</div>;
  }

  const handleCopyRepo = async (url?: string) => {
    if (!url) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        // optionally show toast/snackbar — not implemented here
      } else {
        // fallback
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
    } catch {
      // fail silently for now
    }
  };

  return (
    <div className="w-full mx-auto p-6 max-w-6xl bg-[#F9F8F6]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">

        {/* LEFT: Banner + stacked demo images */}
        <div className="space-y-6">
          {/* Banner */}
          {data.image_url ? (
            <figure className="rounded-lg overflow-hidden shadow-md border border-[#EFE9E3] bg-white">
              <img
                src={data.image_url}
                alt={data.title}
                className="w-full h-[360px] md:h-[420px] object-cover"
              />
            </figure>
          ) : (
            <div className="w-full h-64 rounded-lg bg-[#EFE9E3] flex items-center justify-center text-gray-500 border border-[#EFE9E3]">
              No banner image
            </div>
          )}

          {/* Demo images (stacked, consistent sizes) */}
          {data.project_demo_images && data.project_demo_images.length > 0 ? (
            <div className="space-y-3">
              {data.project_demo_images.map((url, idx) => (
                <div key={idx} className="rounded-md overflow-hidden border border-[#EFE9E3] bg-white">
                  <img
                    src={url}
                    alt={`Demo ${idx + 1}`}
                    className="w-full h-48 object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* RIGHT: Title, repo, content, meta, likes, comments */}
        <div className="space-y-6">
          {/* Title */}
          <header>
            <h1
              className="text-4xl md:text-5xl font-extrabold leading-tight"
              style={{
                background: "linear-gradient(90deg,#C9B59C,#D9CFC7)",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              {data.title}
            </h1>
            <div className="mt-2 text-sm text-gray-600">Posted on {formatDate(data.created_at)}</div>
          </header>

          {/* Repo panel */}
          <div className="rounded-md border bg-white px-4 py-3 flex items-center justify-between border-[#EFE9E3]">
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-black">Repository</div>
              {data.repo_url ? (
                <a
                  href={data.repo_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-sm text-[#0f4bd6] hover:underline truncate block max-w-full"
                  title={data.repo_url}
                >
                  {data.repo_url}
                </a>
              ) : (
                <div className="text-sm text-gray-500">No repo provided</div>
              )}
            </div>

            <div className="ml-4 flex-shrink-0">
              {data.repo_url ? (
                <button
                  onClick={() => handleCopyRepo(data.repo_url)}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border bg-[#D9CFC7] text-black hover:opacity-95"
                  aria-label="Copy repo URL"
                >
                  Copy
                </button>
              ) : null}
            </div>
          </div>

          {/* Content */}
          <article className="rounded-md border bg-white p-4 border-[#EFE9E3]">
            <p className="text-black whitespace-pre-wrap">{data.content}</p>
          </article>

          {/* Actions: like + date */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Posted on {formatDate(data.created_at)}</div>
            <LikeButton postId={postId} />
          </div>

          {/* Comments */}
          <div>
            <CommentSection postId={postId} />
          </div>
        </div>
      </div>
    </div>
  );
};
