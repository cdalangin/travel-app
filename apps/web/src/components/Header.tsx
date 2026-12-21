import { Link } from 'react-router-dom';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { Button } from "@/components/ui"

const Header = () => {
    const { signOut } = useAuthenticator((context) => [context.user])
    return (
        <header>
            <Link to="/"><h1>Travel App</h1></Link>
            <Button type="button" onClick={signOut}>Sign out</Button>
        </header>
    )
}

export default Header