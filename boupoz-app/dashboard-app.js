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

// --- Shared Components ---

function Alert({ type = 'info', message, onClose }) {
    if (!message) return null;

    const bgColors = {
        info: 'bg-blue-50 text-blue-800 border-blue-200',
        success: 'bg-green-50 text-green-800 border-green-200',
        error: 'bg-red-50 text-red-800 border-red-200',
        warning: 'bg-yellow-50 text-yellow-800 border-yellow-200'
    };
    
    const icons = {
        info: 'info',
        success: 'circle-check',
        error: 'circle-alert',
        warning: 'triangle-alert'
    };

    return (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg border shadow-lg flex items-start gap-3 max-w-sm animate-fade-in ${bgColors[type]}`}>
            <div className={`icon-${icons[type]} mt-0.5 text-lg shrink-0`}></div>
            <div className="flex-1 text-sm font-medium">{message}</div>
            <button onClick={onClose} className="hover:opacity-70">
                <div className="icon-x text-sm"></div>
            </button>
        </div>
    );
}

function Layout({ children, activePage }) {
    const [user, setUser] = React.useState(window.Store.getUser());
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    React.useEffect(() => {
        const handleUpdate = () => setUser(window.Store.getUser());
        window.addEventListener('userUpdated', handleUpdate);
        return () => window.removeEventListener('userUpdated', handleUpdate);
    }, []);

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
        { id: 'tasks', label: 'Tasks', icon: 'clipboard-list' },
        { id: 'wallet', label: 'Wallet', icon: 'wallet' },
        { id: 'levels', label: 'Upgrade Levels', icon: 'trophy' },
        { id: 'profile', label: 'Profile & Referrals', icon: 'user' },
    ];

    if (user && user.isAdmin) {
        navItems.push({ id: 'admin', label: 'Admin Panel', icon: 'shield-check' });
    }

    const handleNav = (page) => {
        window.location.hash = page;
        setIsMobileMenuOpen(false);
    };

    return (
        <div className="min-h-screen flex bg-[var(--bg-color)]">
            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>
            )}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-[var(--sidebar-width)] bg-white border-r border-gray-200 transform transition-transform duration-200 lg:transform-none ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
                <div className="h-16 flex items-center px-6 border-b border-gray-100 shrink-0">
                    <div className="w-8 h-8 bg-[var(--primary-color)] rounded-lg flex items-center justify-center mr-3">
                        <span className="text-white font-bold text-lg">B</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight">Boupoz</span>
                </div>

                <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => handleNav(item.id)}
                            className={`w-full nav-item ${activePage === item.id ? 'active' : ''}`}
                        >
                            <div className={`icon-${item.icon} text-lg`}></div>
                            <span>{item.label}</span>
                        </button>
                    ))}
                    
                    {/* Support Section */}
                    <div className="pt-6 mt-6 border-t border-gray-100">
                        <div className="px-4 text-xs font-semibold text-gray-400 uppercase mb-2">Support</div>
                        <a 
                            href="https://wa.me/254717005857" 
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full flex items-center gap-3 px-4 py-3 text-green-600 rounded-lg hover:bg-green-50 transition-colors mb-1"
                        >
                            <div className="icon-message-circle text-lg"></div>
                            <span>WhatsApp Us</span>
                        </a>
                         <a 
                            href="mailto:salesbeardo.co.ke@gmail.com" 
                            className="w-full flex items-center gap-3 px-4 py-3 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                        >
                            <div className="icon-mail text-lg"></div>
                            <span>Email Ticket</span>
                        </a>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 shrink-0">
                    <div className="bg-indigo-50 rounded-xl p-4 mb-4">
                        <div className="text-xs font-semibold text-indigo-600 uppercase mb-1">Balance</div>
                        <div className="text-2xl font-bold text-[var(--primary-color)]">
                            {user ? user.balance.toLocaleString() : 0} KES
                        </div>
                    </div>
                    <button onClick={() => window.Store.logout()} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                        <div className="icon-log-out text-lg"></div>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 shrink-0">
                    <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                        <div className="icon-menu text-xl"></div>
                    </button>

                    <div className="hidden lg:flex items-center text-sm text-gray-500">
                        Welcome back, <span className="font-semibold text-gray-900 ml-1">{user ? user.username : 'User'}</span>
                    </div>

                    <div className="flex items-center gap-4">
                        {user && user.isAdmin && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded uppercase">Admin</span>
                        )}
                         <a href="https://wa.me/254717005857" target="_blank" className="hidden md:flex items-center gap-2 text-sm font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors">
                            <div className="icon-message-circle text-sm"></div>
                            <span>Help Center</span>
                        </a>
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border border-gray-300">
                            <div className="icon-user text-gray-500"></div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-4 lg:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

function TaskModal({ task, onClose, onComplete }) {
    const [progress, setProgress] = React.useState(0);
    const [status, setStatus] = React.useState('working');

    React.useEffect(() => {
        let interval;
        if (status === 'working') {
            interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        setStatus('verifying');
                        return 100;
                    }
                    return prev + 2;
                });
            }, 50);
        } else if (status === 'verifying') {
            setTimeout(() => {
                onComplete();
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [status, onComplete]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 m-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-100">
                    <div 
                        className="h-full bg-[var(--primary-color)] transition-all duration-100 ease-linear"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <div className="text-center mt-4">
                    {status === 'working' && (
                        <>
                            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                                <div className="icon-loader-2 text-3xl text-[var(--primary-color)] animate-spin"></div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Processing Task...</h3>
                            <p className="text-gray-500 mt-2">Please wait while we verify your task submission.</p>
                        </>
                    )}
                    {status === 'verifying' && (
                        <>
                            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <div className="icon-check text-3xl text-green-600 animate-bounce"></div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Verifying...</h3>
                            <p className="text-gray-500 mt-2">Almost done! Crediting your account.</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

// --- Page Components ---

function AdminPage() {
    const [title, setTitle] = React.useState('');
    const [level, setLevel] = React.useState(1);
    const [reward, setReward] = React.useState('');
    const [alert, setAlert] = React.useState(null);
    const levels = window.Store.getLevels();

    const handleSubmit = (e) => {
        e.preventDefault();
        if(!title || !reward) return;

        const levelInfo = levels[level];
        const newTask = {
            title,
            level: parseInt(level),
            reward: parseInt(reward),
            type: levelInfo.type,
            status: 'pending'
        };

        window.Store.addTask(newTask);
        setAlert({ type: 'success', message: 'Task added successfully!' });
        setTitle('');
        setReward('');
    };

    return (
        <div className="max-w-2xl mx-auto animate-fade-in">
            <Alert {...(alert || {})} onClose={() => setAlert(null)} />
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Admin Task Management</h2>
                <p className="text-gray-500">Add new tasks for users to complete.</p>
            </div>

            <div className="card">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                        <input 
                            type="text" 
                            className="input-field" 
                            placeholder="e.g. Transcribe Audio File #505"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Target Level</label>
                            <select 
                                className="input-field"
                                value={level}
                                onChange={e => {
                                    const l = e.target.value;
                                    setLevel(l);
                                    // Auto suggest reward
                                    setReward(levels[l].taskRate);
                                }}
                            >
                                {Object.values(levels).map(l => (
                                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reward (KES)</label>
                            <input 
                                type="number" 
                                className="input-field" 
                                placeholder="0.00"
                                value={reward}
                                onChange={e => setReward(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-full">
                        <div className="icon-plus"></div> Create Task
                    </button>
                </form>
            </div>
        </div>
    );
}

function DashboardHome({ user }) {
    const levels = window.Store.getLevels();
    const currentLevel = levels[user.level] || { name: 'Free Member', dailyTasks: 0, taskRate: 0 };
    const maxTasks = currentLevel.dailyTasks || 1;
    const progress = (user.tasksCompletedToday / maxTasks) * 100;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                    <p className="text-gray-500">Track your tasks, earnings, and level progress.</p>
                </div>
                <a href="https://wa.me/254717005857" target="_blank" className="btn bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-100">
                    <div className="icon-message-circle"></div> Chat on WhatsApp
                </a>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none shadow-lg relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <div className="icon-wallet text-9xl transform rotate-12 translate-x-4 -translate-y-4"></div>
                    </div>
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <p className="text-indigo-200 text-sm font-medium mb-1">Total Balance</p>
                                <h3 className="text-4xl font-bold tracking-tight">{user.balance.toLocaleString()} <span className="text-lg font-normal text-indigo-200">KES</span></h3>
                            </div>
                            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                <div className="icon-credit-card text-xl text-white"></div>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4">
                            <a href="#wallet" className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-sm py-2 px-3 rounded-lg text-sm font-medium text-center transition-colors">Withdraw</a>
                            <a href="#wallet" className="flex-1 bg-white text-[var(--primary-color)] hover:bg-indigo-50 py-2 px-3 rounded-lg text-sm font-medium text-center transition-colors">Deposit</a>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-gray-500 text-sm font-medium">Daily Tasks</p>
                            <h3 className="text-3xl font-bold mt-1 text-gray-900">{user.tasksCompletedToday} <span className="text-lg text-gray-400 font-normal">/ {maxTasks}</span></h3>
                        </div>
                        <div className={`p-2 rounded-lg ${progress >= 100 ? 'bg-green-100 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                            <div className={`text-xl icon-${progress >= 100 ? 'circle-check' : 'list-todo'}`}></div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-1000 ease-out ${progress >= 100 ? 'bg-green-500' : 'bg-[var(--primary-color)]'}`} style={{ width: `${Math.min(progress, 100)}%` }}></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>{Math.round(progress)}% Completed</span>
                            <span>{maxTasks - user.tasksCompletedToday} Remaining</span>
                        </div>
                    </div>
                </div>

                <div className="card border-l-4 border-l-orange-500">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <p className="text-gray-500 text-sm font-medium">Membership Level</p>
                            <h3 className="text-2xl font-bold mt-1 text-gray-900">{currentLevel.name}</h3>
                        </div>
                        <div className="p-2 bg-orange-50 rounded-lg">
                            <div className="icon-crown text-xl text-orange-500"></div>
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-gray-600">Daily Rate</span>
                            <span className="text-sm font-bold text-gray-900">{currentLevel.taskRate} KES/task</span>
                        </div>
                        <a href="#levels" className="block w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-medium rounded-lg text-center transition-colors border border-gray-200">Upgrade Level</a>
                    </div>
                </div>
            </div>

            <div className="card overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-800">Recent Transactions</h3>
                    <a href="#wallet" className="text-sm text-[var(--primary-color)] font-medium hover:underline">View All</a>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Description</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                                <th className="px-6 py-3 text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {user.history.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-gray-400">No transactions yet.</td>
                                </tr>
                            ) : (
                                user.history.slice(0, 5).map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                                        <td className="px-6 py-3.5"><span className="capitalize">{item.type}</span></td>
                                        <td className="px-6 py-3.5 text-gray-900 font-medium">{item.description}</td>
                                        <td className={`px-6 py-3.5 text-right font-bold font-mono ${item.type === 'income' || item.type === 'deposit' ? 'text-green-600' : 'text-red-600'}`}>{item.type === 'income' || item.type === 'deposit' ? '+' : '-'}{item.amount.toLocaleString()}</td>
                                        <td className="px-6 py-3.5 text-right text-gray-400 text-xs">{new Date(item.date).toLocaleString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function TasksPage({ user }) {
    const [tasks, setTasks] = React.useState([]);
    const [activeTask, setActiveTask] = React.useState(null);
    const [alert, setAlert] = React.useState(null);
    
    const levels = window.Store.getLevels();
    const currentLevel = levels[user.level];

    React.useEffect(() => {
        if (user.level > 0) {
            setTasks(window.Store.getTaskPool(user.level));
        }
    }, [user.level]);

    const handleTaskComplete = () => {
        try {
            const result = window.Store.completeTask(activeTask.id);
            setAlert({ type: 'success', message: `Task completed! Earned ${result.earnings} KES` });
            setActiveTask(null);
            window.dispatchEvent(new Event('userUpdated'));
        } catch (error) {
            setAlert({ type: 'error', message: error.message });
            setActiveTask(null);
        }
    };

    if (user.level === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white rounded-2xl border border-dashed border-gray-300">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <div className="icon-lock text-4xl text-gray-300"></div>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-3">Tasks Locked</h2>
                <p className="text-gray-500 max-w-md mb-8 text-lg">You need to subscribe to a membership level to access high-paying tasks and start earning daily.</p>
                <a href="#levels" className="btn btn-primary px-8 py-3 text-lg shadow-lg shadow-indigo-200">
                    <div className="icon-sparkles"></div> View Membership Plans
                </a>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <Alert {...(alert || {})} onClose={() => setAlert(null)} />
            {activeTask && <TaskModal task={activeTask} onClose={() => setActiveTask(null)} onComplete={handleTaskComplete} />}
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 to-gray-800 text-white p-6 rounded-2xl shadow-lg">
                <div>
                    <h2 className="text-2xl font-bold">Task Center</h2>
                    <p className="text-gray-400 mt-1">Level: <span className="text-white font-semibold">{currentLevel.name}</span> • Rate: <span className="text-green-400 font-semibold">{currentLevel.taskRate} KES/task</span></p>
                </div>
                <div className="text-right">
                    <div className="text-sm text-gray-400 mb-1">Daily Progress</div>
                    <div className="text-2xl font-bold">{user.tasksCompletedToday} <span className="text-gray-500 text-lg">/ {currentLevel.dailyTasks}</span></div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {tasks.length > 0 ? (
                    tasks.map((task) => {
                        const isLocked = user.tasksCompletedToday >= currentLevel.dailyTasks;
                        return (
                            <div key={task.id} className={`bg-white rounded-xl border p-5 transition-all duration-200 ${isLocked ? 'opacity-60 border-gray-100' : 'hover:shadow-md border-gray-200'}`}>
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-lg ${currentLevel.color} flex items-center justify-center text-white shrink-0`}>
                                            <div className="icon-cpu text-xl"></div>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{task.title}</h3>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-500">{task.type}</span>
                                                <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded font-medium">Reward: {task.reward} KES</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setActiveTask(task)} disabled={isLocked} className={`btn ${isLocked ? 'bg-gray-100 text-gray-400' : 'btn-primary'}`}>
                                        {isLocked ? 'Locked' : 'Start'}
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                        <div className="text-gray-400 mb-2">No tasks available for this level yet.</div>
                        <p className="text-sm text-gray-500">Check back later or contact admin.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function WalletPage({ user }) {
    const [amount, setAmount] = React.useState('');
    const [actionType, setActionType] = React.useState('deposit');
    const [alert, setAlert] = React.useState(null);

    const handleTransaction = (e) => {
        e.preventDefault();
        if (!amount || amount <= 0) return;

        if (actionType === 'deposit') {
            window.Store.deposit(Number(amount));
            setAlert({ type: 'success', message: `Successfully deposited ${amount} KES` });
        } else {
            if (amount > user.balance) {
                setAlert({ type: 'error', message: 'Insufficient balance for withdrawal.' });
                return;
            }
            setAlert({ type: 'success', message: `Withdrawal request for ${amount} KES submitted successfully!` });
            window.Store.deposit(-Number(amount));
        }
        setAmount('');
        window.dispatchEvent(new Event('userUpdated'));
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <Alert {...(alert || {})} onClose={() => setAlert(null)} />
            <div className="bg-gray-900 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl">
                 <div className="relative z-10 flex justify-between items-center">
                     <div>
                         <p className="text-gray-400 font-medium mb-1">Available Balance</p>
                         <h1 className="text-5xl font-bold tracking-tight">{user.balance.toLocaleString()} <span className="text-2xl font-normal text-gray-500">KES</span></h1>
                     </div>
                 </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="card h-full">
                        <div className="flex items-center gap-2 mb-6">
                            <button onClick={() => setActionType('deposit')} className={`flex-1 py-2 text-sm font-medium rounded-lg ${actionType === 'deposit' ? 'bg-[var(--primary-color)] text-white' : 'bg-gray-50 text-gray-600'}`}>Deposit</button>
                            <button onClick={() => setActionType('withdraw')} className={`flex-1 py-2 text-sm font-medium rounded-lg ${actionType === 'withdraw' ? 'bg-gray-800 text-white' : 'bg-gray-50 text-gray-600'}`}>Withdraw</button>
                        </div>
                        <form onSubmit={handleTransaction} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (KES)</label>
                                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="input-field" placeholder="0.00" min="1" />
                            </div>
                            <button type="submit" className={`w-full btn ${actionType === 'deposit' ? 'btn-primary' : 'bg-gray-900 text-white'} py-3`}>
                                {actionType === 'deposit' ? 'Proceed to Pay' : 'Submit Request'}
                            </button>
                        </form>
                    </div>
                </div>
                <div className="lg:col-span-2">
                    <div className="card h-full">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Transaction History</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50 text-gray-500 font-medium">
                                    <tr><th className="px-4 py-3">Type</th><th className="px-4 py-3">Description</th><th className="px-4 py-3 text-right">Amount</th></tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                     {user.history.map(item => (
                                        <tr key={item.id}>
                                            <td className="px-4 py-4 capitalize">{item.type}</td>
                                            <td className="px-4 py-4">{item.description}</td>
                                            <td className="px-4 py-4 text-right font-bold">{item.amount.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function LevelsPage({ user }) {
    const levels = window.Store.getLevels();
    const [alert, setAlert] = React.useState(null);

    const handleUpgrade = (levelId) => {
        if (confirm(`Upgrade to Level ${levelId}? This will deduct the cost from your wallet.`)) {
            try {
                window.Store.upgradeLevel(levelId);
                setAlert({ type: 'success', message: 'Congratulations! You have successfully upgraded.' });
                window.dispatchEvent(new Event('userUpdated'));
            } catch (e) {
                setAlert({ type: 'error', message: e.message });
            }
        }
    };

    return (
        <div className="space-y-10 animate-fade-in pb-10">
            <Alert {...(alert || {})} onClose={() => setAlert(null)} />
            <div className="text-center max-w-3xl mx-auto">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Membership Levels</h2>
                <p className="text-gray-500">Upgrade to access more tasks and higher pay rates.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {Object.values(levels).map((level) => {
                    const isCurrent = user.level == level.id;
                    return (
                        <div key={level.id} className={`card flex flex-col ${isCurrent ? 'ring-2 ring-[var(--primary-color)]' : ''}`}>
                            <div className={`w-12 h-12 rounded-xl ${level.color} text-white flex items-center justify-center mb-4`}>
                                <span className="text-lg font-bold">{level.id}</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">{level.name}</h3>
                            <div className="mb-6">
                                <span className="text-2xl font-bold text-gray-900">{level.cost}</span> <span className="text-xs text-gray-500">KES</span>
                            </div>
                            <ul className="space-y-2 text-sm text-gray-600 mb-6 flex-1">
                                <li>{level.dailyTasks} Tasks/day</li>
                                <li>{level.taskRate} KES/task</li>
                            </ul>
                            <button onClick={() => handleUpgrade(level.id)} disabled={isCurrent} className={`w-full py-2 rounded-lg text-sm font-medium ${isCurrent ? 'bg-gray-100 text-gray-400' : 'bg-gray-900 text-white'}`}>
                                {isCurrent ? 'Current' : 'Upgrade'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function ProfilePage({ user }) {
    const [copied, setCopied] = React.useState(false);
    const referralLink = window.Store.getReferralLink();

    const copyToClipboard = () => {
        navigator.clipboard.writeText(referralLink).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800">Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card text-center p-8">
                    <div className="w-24 h-24 bg-indigo-100 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl text-indigo-500">
                         <div className="icon-user"></div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{user.username}</h3>
                    <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium">Level {user.level}</div>
                    {user.referredBy && (
                        <div className="mt-2 text-xs text-gray-500">Referred by: <span className="font-medium text-gray-700">{user.referredBy}</span></div>
                    )}

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <h4 className="font-bold text-gray-900 mb-4">Support</h4>
                        <a href="https://wa.me/254717005857" target="_blank" className="btn bg-green-600 text-white w-full mb-3">
                            <div className="icon-message-circle"></div> WhatsApp
                        </a>
                        <a href="mailto:salesbeardo.co.ke@gmail.com" className="btn bg-blue-600 text-white w-full">
                            <div className="icon-mail"></div> Email
                        </a>
                    </div>
                </div>
                <div className="md:col-span-2 card">
                    <h3 className="font-bold text-gray-900 mb-4">Invite Friends</h3>
                    <p className="text-sm text-gray-500 mb-3">Share this link with friends. When they sign up and complete tasks, you earn 10% commission automatically.</p>
                    <div className="flex gap-2 mb-4">
                        <input readOnly value={referralLink} className="input-field bg-gray-50 text-sm" />
                        <button onClick={copyToClipboard} className={`btn ${copied ? 'bg-green-600 text-white' : 'btn-primary'} shrink-0`}>
                            <div className={`icon-${copied ? 'check' : 'copy'}`}></div>
                            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                    </div>
                    <div className="text-xs text-gray-400 mb-6">Your referral code: <span className="font-mono font-medium text-gray-600">{user.referralCode}</span></div>

                    {user.referrals && user.referrals.length > 0 ? (
                        <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="icon-users text-green-600"></div>
                                <span className="font-bold text-green-800">{user.referrals.length} Referral{user.referrals.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="space-y-2">
                                {user.referrals.map((ref, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm text-green-700">
                                        <div className="icon-user-check text-xs"></div>
                                        <span>{ref}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-50 rounded-xl p-8 text-center border border-dashed border-gray-200">
                            <div className="icon-user-plus text-3xl text-gray-300 mb-3"></div>
                            <p className="text-gray-500">No referrals yet. Share your link to start earning commissions!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function App() {
    const [activePage, setActivePage] = React.useState('dashboard');
    const [user, setUser] = React.useState(null);

    React.useEffect(() => {
        const storedUser = window.Store.getUser();
        if (!storedUser) {
            window.location.href = 'index.html';
            return;
        }
        setUser(storedUser);

        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '') || 'dashboard';
            setActivePage(hash);
        };

        window.addEventListener('hashchange', handleHashChange);
        handleHashChange(); 

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    if (!user) return null;

    return (
        <Layout activePage={activePage}>
            {activePage === 'dashboard' && <DashboardHome user={user} />}
            {activePage === 'tasks' && <TasksPage user={user} />}
            {activePage === 'wallet' && <WalletPage user={user} />}
            {activePage === 'levels' && <LevelsPage user={user} />}
            {activePage === 'profile' && <ProfilePage user={user} />}
            {activePage === 'admin' && user.isAdmin && <AdminPage />}
        </Layout>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);