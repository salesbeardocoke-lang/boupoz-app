// Simulated Backend using LocalStorage — Multi-User Auth

const LEVELS = {
    1: { id: 1, name: 'Starter', cost: 300, dailyTasks: 2, taskRate: 5, type: 'Transcription', color: 'bg-blue-500' },
    2: { id: 2, name: 'Basic', cost: 750, dailyTasks: 5, taskRate: 5, type: 'Academic Writing', color: 'bg-green-500' },
    3: { id: 3, name: 'Pro', cost: 1500, dailyTasks: 10, taskRate: 5, type: 'Data Entry', color: 'bg-purple-500' },
    4: { id: 4, name: 'Expert', cost: 3000, dailyTasks: 10, taskRate: 10, type: 'Translation', color: 'bg-orange-500' },
    5: { id: 5, name: 'Elite', cost: 6000, dailyTasks: 20, taskRate: 10, type: 'AI Training', color: 'bg-red-500' }
};

const DEFAULT_USER = {
    username: '',
    password: '',
    balance: 0,
    level: 0,
    isAdmin: false,
    tasksCompletedToday: 0,
    lastTaskDate: null,
    referralCode: '',
    referredBy: null,
    referrals: [],
    history: []
};

const INIT_TASKS = [
    { id: 't1', title: 'Transcribe Audio File #102', type: 'Transcription', reward: 5, level: 1 },
    { id: 't2', title: 'Label Image Data Set A', type: 'Transcription', reward: 5, level: 1 },
    { id: 't3', title: 'Academic Essay Review', type: 'Academic Writing', reward: 5, level: 2 },
    { id: 't4', title: 'Blog Post Draft', type: 'Academic Writing', reward: 5, level: 2 },
    { id: 't5', title: 'Excel Data Entry Batch 1', type: 'Data Entry', reward: 5, level: 3 },
    { id: 't6', title: 'Verify Customer Records', type: 'Data Entry', reward: 5, level: 3 },
    { id: 't7', title: 'Translate Legal Doc (Eng-Spa)', type: 'Translation', reward: 10, level: 4 },
    { id: 't8', title: 'AI Model Feedback Loop', type: 'AI Training', reward: 10, level: 5 }
];

const Store = {
    getLevels: () => LEVELS,

    // --- Internal helpers for multi-user storage ---
    _getUsers: () => {
        try {
            return JSON.parse(localStorage.getItem('boupoz_users') || '{}');
        } catch (e) {
            return {};
        }
    },

    _saveUsers: (users) => {
        localStorage.setItem('boupoz_users', JSON.stringify(users));
    },

    _initDefaults: () => {
        const users = Store._getUsers();
        if (!users['admin']) {
            users['admin'] = {
                ...DEFAULT_USER,
                username: 'admin',
                password: 'admin123',
                balance: 10000,
                level: 5,
                isAdmin: true,
                referralCode: 'ADMIN2024',
                lastTaskDate: new Date().toISOString().split('T')[0]
            };
            Store._saveUsers(users);
        }
        if (!localStorage.getItem('boupoz_tasks')) {
            localStorage.setItem('boupoz_tasks', JSON.stringify(INIT_TASKS));
        }
    },

    // --- Auth ---
    register: (username, password, referralCode) => {
        if (!username || !password) throw new Error('Username and password are required.');
        if (password.length < 4) throw new Error('Password must be at least 4 characters.');

        const key = username.toLowerCase().trim();
        const users = Store._getUsers();

        if (users[key]) {
            throw new Error('Username already taken. Try a different one.');
        }

        const newUser = {
            ...DEFAULT_USER,
            username: username.trim(),
            password,
            referralCode: 'BPZ' + Math.random().toString(36).substr(2, 6).toUpperCase(),
            lastTaskDate: new Date().toISOString().split('T')[0]
        };

        // Handle referral
        if (referralCode) {
            const referrer = Object.values(users).find(u => u.referralCode === referralCode);
            if (referrer) {
                newUser.referredBy = referrer.username;
                referrer.referrals.push(username.trim());
                users[referrer.username.toLowerCase().trim()] = referrer;
            }
        }

        users[key] = newUser;
        Store._saveUsers(users);
        localStorage.setItem('boupoz_session', key);

        if (!localStorage.getItem('boupoz_tasks')) {
            localStorage.setItem('boupoz_tasks', JSON.stringify(INIT_TASKS));
        }

        return newUser;
    },

    login: (username, password) => {
        if (!username || !password) throw new Error('Username and password are required.');

        Store._initDefaults();

        const key = username.toLowerCase().trim();
        const users = Store._getUsers();
        const user = users[key];

        if (!user) {
            throw new Error('Account not found. Please sign up first.');
        }
        if (user.password !== password) {
            throw new Error('Incorrect password. Please try again.');
        }

        // Daily reset check
        const today = new Date().toISOString().split('T')[0];
        if (user.lastTaskDate !== today) {
            user.tasksCompletedToday = 0;
            user.lastTaskDate = today;
            users[key] = user;
            Store._saveUsers(users);
        }

        localStorage.setItem('boupoz_session', key);

        if (!localStorage.getItem('boupoz_tasks')) {
            localStorage.setItem('boupoz_tasks', JSON.stringify(INIT_TASKS));
        }

        return user;
    },

    getUser: () => {
        try {
            Store._initDefaults();
            const session = localStorage.getItem('boupoz_session');
            if (!session) return null;

            const users = Store._getUsers();
            const user = users[session];
            if (!user) return null;

            // Daily reset
            const today = new Date().toISOString().split('T')[0];
            if (user.lastTaskDate !== today) {
                user.tasksCompletedToday = 0;
                user.lastTaskDate = today;
                users[session] = user;
                Store._saveUsers(users);
            }

            return user;
        } catch (e) {
            console.error(e);
            return null;
        }
    },

    saveUser: (user) => {
        const users = Store._getUsers();
        users[user.username.toLowerCase().trim()] = user;
        Store._saveUsers(users);
        window.dispatchEvent(new Event('userUpdated'));
    },

    logout: () => {
        localStorage.removeItem('boupoz_session');
        window.location.href = 'index.html';
    },

    // --- Level ---
    upgradeLevel: (levelId) => {
        const user = Store.getUser();
        const level = LEVELS[levelId];

        if (user.balance < level.cost) {
            throw new Error(`Insufficient balance. You need ${level.cost} KES to upgrade.`);
        }

        user.balance -= level.cost;
        user.level = levelId;
        user.history.unshift({
            id: Date.now(),
            type: 'expense',
            amount: level.cost,
            description: `Upgraded to ${level.name} Level`,
            date: new Date().toISOString()
        });

        Store.saveUser(user);
        return user;
    },

    // --- Wallet ---
    deposit: (amount) => {
        const user = Store.getUser();
        user.balance += amount;
        user.history.unshift({
            id: Date.now(),
            type: amount > 0 ? 'deposit' : 'withdrawal',
            amount: Math.abs(amount),
            description: amount > 0 ? 'Wallet Deposit' : 'Withdrawal Request',
            date: new Date().toISOString()
        });
        Store.saveUser(user);
        return user;
    },

    // --- Tasks ---
    completeTask: (taskId) => {
        const user = Store.getUser();
        const level = LEVELS[user.level];

        if (!level) throw new Error('No active subscription');
        if (user.tasksCompletedToday >= level.dailyTasks) throw new Error('Daily task limit reached');

        const tasks = JSON.parse(localStorage.getItem('boupoz_tasks') || '[]');
        const task = tasks.find(t => t.id === taskId);
        const earnings = task ? task.reward : level.taskRate;

        user.balance += earnings;
        user.tasksCompletedToday += 1;

        user.history.unshift({
            id: Date.now(),
            type: 'income',
            amount: earnings,
            description: `Task Completed: ${task ? task.title : 'Daily Task'}`,
            date: new Date().toISOString()
        });

        // Referral commission — 10% to referrer
        if (user.referredBy) {
            const users = Store._getUsers();
            const referrer = users[user.referredBy.toLowerCase().trim()];
            if (referrer) {
                const commission = Math.round(earnings * 0.1);
                if (commission > 0) {
                    referrer.balance += commission;
                    referrer.history.unshift({
                        id: Date.now() + 1,
                        type: 'income',
                        amount: commission,
                        description: `Referral commission from ${user.username}`,
                        date: new Date().toISOString()
                    });
                    users[referrer.username.toLowerCase().trim()] = referrer;
                    Store._saveUsers(users);
                }
            }
        }

        Store.saveUser(user);
        return { user, earnings };
    },

    // --- Admin ---
    addTask: (taskData) => {
        const tasks = JSON.parse(localStorage.getItem('boupoz_tasks') || '[]');
        const newTask = {
            id: `task-${Date.now()}`,
            ...taskData
        };
        tasks.push(newTask);
        localStorage.setItem('boupoz_tasks', JSON.stringify(tasks));
        return newTask;
    },

    getTaskPool: (userLevel) => {
        if (!userLevel || userLevel == 0) return [];

        const tasks = JSON.parse(localStorage.getItem('boupoz_tasks') || '[]');
        let levelTasks = tasks.filter(t => t.level == userLevel);

        const level = LEVELS[userLevel];
        if (levelTasks.length < 5) {
            const filler = Array.from({ length: 5 }).map((_, i) => ({
                id: `auto-${userLevel}-${i}-${Date.now()}`,
                title: `${level.type} Task - Batch #${i + 100}`,
                reward: level.taskRate,
                type: level.type,
                level: userLevel
            }));
            return [...levelTasks, ...filler];
        }

        return levelTasks;
    },

    // --- Referral helpers ---
    getReferralLink: () => {
        const user = Store.getUser();
        if (!user) return '';
        return `${window.location.origin}?ref=${user.referralCode}`;
    },

    getRefCodeFromURL: () => {
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get('ref') || '';
        } catch (e) {
            return '';
        }
    }
};

// Initialize defaults on load
Store._initDefaults();

window.Store = Store;
