import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google"

const GoogleOAuth = ({ googleClientId, register, signIn, setError }: { googleClientId: string, register: boolean, signIn: (path: 'register' | 'login' | 'google', body: object) => void, setError: (error: string) => void }) => (

    <GoogleOAuthProvider clientId={googleClientId} onScriptLoadError={() => setError('Google sign-in could not load. Use email and password or try again later.')}>
        <GoogleLogin
            text={register ? 'signup_with' : 'signin_with'}
            onSuccess={({ credential }) => {
                if (!credential) {
                    setError('Google did not return a sign-in credential. Please try again.')
                    return
                }
                void signIn('google', { credential })
            }}
            onError={() => setError('Google sign-in failed. Please try again or use email and password.')}
        />
    </GoogleOAuthProvider>
)

export default GoogleOAuth