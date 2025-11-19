// src/components/CreatePost.tsx
import type { ChangeEvent } from "react";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { supabase } from "../supabase-client";
import { useAuth } from "../context/AuthContext";
import type { Community } from "./CommunityList";
import { fetchCommunities } from "./CommunityList";

interface PostInput {
  title: string;
  content: string;
  avatar_url: string | null;
  community_id?: number | null;
  repo_url?: string | null; // <-- added
}

const createPost = async (post: PostInput, imageFile: File) => {
  const filePath = `${post.title}-${Date.now()}-${imageFile.name}`;

  const { error: uploadError } = await supabase.storage
    .from("post-images")
    .upload(filePath, imageFile);

  if (uploadError) throw new Error(uploadError.message);

  const { data: publicURLData } = supabase.storage
    .from("post-images")
    .getPublicUrl(filePath);

  const publicUrl = publicURLData?.publicUrl ?? null;

  // Insert and return the created row (so repo_url is returned)
  const { data, error } = await supabase
    .from("posts")
    .insert({
      ...post,
      image_url: publicUrl,      // keep existing behavior
      repo_url: post.repo_url ?? null, // explicitly include repo_url
    })
    .select() // ensure the inserted row is returned
    .single();

  if (error) throw new Error(error.message);

  return data;
};

export const CreatePost = () => {
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [communityId, setCommunityId] = useState<number | null>(null);
  const [repoUrl, setRepoUrl] = useState<string>(""); // state for repo url
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { user } = useAuth();

  const { data: communities } = useQuery<Community[], Error>({
    queryKey: ["communities"],
    queryFn: fetchCommunities,
  });

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: { post: PostInput; imageFile: File }) => {
      return createPost(data.post, data.imageFile);
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFile) return;

    mutate({
      post: {
        title,
        content,
        avatar_url: user?.user_metadata?.avatar_url || null,
        community_id: communityId,
        repo_url: repoUrl ? repoUrl : null, // <-- ensure repo_url is sent
      },
      imageFile: selectedFile,
    });
  };

  const handleCommunityChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setCommunityId(value ? Number(value) : null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-4 gap-3">
      <div>
        <label htmlFor="title" className="block mb-2 font-medium">
          Title
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-white/20 bg-transparent p-2 rounded"
          required
        />
      </div>
      <div>
        <label htmlFor="content" className="block mb-2 font-medium">
          Content
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full border border-white/20 bg-transparent p-2 rounded"
          rows={5}
          required
        />
      </div>

      <div>
        <label htmlFor="repo" className="block mb-2 font-medium">
          git_repo(optional)
        </label>
        <input
          className="w-full border border-white/20 bg-transparent p-2 rounded"
          id="repo"
          type="url"
          placeholder="https://github.com/username/repo"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
        />
      </div>

      <div className="gap-5">
        <label className="p-2 "> Select Community</label>
        <select
          id="community"
          onChange={handleCommunityChange}
          className="w-full border border-white/20 bg-transparent p-2 rounded"
        >
          <option value={""}> -- Choose a Community -- </option>

          {communities?.map((community, key) => (
            <option className="text-black p-1 w-10" key={key} value={community.id}>
              {community.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="image" className="block mb-2 font-medium">
          Upload Image
        </label>
        <input
          type="file"
          id="image"
          accept="image/*"
          onChange={handleFileChange}
          className="w-full border border-white/20 bg-transparent p-2 rounded"
        />
      </div>
      <button type="submit" className="bg-purple-500 text-white px-4 py-2 rounded cursor-pointer" disabled={isPending}>
        {isPending ? "Creating..." : "Create Post"}
      </button>

      {isError && <p className="text-red-500"> Error creating post.</p>}
    </form>
  );
};
