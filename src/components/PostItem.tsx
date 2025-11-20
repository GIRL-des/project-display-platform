// src/components/PostItem.tsx
import { Link } from "react-router-dom";
import type { Post } from "./PostList";

interface Props {
  post: Post;
}

export const PostItem = ({ post }: Props) => {
  // Prefer first project demo image if available, otherwise fallback to image_url
  const mainImage = post.project_demo_images?.[0] ?? post.image_url ?? "";

  return (
    <div className="relative">
      {/* subtle gradient glow on hover (doesn't darken the card) */}
      <div
        className=" w-full absolute -inset-1 rounded-[18px] opacity-0 pointer-events-none transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: "linear-gradient(135deg, rgba(201,181,156,0.25), rgba(217,207,199,0.25))",
          filter: "blur(10px)",
        }}
      />

      <Link to={`/post/${post.id}`} className="block relative z-10">
        <div
          className="w-80 rounded-[18px] shadow-sm flex flex-col p-4 transition-transform duration-200 hover:-translate-y-1"
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #D9CFC7",
            color: "#000",
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            {post.avatar_url ? (
              <img
                src={post.avatar_url}
                alt="User avatar"
                className="w-10 h-10 rounded-full object-cover border"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center border"
                style={{ background: "linear-gradient(135deg,#C9B59C,#D9CFC7)" }}
              >
                <span className="text-sm font-semibold text-black">
                  {String(post.title || "U")[0]?.toUpperCase() ?? "U"}
                </span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="text-[18px] font-semibold text-black truncate">
                {post.title}
              </div>
            </div>
          </div>

          {/* Banner image — larger & consistent height */}
          <div className="flex-1 mb-3">
            <img
              src={mainImage}
              alt={post.title}
              className="w-full h-48 object-cover rounded-[12px] "
              // avoid broken image crash in case empty string
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>

          {/* Counts / Footer */}
          <div className="flex items-center justify-between mt-2 text-sm text-gray-700">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="like"
                className="flex items-center gap-2 font-semibold"
              >
                <span>❤️</span>
                <span>{post.like_count ?? 0}</span>
              </button>
              <div className="flex items-center gap-2 font-semibold">
                <span>💬</span>
                <span>{post.comment_count ?? 0}</span>
              </div>
            </div>

            {/* small repo indicator (if present) */}
            {post.repo_url ? (
              <a
                href={post.repo_url}
                onClick={(e) => e.stopPropagation()} // prevent Link navigation when clicking the anchor
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs px-2 py-1 rounded border bg-[#EFE9E3] text-black"
                title={post.repo_url}
              >
                Repo
              </a>
            ) : null}
          </div>
        </div>
      </Link>
    </div>
  );
};
