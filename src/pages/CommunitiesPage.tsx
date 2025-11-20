import { CommunityList } from "../components/CommunityList";

export const CommunitiesPage = () => {
  return (
    <div className="min-h-screen bg-[#F9F8F6] pt-24 pb-10 px-4">

      {/* Heading */}
      <h2 className="text-4xl md:text-5xl font-bold mb-10 text-center">
        <span className="bg-gradient-to-r from-[#C9B59C] to-[#D9CFC7] bg-clip-text text-transparent">
          Communities
        </span>
      </h2>

      {/* Wrapper Card */}
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-[#EFE9E3] p-6 md:p-10">
        <CommunityList />
      </div>
      
    </div>
  );
};
