import { useState } from "react";
import { Loader2Icon, LockIcon, MailIcon, UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const { login, register } = useAuth();
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isLogin = mode === "login";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isLogin) {
                await login(form.email, form.password);
            } else {
                await register(form.name, form.email, form.password);
            }
            toast.success(isLogin ? "Welcome back!" : "Account created");
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass = "w-full pl-10 pr-3 py-2.5 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500";

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950 px-4">
            <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm p-8">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {isLogin ? "Sign in" : "Create your account"}
                </h1>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 mb-6">
                    {isLogin ? "Welcome back! Please sign in to continue." : "Sign up to start managing your projects."}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div className="relative">
                            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                            <input type="text" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} required autoComplete="name" />
                        </div>
                    )}
                    <div className="relative">
                        <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                        <input type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} required autoComplete="email" />
                    </div>
                    <div className="relative">
                        <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} required minLength={6} autoComplete={isLogin ? "current-password" : "new-password"} />
                    </div>

                    <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-60 transition">
                        {isSubmitting && <Loader2Icon className="size-4 animate-spin" />}
                        {isLogin ? "Sign in" : "Sign up"}
                    </button>
                </form>

                <p className="text-sm text-center text-gray-500 dark:text-zinc-400 mt-6">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                    <button type="button" onClick={() => setMode(isLogin ? "register" : "login")} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                        {isLogin ? "Sign up" : "Sign in"}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Login;
