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
    const [username, setUsername] = React.useState('');
    const [loading, setLoading] = React.useState(false);

    React.useEffect(() => {
        // Auto redirect if already logged in
        if (window.Store.getUser()) {
            window.location.href = 'dashboard.html';
        }
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        if (!username.trim()) return;
        
        setLoading(true);
        // Simulate login delay
        setTimeout(() => {
            window.Store.login(username);
            window.location.href = 'dashboard.html';
        }, 800);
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
                <div>
                     {/* Placeholder for future links */}
                </div>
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
                            <h3 className="font-semibold text-gray-900 mb-4">Start Earning Today</h3>
                            <form onSubmit={handleLogin} className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="block text-sm font-medium text-gray-700">Choose a Username</label>
                                        <button 
                                            type="button"
                                            onClick={() => setUsername('admin')}
                                            className="text-xs text-[var(--primary-color)] hover:underline"
                                        >
                                            Use Admin Account
                                        </button>
                                    </div>
                                    <input 
                                        type="text" 
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g. money_maker_99"
                                    />
                                </div>
                                <button type="submit" className="w-full btn btn-primary py-3" disabled={loading}>
                                    {loading ? (
                                        <>
                                            <div className="animate-spin icon-loader-2"></div>
                                            <span>Creating Account...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Start Earning Now</span>
                                            <div className="icon-arrow-right"></div>
                                        </>
                                    )}
                                </button>
                            </form>
                            <p className="text-xs text-center text-gray-500 mt-4">
                                By joining, you agree to our Terms of Service.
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