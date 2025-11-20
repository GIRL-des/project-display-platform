import { useParams } from "react-router";
import { CommunityDisplay } from "../components/CommunityDisplay";

export const CommunityPage = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-screen bg-[#F9F8F6] pt-24 pb-10 px-4">

      {/* Page Heading */}
      <h2 className="text-4xl md:text-5xl font-bold text-center mb-10">
        <span className="bg-gradient-to-r from-[#C9B59C] to-[#D9CFC7] bg-clip-text text-transparent">
          Community
        </span>
      </h2>

      {/* Card Wrapper for Clean UI */}
      <div className="max-w-5xl mx-auto bg-white border border-[#EFE9E3] shadow-sm rounded-xl p-6 md:p-10">
        <CommunityDisplay communityId={Number(id)} />
      </div>

    </div>
  );
};
