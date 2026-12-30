import { Link } from 'react-router-dom';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { Button } from "@/components/ui"

const Header = () => {
    const { signOut } = useAuthenticator((context) => [context.user])
    return (
        <header className="flex flex-row items-center justify-between px-4 py-2 bg-sky-500/50 text-white">
            <Link to="/" className="font-black"><h1>Travel App</h1></Link>
            <Button type="button" onClick={signOut}>Sign out</Button>
        </header>
    )
}

export default Header