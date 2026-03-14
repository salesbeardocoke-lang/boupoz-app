// Simulated Backend using LocalStorage

const LEVELS = {
    1: { id: 1, name: 'Starter', cost: 300, dailyTasks: 2, taskRate: 5, type: 'Transcription', color: 'bg-blue-500' }, 
    2: { id: 2, name: 'Basic', cost: 750, dailyTasks: 5, taskRate: 5, type: 'Academic Writing', color: 'bg-green-500' }, 
    3: { id: 3, name: 'Pro', cost: 1500, dailyTasks: 10, taskRate: 5, type: 'Data Entry', color: 'bg-purple-500' }, 
    4: { id: 4, name: 'Expert', cost: 3000, dailyTasks: 10, taskRate: 10, type: 'Translation', color: 'bg-orange-500' }, 
    5: { id: 5, name: 'Elite', cost: 6000, dailyTasks: 20, taskRate: 10, type: 'AI Training', color: 'bg-red-500' } 
};

const DEFAULT_USER = {
    username: 'DemoUser',
    balance: 0,
    level: 0, 
    isAdmin: false,
    tasksCompletedToday: 0,
    lastTaskDate: null,
    referralCode: 'BOUPOZ123',
    referrals: [],
    history: []
};

// Initialize some default tasks if none exist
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
    
    getUser: () => {
        try {
            const user = localStorage.getItem('boupoz_user');
            if (!user) return null;
            
            const parsedUser = JSON.parse(user);
            
            // Check daily reset
            const today = new Date().toISOString().split('T')[0];
            if (parsedUser.lastTaskDate !== today) {
                parsedUser.tasksCompletedToday = 0;
                parsedUser.lastTaskDate = today;
                Store.saveUser(parsedUser);
            }
            return parsedUser;
        } catch (e) {
            console.error(e);
            return null;
        }
    },

    saveUser: (user) => {
        localStorage.setItem('boupoz_user', JSON.stringify(user));
        window.dispatchEvent(new Event('userUpdated'));
    },

    login: (username) => {
        let user = Store.getUser();
        if (!user) {
            // Check if username is admin (simple simulation)
            const isAdmin = username.toLowerCase().includes('admin');
            user = { 
                ...DEFAULT_USER, 
                username, 
                isAdmin,
                lastTaskDate: new Date().toISOString().split('T')[0] 
            };
            Store.saveUser(user);
        }
        
        // Ensure tasks exist
        if (!localStorage.getItem('boupoz_tasks')) {
            localStorage.setItem('boupoz_tasks', JSON.stringify(INIT_TASKS));
        }
        
        return user;
    },
    
    logout: () => {
        window.location.href = 'index.html';
    },

    upgradeLevel: (levelId) => {
        const user = Store.getUser();
        const level = LEVELS[levelId];
        
        if (user.balance < level.cost) {
            throw new Error(`Insufficient balance. You need ${level.cost} to upgrade.`);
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

    deposit: (amount) => {
        const user = Store.getUser();
        user.balance += amount;
        user.history.unshift({
            id: Date.now(),
            type: 'deposit',
            amount: amount,
            description: 'Wallet Deposit',
            date: new Date().toISOString()
        });
        Store.saveUser(user);
        return user;
    },

    completeTask: (taskId) => {
        const user = Store.getUser();
        const level = LEVELS[user.level];
        
        if (!level) throw new Error("No active subscription");
        if (user.tasksCompletedToday >= level.dailyTasks) throw new Error("Daily task limit reached");

        // Find task to get actual reward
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

        Store.saveUser(user);
        return { user, earnings };
    },
    
    // Admin: Create new task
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

    // Get tasks filtered by user level
    getTaskPool: (userLevel) => {
        if (!userLevel || userLevel == 0) return [];
        
        const tasks = JSON.parse(localStorage.getItem('boupoz_tasks') || '[]');
        
        // Return tasks matching the user's level
        // In a real app, you might show lower level tasks too, but here we show strict level tasks as per "specialized tasks per level" requirement
        let levelTasks = tasks.filter(t => t.level == userLevel);
        
        // If not enough tasks, generate fillers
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
    }
};

window.Store = Store;