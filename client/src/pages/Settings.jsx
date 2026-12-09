import { useEffect, useState } from "react";
import { UserIcon, Shield, Save, LogOut, KeyRound } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const inputClass = "w-full sm:max-w-sm p-2 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white";
const cardClass = "bg-gray-100 dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-gray-300 dark:border-zinc-800 rounded-lg p-6 space-y-6";

export default function Settings() {
    const { user, updateProfile, logout } = useAuth();

    const [name, setName] = useState("");
    const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [isUpdating, setIsUpdating] = useState(false);
    const [activeTab, setActiveTab] = useState("profile");

    useEffect(() => {
        if (user) setName(user.name);
    }, [user]);

    const run = async (fn) => {
        setIsUpdating(true);
        try {
            await fn();
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleUpdateProfile = (e) => {
        e.preventDefault();
        run(async () => {
            await updateProfile({ name });
            toast.success("Profile updated");
        });
    };

    const handleChangePassword = (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }
        run(async () => {
            await updateProfile({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
            setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
            toast.success("Password changed");
        });
    };

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to log out?")) {
            logout();
        }
    };

    if (!user) return null;

    const createdAt = new Date(user.createdAt);

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
                <p className="text-gray-500 dark:text-zinc-400">
                    Manage your account settings and preferences
                </p>
            </div>

            {/* Tabs */}
            <div className="space-y-6">
                <div className="inline-flex gap-2 bg-gray-100 dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-gray-300 dark:border-zinc-800 rounded-lg p-1">
                    {[
                        { key: "profile", icon: <UserIcon className="w-4 h-4" />, label: "Profile" },
                        { key: "account", icon: <Shield className="w-4 h-4" />, label: "Account" },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm ${activeTab === tab.key
                                ? "bg-gray-300 dark:bg-zinc-800 text-gray-900 dark:text-white"
                                : "text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Profile Tab */}
                {activeTab === "profile" && (
                    <div className={cardClass}>
                        <h2 className="text-gray-900 dark:text-white text-lg font-semibold mb-4">Profile Information</h2>
                        <div className="flex items-center gap-6">
                            <img src={user.image} className="w-20 h-20 rounded-full" alt="Profile Image" />
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{user.name}</h3>
                                <p className="text-gray-500 dark:text-zinc-400">{user.email}</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div className="space-y-2">
                                <label htmlFor="fullName" className="block text-sm text-gray-700 dark:text-zinc-300">Full Name</label>
                                <input id="fullName" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="email" className="block text-sm text-gray-700 dark:text-zinc-300">Email Address</label>
                                <input id="email" value={user.email} disabled className="w-full sm:max-w-sm p-2 rounded-md bg-gray-200 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-500 dark:text-zinc-400" />
                                <p className="text-xs text-gray-500 dark:text-zinc-400">Email cannot be changed.</p>
                            </div>

                            {name.trim() !== user.name && (
                                <button type="submit" disabled={isUpdating} className="flex items-center text-sm gap-2 px-5 py-2 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white disabled:opacity-60">
                                    <Save className="w-4 h-4" />
                                    {isUpdating ? "Saving..." : "Save Changes"}
                                </button>
                            )}
                        </form>
                    </div>
                )}

                {/* Account Tab */}
                {activeTab === "account" && (
                    <div className={cardClass}>
                        <h2 className="text-gray-900 dark:text-white text-lg font-semibold mb-4">Account Settings</h2>
                        <div className="p-4 bg-white dark:bg-zinc-900 rounded-lg">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Account</h4>
                            <p className="text-gray-500 dark:text-zinc-400 text-sm">
                                Member since {createdAt.toLocaleDateString()}
                            </p>
                        </div>

                        <form onSubmit={handleChangePassword} className="p-4 bg-white dark:bg-zinc-900 rounded-lg space-y-3">
                            <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><KeyRound className="w-4 h-4" /> Change Password</h4>
                            <input type="password" placeholder="Current password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className={inputClass} required autoComplete="current-password" />
                            <input type="password" placeholder="New password (min 6 characters)" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className={inputClass} required minLength={6} autoComplete="new-password" />
                            <input type="password" placeholder="Confirm new password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} className={inputClass} required minLength={6} autoComplete="new-password" />
                            <button type="submit" disabled={isUpdating} className="flex items-center text-sm gap-2 px-5 py-2 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white disabled:opacity-60">
                                {isUpdating ? "Saving..." : "Update Password"}
                            </button>
                        </form>

                        <div className="p-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-lg">
                            <h4 className="font-semibold text-red-600 dark:text-red-400 mb-2">Sign Out</h4>
                            <p className="text-gray-500 dark:text-zinc-400 text-sm mb-4">
                                End your session on this device.
                            </p>
                            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white">
                                <LogOut className="w-4 h-4" />
                                Log Out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
