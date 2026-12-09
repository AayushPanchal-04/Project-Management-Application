import { useEffect, useRef, useState } from "react";
import { LogOutIcon, SettingsIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Avatar button with a small account dropdown
const UserMenu = () => {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!user) return null;

    return (
        <div className="relative" ref={menuRef}>
            <button onClick={() => setIsOpen((prev) => !prev)} className="size-8 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-blue-500/40 transition">
                <img src={user.image} alt={user.name} className="size-full object-cover" />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-60 z-50 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-lg overflow-hidden">
                    <div className="flex items-center gap-3 p-3 border-b border-gray-200 dark:border-zinc-700">
                        <img src={user.image} alt={user.name} className="size-9 rounded-full" />
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 dark:text-zinc-400 truncate">{user.email}</p>
                        </div>
                    </div>
                    <button onClick={() => { setIsOpen(false); navigate("/settings"); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-zinc-200 hover:bg-gray-100 dark:hover:bg-zinc-800">
                        <SettingsIcon className="size-4" /> Manage account
                    </button>
                    <button onClick={() => { setIsOpen(false); logout(); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-zinc-800">
                        <LogOutIcon className="size-4" /> Sign out
                    </button>
                </div>
            )}
        </div>
    );
};

export default UserMenu;
