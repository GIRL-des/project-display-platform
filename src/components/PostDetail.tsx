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

function truncateMiddle(s?: string, max = 60) {
  if (!s) return "";
  if (s.length <= max) return s;
  const half = Math.floor((max - 3) / 2);
  return `${s.slice(0, half)}...${s.slice(s.length - half)}`;
}

export const PostDetail = ({ postId }: Props) => {
  const { data, error, isLoading } = useQuery<Post, Error>({
    queryKey: ["post", postId],
    queryFn: () => fetchPostById(postId),
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="h-12 bg-gray-300 rounded w-3/4 mb-6 animate-pulse" />
        <div className="space-y-4">
          <div className="h-64 bg-gray-300 rounded animate-pulse" />
          <div className="h-6 bg-gray-300 rounded w-full animate-pulse" />
          <div className="h-36 bg-gray-300 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-red-600">
        Error loading post: {error.message}
      </div>
    );
  }

  if (!data) {
    return <div className="max-w-3xl mx-auto p-6">Post not found</div>;
  }

  return (
    <article className="max-w-3xl mx-auto p-6 space-y-6">
      {/* Title */}
      <header className="text-center">
        <h1 className="text-6xl font-bold mb-6 text-center bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          {data.title}
        </h1>
        <div className="mt-2 text-sm text-gray-500">Posted {formatDate(data.created_at)}</div>
      </header>

      {/* Image */}
      {data.image_url ? (
        <figure className="rounded-lg overflow-hidden shadow-md">
          <img
            src={data.image_url}
            alt={data.title}
            className="w-full h-[420px] md:h-[480px] object-cover"
          />
        </figure>
      ) : (
        <div className="w-full h-64 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
          No image
        </div>
      )}

      {/* Repo link (keeps same position as you had) */}
      <div className="flex items-center justify-between rounded-md border px-4 py-3 bg-gray">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md flex items-center justify-center bg-gray-100 text-gray-700">
            {/* small GitHub glyph (simple) */}
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden>
              <path
                fill="currentColor"
                d="M12 .5a12 12 0 00-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.5-1.3-1.2-1.7-1.2-1.7-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.7-1.3-2.6-.3-5.3-1.3-5.3-5.9 0-1.3.5-2.4 1.2-3.3-.1-.3-.5-1.6.1-3.3 0 0 1-.3 3.4 1.2a11.7 11.7 0 016.2 0c2.3-1.5 3.4-1.2 3.4-1.2.6 1.7.2 3 .1 3.3.8.9 1.2 2 1.2 3.3 0 4.6-2.7 5.6-5.3 5.9.4.3.8 1 .8 2v3c0 .3.2.7.8.6A12 12 0 0012 .5z"
              />
            </svg>
          </div>

          <div className="flex flex-col">
            <span className="text-sm font-medium text-white-800">REPO-link</span>
            {data.repo_url ? (
              <a
                href={data.repo_url}
                className="text-sm text-indigo-600 hover:underline max-w-[80vw] md:max-w-[560px] truncate"
                target="_blank"
                rel="noopener noreferrer"
                title={data.repo_url}
              >
                {truncateMiddle(data.repo_url, 80)}
              </a>
            ) : (
              <span className="text-sm text-gray-500">No repo link provided</span>
            )}
          </div>
        </div>

        {data.repo_url && (
          <div className="flex items-center gap-2">
            <a
              href={data.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1 rounded bg-indigo-600 text-white text-sm hover:bg-indigo-500"
            >
              Open
            </a>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(data.repo_url ?? "")}
              className="px-2 py-1 rounded border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
              title="Copy repo URL"
              aria-label="Copy repo URL"
            >
              Copy
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="prose max-w-none rounded-md border h-40 w-full p-3 ">
        <p className="whitespace-pre-wrap text-black-800">{data.content}</p>
      </div>

      {/* Meta + actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-gray-600">
          Posted on {formatDate(data.created_at)}
        </div>

        <div className="flex items-center gap-3">
          

          {/* Your Like button component */}
          <LikeButton postId={postId} />
        </div>
      </div>

      {/* Comments */}
      <div>
        <CommentSection postId={postId} />
      </div>
    </article>
  );
};
