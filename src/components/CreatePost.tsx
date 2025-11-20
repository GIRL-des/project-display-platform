// src/components/CreatePost.tsx
import type { ChangeEvent } from "react";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase-client";
import { useAuth } from "../context/AuthContext";
import type { Community } from "./CommunityList";
import { fetchCommunities } from "./CommunityList";

interface PostInput {
  title: string;
  content: string;
  avatar_url: string | null;
  community_id?: number | null;
  repo_url?: string | null;
  project_demo_images?: string[] | null;
}

const sanitizeFileName = (name: string) =>
  name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");

const createPost = async (post: PostInput, imageFile: File, demoFiles: File[]) => {
  const bannerPath = `${post.title}-${Date.now()}-${sanitizeFileName(imageFile.name)}`;
  const bucket = supabase.storage.from("post-images");

  const { error: uploadError } = await bucket.upload(bannerPath, imageFile);
  if (uploadError) throw new Error(uploadError.message);

  const { data: bannerUrl } = bucket.getPublicUrl(bannerPath);
  const bannerPublicUrl = bannerUrl?.publicUrl ?? null;

  let demoImageUrls: string[] = [];

  if (demoFiles.length > 0) {
    const uploads = demoFiles.map(async (file) => {
      const path = `demo-${Date.now()}-${sanitizeFileName(file.name)}`;
      const { error } = await bucket.upload(path, file);
      if (error) throw new Error(error.message);

      const { data } = bucket.getPublicUrl(path);
      return data.publicUrl;
    });

    demoImageUrls = await Promise.all(uploads);
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      ...post,
      image_url: bannerPublicUrl,
      repo_url: post.repo_url ?? null,
      project_demo_images: demoImageUrls.length ? demoImageUrls : null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const CreatePost = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [communityId, setCommunityId] = useState<number | null>(null);
  const [repoUrl, setRepoUrl] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const [demoFiles, setDemoFiles] = useState<File[]>([]);
  const [demoPreviews, setDemoPreviews] = useState<string[]>([]);

  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: communities } = useQuery<Community[], Error>({
    queryKey: ["communities"],
    queryFn: fetchCommunities,
  });

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: { post: PostInput; imageFile: File; demoFiles: File[] }) =>
      createPost(data.post, data.imageFile, data.demoFiles),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  // ⭐ HANDLE BANNER FILE
  const handleBannerFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);

    if (file) setBannerPreview(URL.createObjectURL(file));
    else setBannerPreview(null);
  };

  // ⭐ HANDLE DEMO FILES
  const handleDemoFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setDemoFiles(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setDemoPreviews(previews);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    mutate({
      post: {
        title,
        content,
        avatar_url: user?.user_metadata?.avatar_url || null,
        community_id: communityId,
        repo_url: repoUrl || null,
      },
      imageFile: selectedFile,
      demoFiles,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">

      {/* TITLE */}
      <div>
        <label className="block font-medium">Title</label>
        <input
          type="text"
          className="w-full bg-[#F9F8F6] border border-black/10 p-2 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      {/* CONTENT */}
      <div>
        <label className="block font-medium">Content</label>
        <textarea
          rows={5}
          className="w-full bg-[#F9F8F6] border border-black/10 p-2 rounded"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </div>

      {/* REPO */}
      <div>
        <label className="block font-medium">GitHub Repo (optional)</label>
        <input
          type="url"
          className="w-full bg-[#F9F8F6] border border-black/10 p-2 rounded"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
        />
      </div>

      {/* COMMUNITY */}
      <div>
        <label className="block font-medium">Select Community</label>
        <select
          className="w-full bg-[#F9F8F6] border border-black/10 p-2 rounded"
          onChange={(e) => setCommunityId(Number(e.target.value))}
        >
          <option value="">-- Select --</option>
          {communities?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* BANNER UPLOAD */}
      <div>
        <label className="block font-medium">Banner Image</label>
        <input type="file" accept="image/*" onChange={handleBannerFile} />

        {/* ⭐ Banner Preview */}
        {bannerPreview && (
          <img
            src={bannerPreview}
            alt="Banner Preview"
            className="w-40 h-28 object-cover rounded-md mt-3 border shadow-sm"
          />
        )}
      </div>

      {/* DEMO IMAGES UPLOAD */}
      <div>
        <label className="block font-medium">Project Demo Images</label>
        <input type="file" multiple accept="image/*" onChange={handleDemoFiles} />

        {/* ⭐ Demo Previews */}
        {demoPreviews.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-3">
            {demoPreviews.map((url, idx) => (
              <img
                key={idx}
                src={url}
                className="w-24 h-24 object-cover rounded-md border shadow-sm"
              />
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-[#C9B59C] text-black py-2 rounded-md font-semibold"
      >
        {isPending ? "Creating..." : "Create Post"}
      </button>

      {isError && <p className="text-red-500">Error creating post.</p>}
    </form>
  );
};
