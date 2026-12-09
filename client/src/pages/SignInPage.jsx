import { useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { loadTheme } from '../features/themeSlice'
import { ArrowLeftIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Login from './Login'

const SignInPage = () => {
    const dispatch = useDispatch()
    const { isLoaded, isSignedIn } = useAuth()

    useEffect(() => {
        dispatch(loadTheme())
    }, [])

    // Once signed in (or already signed in), go to the app
    if (isLoaded && isSignedIn) {
        return <Navigate to="/dashboard" replace />
    }

    return (
        <div className="relative">
            <Link
                to="/"
                className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 text-sm text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
                <ArrowLeftIcon size={15} />
                Back to home
            </Link>

            <Login />
        </div>
    )
}

export default SignInPage
