import { CreateCommunity } from "../components/CreateCommunity";

export const CreateCommunityPage = () => {
  return (
    <div className="pt-24 pb-10 px-4 min-h-screen bg-[#F9F8F6]">
      
      {/* Heading */}
      <h2 className="text-4xl md:text-5xl font-bold mb-10 text-center">
        <span className="bg-gradient-to-r from-[#C9B59C] to-[#D9CFC7] bg-clip-text text-transparent">
          Create Community
        </span>
      </h2>

      {/* Card wrapper */}
      <div className="max-w-3xl mx-auto bg-white shadow-md rounded-xl p-6 md:p-8 border border-[#EFE9E3]">
        <CreateCommunity />
      </div>
    </div>
  );
};
