import {User} from "@supabase/supabase-js";
import {createContext, useState} from "react";
import { supabase } from "../supabase-client";


interface AuthContextType {

    user: User | null;
    signInWithGitHub:() => void;
    signOut:() => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({children}:{children : React.ReactNode})=>{

const [user, setUser] = useState<User | null>(null);

const signInWithGitHub =  () => {

    supabase.auth.signInWithOAuth({ Provider: "github"});
};
const signOut = () => {};

    return (
    <AuthContext.Provider value={{user, signInWithGitHub, signOut}}>
        {""}
    {children}{""}
     </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};





