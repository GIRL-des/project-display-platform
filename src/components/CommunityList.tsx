import { useQuery } from "@tanstack/react-query";
import { supabase } from "../supabase-client";
import { Link } from "react-router";

export interface Community {
  id: number;
  name: string;
  description: string;
  created_at: string;
}

export const fetchCommunities = async (): Promise<Community[]> => {
  const { data, error } = await supabase
    .from("communities")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data as Community[];
};

export const CommunityList = () => {
  const { data, error, isLoading } = useQuery<Community[], Error>({
    queryKey: ["communities"],
    queryFn: fetchCommunities,
  });

  if (isLoading)
    return <div className="text-center py-4 text-gray-700">Loading communities...</div>;

  if (error)
    return (
      <div className="text-center text-red-600 py-4">
        Error: {error.message}
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto space-y-4 px-3">
      {data?.map((community) => (
        <div
          key={community.id}
          className="p-5 rounded-xl border border-[#D9CFC7] bg-[#F9F8F6] shadow-sm hover:shadow-md transition-shadow"
        >
          {/* Name */}
          <Link
            to={`/community/${community.id}`}
            className="text-2xl font-bold text-black hover:text-[#C9B59C] transition"
          >
            {community.name}
          </Link>

          {/* Description */}
          <p className="text-gray-700 mt-2 leading-relaxed">
            {community.description}
          </p>

          {/* Created At */}
          <p className="text-xs text-gray-500 mt-3">
            Created on {new Date(community.created_at).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
};
