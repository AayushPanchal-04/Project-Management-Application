import { useState } from "react";
import { Building2Icon, XIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import api from "../configs/api";
import { addWorkspace } from "../features/workspaceSlice";
import { useAuth } from "../context/AuthContext";

// Create-workspace form. Renders as a modal, or inline (full page) when `inline` is set.
const CreateWorkspaceDialog = ({ isOpen = true, onClose, inline = false }) => {
    const { getToken } = useAuth();
    const dispatch = useDispatch();
    const [form, setForm] = useState({ name: "", description: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const { data } = await api.post("/api/workspaces", form, { headers: { Authorization: `Bearer ${await getToken()}` } });
            dispatch(addWorkspace(data.workspace));
            localStorage.setItem("currentWorkspaceId", data.workspace.id);
            toast.success(data.message);
            setForm({ name: "", description: "" });
            onClose?.();
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const card = (
        <div className="relative bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl p-6 w-full max-w-md text-zinc-900 dark:text-zinc-200">
            {!inline && (
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200">
                    <XIcon className="size-5" />
                </button>
            )}
            <h2 className="text-xl font-bold flex items-center gap-2 mb-1">
                <Building2Icon className="size-5" /> Create Workspace
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">
                {inline ? "Create your first workspace to get started." : "Workspaces group your projects and team members."}
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="text-sm font-medium">Workspace name</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Acme Inc." className="w-full mt-1 px-3 py-2 rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 text-sm focus:outline-none focus:border-blue-500" required autoFocus />
                </div>
                <div>
                    <label className="text-sm font-medium">Description <span className="text-zinc-400">(optional)</span></label>
                    <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full mt-1 px-3 py-2 rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                    {!inline && (
                        <button type="button" onClick={onClose} className="px-5 py-2 rounded text-sm border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">Cancel</button>
                    )}
                    <button type="submit" disabled={isSubmitting} className="px-5 py-2 rounded text-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white disabled:opacity-50 hover:opacity-90 transition">
                        {isSubmitting ? "Creating..." : "Create Workspace"}
                    </button>
                </div>
            </form>
        </div>
    );

    if (inline) return card;

    return (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur flex items-center justify-center z-50">
            {card}
        </div>
    );
};

export default CreateWorkspaceDialog;
