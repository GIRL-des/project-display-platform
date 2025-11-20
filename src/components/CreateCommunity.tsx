import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../supabase-client";

interface CommunityInput {
  name: string;
  description: string;
}

const createCommunity = async (community: CommunityInput) => {
  const { error, data } = await supabase.from("communities").insert(community);
  if (error) throw new Error(error.message);
  return data;
};

export const CreateCommunity = () => {
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: createCommunity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
      navigate("/communities");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ name, description });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full space-y-6"
    >


      {/* Community Name */}
      <div className="space-y-2">
        <label htmlFor="name" className="text-lg font-semibold text-black">
          Community Name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-3 rounded-lg border border-[#D9CFC7] bg-white text-black placeholder-gray-500 focus:ring-2 focus:ring-[#C9B59C] outline-none transition"
          placeholder="E.g., AI Builders, Python Devs"
          required
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label htmlFor="description" className="text-lg font-semibold text-black">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 rounded-lg border border-[#D9CFC7] bg-white text-black placeholder-gray-500 focus:ring-2 focus:ring-[#C9B59C] outline-none transition"
          placeholder="Describe what this community is about…"
        />
      </div>

      {/* Button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 rounded-lg text-lg font-semibold text-black bg-[#C9B59C] hover:bg-[#BCA588] transition shadow-sm"
      >
        {isPending ? "Creating..." : "Create Community"}
      </button>

      {isError && (
        <p className="text-red-600 text-center">Error creating community.</p>
      )}
    </form>
  );
};
