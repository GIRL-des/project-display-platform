import { useParams, useNavigate, Link } from "react-router";
import { PostDetail } from "../components/PostDetail";

export const PostPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F9F8F6] pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Top bar: back + breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-3 py-2 rounded-md bg-white border border-[#EFE9E3] shadow-sm hover:shadow-md transition"
              aria-label="Go back"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Back</span>
            </button>

            <nav className="text-sm text-gray-600" aria-label="Breadcrumb">
              <Link to="/" className="hover:underline text-gray-700">Home</Link>
              <span className="mx-2">/</span>
              <Link to="/communities" className="hover:underline text-gray-700">Communities</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-500">Post</span>
            </nav>
          </div>

          {/* lightweight action (optional) */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-2 rounded-md bg-white border border-[#EFE9E3] text-sm hover:bg-[#EFE9E3] transition"
              title="Print"
            >
              Print
            </button>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="px-3 py-2 rounded-md bg-white border border-[#EFE9E3] text-sm hover:bg-[#EFE9E3] transition"
              title="Scroll to top"
            >
              Top
            </button>
          </div>
        </div>

        {/* Card wrapper */}
        <div className="bg-white border border-[#EFE9E3] rounded-2xl shadow-sm overflow-hidden">
          {/* header area */}
          <div className="px-6 py-6 md:px-10 md:py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#C9B59C] to-[#D9CFC7]">
                Post
              </span>
              <span className="text-black ml-2">Details</span>
            </h1>
            <p className="text-sm text-gray-600">
              Read the full post, view demo images, comments, and repo link.
            </p>
          </div>

          {/* main content area */}
          <div className="px-4 pb-8 md:px-10 md:pb-12">
            <PostDetail postId={Number(id)} />
          </div>
        </div>
      </div>
    </div>
  );
};
