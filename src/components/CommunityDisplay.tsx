import { useQuery } from "@tanstack/react-query";
import type { Post } from "./PostList";
import { supabase } from "../supabase-client";
import { PostItem } from "./PostItem";

interface Props {
  communityId: number;
}

interface PostWithCommunity extends Post {
  communities: {
    name: string;
  };
}

export const fetchCommunityPost = async (
  communityId: number
): Promise<PostWithCommunity[]> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*, communities(name)")
    .eq("community_id", communityId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data as PostWithCommunity[];
};

export const CommunityDisplay = ({ communityId }: Props) => {
  const { data, error, isLoading } = useQuery<PostWithCommunity[], Error>({
    queryKey: ["communityPost", communityId],
    queryFn: () => fetchCommunityPost(communityId),
  });

  if (isLoading)
    return (
      <div className="text-center py-6 text-gray-700">
        Loading community posts...
      </div>
    );

  if (error)
    return (
      <div className="text-center text-red-600 py-6">
        Error: {error.message}
      </div>
    );

  const communityName = data?.[0]?.communities?.name || "Community";

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Title */}
      <h2 className="text-5xl md:text-6xl font-bold mb-10 text-center">
        <span className="bg-gradient-to-r from-[#C9B59C] to-[#D9CFC7] bg-clip-text text-transparent">
          {communityName}
        </span>{" "}
        <span className="text-black">Posts</span>
      </h2>

      {/* Posts */}
      {data && data.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {data.map((post) => (
            <PostItem key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="mt-12 text-center bg-[#F9F8F6] border border-[#D9CFC7] p-8 rounded-xl shadow-sm">
          <p className="text-gray-700 text-lg font-medium">
            No posts have been added to this community yet.
          </p>
        </div>
      )}
    </div>
  );
};
