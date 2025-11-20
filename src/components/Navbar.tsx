// src/components/Navbar.tsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { signInWithGitHub, signOut, user } = useAuth();

  const displayName = (user?.user_metadata as any)?.user_name || user?.email || "Account";

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        background: "linear-gradient(180deg, rgba(249,248,246,0.98), rgba(239,233,227,0.95))",
        backdropFilter: "saturate(120%) blur(6px)",
      }}
    >
      <div className="w-full p-3 pl-10">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3">
            <div
              className="w-15 h-15 rounded-md flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #C9B59C, #D9CFC7)",
              }}
            >
              <span className="text-sm font-semibold text-black">DS</span>
            </div>

            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold text-black">
                DEvStop<span className="text-[#C9B59C]">.app</span>
              </span>
              <span className="text-xs text-gray-600 -mt-0.5">Build • Share • Learn</span>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-base text-black hover:text-[#C9B59C] transition">
              Home
            </Link>
            <Link to="/create" className="text-base text-black hover:text-[#C9B59C] transition">
              Create Post
            </Link>
            <Link to="/communities" className="text-base text-black hover:text-[#C9B59C] transition">
              Communities
            </Link>
            <Link to="/community/create" className="text-base text-black hover:text-[#C9B59C] transition">
              Create Community
            </Link>
          </div>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-3">
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt="avatar"
                    className="w-9 h-9 rounded-full object-cover border"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#D9CFC7] flex items-center justify-center text-sm text-black border">
                    {String(displayName)[0]?.toUpperCase() ?? "U"}
                  </div>
                )}

                <div className="flex flex-col">
                  <span className="text-sm font-medium text-black">{displayName}</span>
                  <span className="text-xs text-gray-600">Signed in</span>
                </div>

                <button
                  onClick={signOut}
                  className="ml-2 inline-flex items-center px-3 py-1.5 bg-[#C9B59C] text-black  rounded-md text-sm hover:shadow-sm transition"
                >
                  Sign out
                </button>

              </div>
            ) : (
              <button
                onClick={signInWithGitHub}
                className="inline-flex items-center px-3 py-1.5 bg-black text-[#F9F8F6] rounded-md text-sm hover:opacity-95 transition"
              >
                Sign in with GitHub
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMenuOpen((s) => !s)}
              aria-label="Toggle menu"
              className="p-2 rounded-md bg-[#F9F8F6] border"
            >
              <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                {menuOpen ? (
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile panel */}
      <div className={`md:hidden ${menuOpen ? "block" : "hidden"} border-t`} style={{ background: "#EFE9E3" }}>
        <div className="px-4 pt-3 pb-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-black hover:bg-[#F9F8F6]"
          >
            Home
          </Link>

          <Link
            to="/create"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-black hover:bg-[#F9F8F6]"
          >
            Create Post
          </Link>

          <Link
            to="/communities"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-black hover:bg-[#F9F8F6]"
          >
            Communities
          </Link>

          <Link
            to="/community/create"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-black hover:bg-[#F9F8F6]"
          >
            Create Community
          </Link>

          <div className="border-t pt-3">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {user.user_metadata?.avatar_url ? (
                    <img src={user.user_metadata.avatar_url} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#D9CFC7] flex items-center justify-center text-sm text-black">
                      {String(displayName)[0]?.toUpperCase() ?? "U"}
                    </div>
                  )}

                  <div>
                    <div className="text-sm font-medium text-black">{displayName}</div>
                    <div className="text-xs text-gray-600">Signed in</div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    signOut();
                    setMenuOpen(false);
                  }}
                  className="px-3 py-1.5 bg-[#C9B59C] text-black rounded-md text-sm"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  signInWithGitHub();
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-md bg-black text-[#F9F8F6]"
              >
                Sign in with GitHub
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
