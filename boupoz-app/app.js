// Important: DO NOT remove this `ErrorBoundary` component.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Something went wrong</h1>
            <button onClick={() => window.location.reload()} className="btn btn-primary">Reload Page</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function LandingPage() {
    const [mode, setMode] = React.useState('login');
    const [username, setUsername] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState('');
    const [refCode, setRefCode] = React.useState('');
    const [showPassword, setShowPassword] = React.useState(false);

    React.useEffect(() => {
        // Auto redirect if already logged in
        if (window.Store.getUser()) {
            window.location.href = 'dashboard.html';
            return;
        }

        // Check for referral code in URL
        const ref = window.Store.getRefCodeFromURL();
        if (ref) {
            setRefCode(ref);
            setMode('signup');
        }
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!username.trim() || !password.trim()) {
            setError('Please fill in all fields.');
            return;
        }

        setLoading(true);
        setError('');

        setTimeout(() => {
            try {
                if (mode === 'login') {
                    window.Store.login(username, password);
                } else {
                    window.Store.register(username, password, refCode);
                }
                window.location.href = 'dashboard.html';
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        }, 600);
    };

    return (
        <div className="min-h-screen flex flex-col" data-name="landing-page" data-file="app.js">
            <nav className="w-full px-6 py-4 flex items-center justify-between bg-white border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[var(--primary-color)] rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-lg">B</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight text-gray-900">Boupoz</span>
                </div>
                <div></div>
            </nav>

            <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-6 md:p-12 max-w-6xl mx-auto w-full gap-12">
                <div className="flex-1 max-w-lg space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-[var(--primary-color)] text-sm font-medium">
                        <div className="icon-sparkles text-xs"></div>
                        <span>Earn Money From Home</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                        Complete Simple Tasks & <span className="text-[var(--primary-color)]">Get Paid Daily</span>
                    </h1>
                    <p className="text-lg text-gray-600">
                        Join thousands of users earning up to 6,000 per month by doing tasks like transcription, writing, and data entry.
                    </p>

                    <div className="pt-4">
                        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 max-w-sm">
                            {/* Mode Toggle */}
                            <div className="flex bg-gray-100 rounded-lg p-1 mb-5">
                                <button
                                    type="button"
                                    onClick={() => { setMode('login'); setError(''); }}
                                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
                                >
                                    Log In
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setMode('signup'); setError(''); }}
                                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'signup' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
                                >
                                    Sign Up
                                </button>
                            </div>

                            <h3 className="font-semibold text-gray-900 mb-4">
                                {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
                            </h3>

                            {refCode && mode === 'signup' && (
                                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
                                    <div className="icon-user-plus text-green-600"></div>
                                    <span>You were invited! Referral code: <strong>{refCode}</strong></span>
                                </div>
                            )}

                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
                                    <div className="icon-circle-alert text-red-500"></div>
                                    <span>{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="input-field"
                                        placeholder={mode === 'login' ? 'Enter your username' : 'Choose a username'}
                                        autoComplete="username"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="input-field pr-10"
                                            placeholder={mode === 'login' ? 'Enter your password' : 'Create a password (min 4 chars)'}
                                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <div className={`text-lg icon-${showPassword ? 'eye-off' : 'eye'}`}></div>
                                        </button>
                                    </div>
                                </div>

                                {mode === 'signup' && !refCode && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Referral Code <span className="text-gray-400">(optional)</span></label>
                                        <input
                                            type="text"
                                            value={refCode}
                                            onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                                            className="input-field"
                                            placeholder="e.g. BPZ4A8K2M"
                                        />
                                    </div>
                                )}

                                <button type="submit" className="w-full btn btn-primary py-3" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <div className="animate-spin icon-loader-2"></div>
                                            <span>{mode === 'login' ? 'Logging in...' : 'Creating Account...'}</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>{mode === 'login' ? 'Log In' : 'Sign Up & Start Earning'}</span>
                                            <div className="icon-arrow-right"></div>
                                        </>
                                    )}
                                </button>
                            </form>
                            <p className="text-xs text-center text-gray-500 mt-4">
                                {mode === 'login' ? (
                                    <>Don't have an account? <button type="button" onClick={() => { setMode('signup'); setError(''); }} className="text-[var(--primary-color)] hover:underline font-medium">Sign up</button></>
                                ) : (
                                    <>Already have an account? <button type="button" onClick={() => { setMode('login'); setError(''); }} className="text-[var(--primary-color)] hover:underline font-medium">Log in</button></>
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 hidden md:block relative">
                   <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-100 rounded-full blur-3xl opacity-50 -z-10"></div>
                   <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-4 mt-8">
                           <div className="bg-white p-4 rounded-xl shadow-md flex items-center gap-3 animate-bounce" style={{animationDuration: '3s'}}>
                               <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                   <div className="icon-check"></div>
                               </div>
                               <div>
                                   <div className="text-xs text-gray-500">Task Completed</div>
                                   <div className="font-bold text-gray-900">+50.00 Earned</div>
                               </div>
                           </div>
                           <div className="bg-white p-4 rounded-xl shadow-lg h-48 flex flex-col justify-between">
                                <div className="icon-chart-bar text-indigo-200 text-4xl mb-2"></div>
                                <div>
                                    <div className="text-sm font-medium text-gray-500">Daily ROI</div>
                                    <div className="text-2xl font-bold text-gray-900">100% Guaranteed</div>
                                </div>
                           </div>
                       </div>
                       <div className="space-y-4">
                            <div className="bg-white p-4 rounded-xl shadow-lg h-48 flex flex-col justify-between bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                                <div>
                                    <div className="text-white/80 text-sm font-medium">Total Paid Out</div>
                                    <div className="text-3xl font-bold mt-1">$4.2M+</div>
                                </div>
                                <div className="flex -space-x-2">
                                    {[1,2,3,4].map(i => (
                                        <div key={i} className="w-8 h-8 rounded-full bg-white/20 border-2 border-indigo-400"></div>
                                    ))}
                                </div>
                           </div>
                           <div className="bg-white p-4 rounded-xl shadow-md flex items-center gap-3">
                               <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                                   <div className="icon-trophy"></div>
                               </div>
                               <div>
                                   <div className="text-xs text-gray-500">Top Earner</div>
                                   <div className="font-bold text-gray-900">Alex_K just earned 200</div>
                                </div>
                           </div>
                       </div>
                   </div>
                </div>
            </div>

            <footer className="bg-white border-t border-gray-100 py-8 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} Boupoz Inc. All rights reserved.</p>
            </footer>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <LandingPage />
  </ErrorBoundary>
);
