import { useQuery } from "@tanstack/react-query";
import { Post } from "./PostList";
import { supabase } from "../supabase-client";

interface Props {
    postId: number;
}

const fetchPostById = async (id:number): Promise<Post> => {
 const {data, error} = await supabase
 .from("posts")
 .select("*")
 .eq("id",id)
 .single();

 if (error) throw new Error(error.message)

    return data as Post;
};



export const PostDetail = ({ postId } : Props) => {
    const { data, error, isLoading} = useQuery<Post , Error>({
        queryKey: ["posts"],
          queryFn: () => fetchPostById( postId ),
    
    });
    

    return <div className="pt-10">
            
        </div>

    
};