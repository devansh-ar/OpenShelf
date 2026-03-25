"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-[#12121a] border-b border-white/10 sticky top-0 z-50 backdrop-blur-md bg-opacity-80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            OpenShelf
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/browse" className="text-gray-400 hover:text-white transition-colors">
              Browse
            </Link>
            {user ? (
              <>
                <Link href="/submit" className="text-gray-400 hover:text-white transition-colors">
                  Submit
                </Link>
                <Link href="/bookmarks" className="text-gray-400 hover:text-white transition-colors">
                  Bookmarks
                </Link>
                <Link href={`/profile/${user.id}`} className="text-gray-400 hover:text-white transition-colors">
                  Profile
                </Link>
                <button onClick={logout} className="text-gray-400 hover:text-white transition-colors">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-400 hover:text-white transition-colors">
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-gray-400"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-2 border-t border-white/10 pt-3">
            <Link href="/browse" className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
              Browse
            </Link>
            {user ? (
              <>
                <Link href="/submit" className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Submit
                </Link>
                <Link href="/bookmarks" className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Bookmarks
                </Link>
                <Link href={`/profile/${user.id}`} className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Profile
                </Link>
                <button onClick={() => { logout(); setMenuOpen(false); }} className="text-gray-400 hover:text-white py-2 text-left">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link href="/signup" className="text-gray-400 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
