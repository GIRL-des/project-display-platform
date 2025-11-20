import { PostList } from "../components/PostList";

export const Home = () => {
  return (
    <div className="w-full pt-24 pb-10 min-h-screen"
         style={{ backgroundColor: "#F9F8F6" }}>
      
      {/* Title */}
      <h2 
        className="text-5xl md:text-6xl font-extrabold mb-10 text-center tracking-tight"
        style={{
          background: "linear-gradient(to right, #C9B59C, #8B7355)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        Recent Posts
      </h2>

      {/* Content Container */}
      <div className="max-w-6xl mx-auto px-4">
        <PostList />
      </div>
    </div>
  );
};
