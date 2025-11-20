// src/components/CommentSection.tsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase-client";
import { CommentItem } from "./CommentItem";

interface Props {
  postId: number;
}

interface NewComment {
  content: string;
  parent_comment_id?: number | null;
}

export interface Comment {
  id: number;
  post_id: number;
  parent_comment_id: number | null;
  content: string;
  user_id: string;
  created_at: string;
  author: string;
}

const createComment = async (
  newComment: NewComment,
  postId: number,
  userId?: string,
  author?: string
) => {
  if (!userId || !author) {
    throw new Error("You must be logged in to comment.");
  }

  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    content: newComment.content,
    parent_comment_id: newComment.parent_comment_id || null,
    user_id: userId,
    author: author,
  });

  if (error) throw new Error(error.message);
};

const fetchComments = async (postId: number): Promise<Comment[]> => {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data as Comment[];
};

export const CommentSection = ({ postId }: Props) => {
  const [newCommentText, setNewCommentText] = useState<string>("");
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: comments,
    isLoading,
    error,
  } = useQuery<Comment[], Error>({
    queryKey: ["comments", postId],
    queryFn: () => fetchComments(postId),
    refetchInterval: 5000,
  });

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (newComment: NewComment) =>
      createComment(newComment, postId, user?.id, user?.user_metadata?.user_name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    mutate({ content: newCommentText.trim(), parent_comment_id: null });
    setNewCommentText("");
  };

  /* Map of Comments - Organize Replies - Return Tree  */
  const buildCommentTree = (
    flatComments: Comment[]
  ): (Comment & { children?: Comment[] })[] => {
    const map = new Map<number, Comment & { children?: Comment[] }>();
    const roots: (Comment & { children?: Comment[] })[] = [];

    flatComments.forEach((comment) => {
      map.set(comment.id, { ...comment, children: [] });
    });

    flatComments.forEach((comment) => {
      if (comment.parent_comment_id) {
        const parent = map.get(comment.parent_comment_id);
        if (parent) {
          parent.children!.push(map.get(comment.id)!);
        }
      } else {
        roots.push(map.get(comment.id)!);
      }
    });

    return roots;
  };

  if (isLoading) {
    return (
      <div className="py-6 text-center text-gray-700">
        Loading comments...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6 text-center text-red-600">
        Error: {error.message}
      </div>
    );
  }

  const commentTree = comments ? buildCommentTree(comments) : [];

  return (
    <section className="mt-6 max-w-3xl">
      <h3 className="text-2xl font-semibold mb-4">Comments</h3>

      {/* Create Comment */}
      <div className="mb-6 bg-[#F9F8F6] border border-[#D9CFC7] rounded-lg p-4">
        {user ? (
          <form onSubmit={handleSubmit}>
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
              Add a comment
            </label>

            <textarea
              id="comment"
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              className="w-full resize-none rounded-md border border-[#EFE9E3] bg-white p-3 text-sm focus:ring-2 focus:ring-[#C9B59C] outline-none"
              placeholder="Share your thoughts..."
              rows={3}
            />

            <div className="flex items-center justify-between mt-3">
              <div className="text-xs text-gray-500">
                {newCommentText.length}/1000
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNewCommentText("")}
                  className="px-3 py-1.5 rounded-md text-sm border border-transparent hover:bg-[#EFE9E3]"
                >
                  Clear
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 rounded-md bg-[#C9B59C] text-black font-medium hover:bg-[#BCA588] disabled:opacity-60"
                >
                  {isPending ? "Posting..." : "Post Comment"}
                </button>
              </div>
            </div>

            {isError && (
              <p className="mt-2 text-sm text-red-600">Error posting comment.</p>
            )}
          </form>
        ) : (
          <p className="text-sm text-gray-600">You must be logged in to post a comment.</p>
        )}
      </div>

      {/* Comments Tree */}
      <div className="space-y-4">
        {commentTree.length === 0 ? (
          <div className="py-8 text-center text-gray-600 bg-[#F9F8F6] border border-[#EFE9E3] rounded-lg">
            Be the first to comment on this post.
          </div>
        ) : (
          commentTree.map((comment) => (
            <CommentItem key={comment.id} comment={comment} postId={postId} />
          ))
        )}
      </div>
    </section>
  );
};
