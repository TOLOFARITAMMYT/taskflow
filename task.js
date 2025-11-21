document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const authSection = document.getElementById('auth-section');
            const appSection = document.getElementById('app-section');
            const loginTab = document.getElementById('login-tab');
            const signupTab = document.getElementById('signup-tab');
            const loginForm = document.getElementById('login-form');
            const signupForm = document.getElementById('signup-form');
            const switchToSignup = document.getElementById('switch-to-signup');
            const switchToLogin = document.getElementById('switch-to-login');
            const loginFormElement = document.getElementById('loginForm');
            const signupFormElement = document.getElementById('signupForm');
            const logoutBtn = document.getElementById('logout-btn');
            const userName = document.getElementById('user-name');
            const userAvatar = document.getElementById('user-avatar');
            const userProfileBtn = document.getElementById('user-profile-btn');
            
            const profileModal = document.getElementById('profile-modal');
            const closeModal = document.getElementById('close-modal');
            const modalUserName = document.getElementById('modal-user-name');
            const modalUserEmail = document.getElementById('modal-user-email');
            const modalProfilePreview = document.getElementById('modal-profile-preview');
            const saveProfileBtn = document.getElementById('save-profile-btn');
            
            const taskInput = document.getElementById('task-input');
            const addBtn = document.getElementById('add-btn');
            const taskList = document.getElementById('task-list');
            const filterBtns = document.querySelectorAll('.filter-btn');
            const totalTasksSpan = document.getElementById('total-tasks');
            const completedTasksSpan = document.getElementById('completed-tasks');
            const clearCompletedBtn = document.getElementById('clear-completed');
            
            // Profile picture elements
            const signupProfilePreview = document.getElementById('signup-profile-preview');
            const profilePictureInput = document.getElementById('profile-picture-input');
            const modalProfilePictureInput = document.getElementById('modal-profile-picture-input');
            
            // State
            let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
            let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
            let currentFilter = 'all';
            let signupProfilePicture = null;
            let modalProfilePicture = null;
            
            // Initialize
            checkAuthStatus();
            
            // Event Listeners for Auth
            loginTab.addEventListener('click', () => switchAuthTab('login'));
            signupTab.addEventListener('click', () => switchAuthTab('signup'));
            switchToSignup.addEventListener('click', (e) => {
                e.preventDefault();
                switchAuthTab('signup');
            });
            switchToLogin.addEventListener('click', (e) => {
                e.preventDefault();
                switchAuthTab('login');
            });
            
            loginFormElement.addEventListener('submit', handleLogin);
            signupFormElement.addEventListener('submit', handleSignup);
            logoutBtn.addEventListener('click', handleLogout);
            
            // Profile picture event listeners
            profilePictureInput.addEventListener('change', handleProfilePictureUpload);
            modalProfilePictureInput.addEventListener('change', handleModalProfilePictureUpload);
            
            // Profile modal event listeners
            userProfileBtn.addEventListener('click', openProfileModal);
            closeModal.addEventListener('click', closeProfileModal);
            saveProfileBtn.addEventListener('click', saveProfile);
            
            // Event Listeners for Tasks
            addBtn.addEventListener('click', addTask);
            taskInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') addTask();
            });
            
            filterBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    filterBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    
                    currentFilter = this.getAttribute('data-filter');
                    renderTasks();
                });
            });
            
            clearCompletedBtn.addEventListener('click', clearCompletedTasks);
            
            // Functions for Auth
            function switchAuthTab(tab) {
                if (tab === 'login') {
                    loginTab.classList.add('active');
                    signupTab.classList.remove('active');
                    loginForm.classList.add('active');
                    signupForm.classList.remove('active');
                } else {
                    signupTab.classList.add('active');
                    loginTab.classList.remove('active');
                    signupForm.classList.add('active');
                    loginForm.classList.remove('active');
                }
            }
            
            function handleLogin(e) {
                e.preventDefault();
                const email = document.getElementById('login-email').value;
                const password = document.getElementById('login-password').value;
                
                // Simple validation (in a real app, this would be done on the server)
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const user = users.find(u => u.email === email && u.password === password);
                
                if (user) {
                    currentUser = user;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    checkAuthStatus();
                } else {
                    alert('Invalid email or password. Please try again.');
                }
            }
            
            function handleSignup(e) {
                e.preventDefault();
                const name = document.getElementById('signup-name').value;
                const email = document.getElementById('signup-email').value;
                const password = document.getElementById('signup-password').value;
                const confirmPassword = document.getElementById('signup-confirm-password').value;
                
                if (password !== confirmPassword) {
                    alert('Passwords do not match. Please try again.');
                    return;
                }
                
                // Check if user already exists
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const existingUser = users.find(u => u.email === email);
                
                if (existingUser) {
                    alert('An account with this email already exists. Please login.');
                    switchAuthTab('login');
                    return;
                }
                
                // Create new user
                const newUser = {
                    id: Date.now(),
                    name: name,
                    email: email,
                    password: password,
                    profilePicture: signupProfilePicture
                };
                
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                
                currentUser = newUser;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                checkAuthStatus();
            }
            
            function handleLogout() {
                currentUser = null;
                localStorage.removeItem('currentUser');
                checkAuthStatus();
            }
            
            function checkAuthStatus() {
                if (currentUser) {
                    authSection.style.display = 'none';
                    appSection.style.display = 'block';
                    userName.textContent = currentUser.name;
                    
                    // Set user avatar
                    if (currentUser.profilePicture) {
                        userAvatar.innerHTML = `<img src="${currentUser.profilePicture}" alt="${currentUser.name}">`;
                    } else {
                        userAvatar.innerHTML = '<i class="fas fa-user"></i>';
                    }
                    
                    loadUserTasks();
                    renderTasks();
                    updateStats();
                } else {
                    authSection.style.display = 'block';
                    appSection.style.display = 'none';
                }
            }
            
            function loadUserTasks() {
                const allTasks = JSON.parse(localStorage.getItem('tasks')) || [];
                tasks = allTasks.filter(task => task.userId === currentUser.id);
            }
            
            // Profile Picture Functions
            function handleProfilePictureUpload(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(event) {
                        signupProfilePicture = event.target.result;
                        signupProfilePreview.innerHTML = `<img src="${signupProfilePicture}" alt="Profile Preview">`;
                    };
                    reader.readAsDataURL(file);
                }
            }
            
            function handleModalProfilePictureUpload(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(event) {
                        modalProfilePicture = event.target.result;
                        modalProfilePreview.innerHTML = `<img src="${modalProfilePicture}" alt="Profile Preview">`;
                    };
                    reader.readAsDataURL(file);
                }
            }
            
            // Profile Modal Functions
            function openProfileModal() {
                modalUserName.value = currentUser.name;
                modalUserEmail.value = currentUser.email;
                
                // Set modal profile picture
                if (currentUser.profilePicture) {
                    modalProfilePreview.innerHTML = `<img src="${currentUser.profilePicture}" alt="${currentUser.name}">`;
                } else {
                    modalProfilePreview.innerHTML = '<i class="fas fa-user"></i>';
                }
                
                modalProfilePicture = currentUser.profilePicture;
                profileModal.style.display = 'flex';
            }
            
            function closeProfileModal() {
                profileModal.style.display = 'none';
            }
            
            function saveProfile() {
                const newName = modalUserName.value.trim();
                if (newName === '') {
                    alert('Name cannot be empty');
                    return;
                }
                
                // Update current user
                currentUser.name = newName;
                if (modalProfilePicture) {
                    currentUser.profilePicture = modalProfilePicture;
                }
                
                // Update in localStorage
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex !== -1) {
                    users[userIndex] = currentUser;
                    localStorage.setItem('users', JSON.stringify(users));
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
                
                // Update UI
                userName.textContent = currentUser.name;
                if (currentUser.profilePicture) {
                    userAvatar.innerHTML = `<img src="${currentUser.profilePicture}" alt="${currentUser.name}">`;
                } else {
                    userAvatar.innerHTML = '<i class="fas fa-user"></i>';
                }
                
                closeProfileModal();
            }
            
            // Functions for Tasks
            function addTask() {
                const text = taskInput.value.trim();
                if (text === '') return;
                
                const newTask = {
                    id: Date.now(),
                    userId: currentUser.id,
                    text: text,
                    completed: false,
                    createdAt: new Date().toISOString()
                };
                
                const allTasks = JSON.parse(localStorage.getItem('tasks')) || [];
                allTasks.push(newTask);
                localStorage.setItem('tasks', JSON.stringify(allTasks));
                
                tasks.push(newTask);
                renderTasks();
                updateStats();
                
                // Clear input and focus
                taskInput.value = '';
                taskInput.focus();
            }
            
            function deleteTask(id) {
                const allTasks = JSON.parse(localStorage.getItem('tasks')) || [];
                const updatedTasks = allTasks.filter(task => task.id !== id);
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                
                tasks = tasks.filter(task => task.id !== id);
                renderTasks();
                updateStats();
            }
            
            function toggleTaskCompletion(id) {
                const allTasks = JSON.parse(localStorage.getItem('tasks')) || [];
                const updatedTasks = allTasks.map(task => {
                    if (task.id === id) {
                        return { ...task, completed: !task.completed };
                    }
                    return task;
                });
                
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                
                tasks = tasks.map(task => {
                    if (task.id === id) {
                        return { ...task, completed: !task.completed };
                    }
                    return task;
                });
                
                renderTasks();
                updateStats();
            }
            
            function editTask(id, newText) {
                if (newText.trim() === '') {
                    deleteTask(id);
                    return;
                }
                
                const allTasks = JSON.parse(localStorage.getItem('tasks')) || [];
                const updatedTasks = allTasks.map(task => {
                    if (task.id === id) {
                        return { ...task, text: newText.trim() };
                    }
                    return task;
                });
                
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                
                tasks = tasks.map(task => {
                    if (task.id === id) {
                        return { ...task, text: newText.trim() };
                    }
                    return task;
                });
                
                renderTasks();
            }
            
            function clearCompletedTasks() {
                const allTasks = JSON.parse(localStorage.getItem('tasks')) || [];
                const updatedTasks = allTasks.filter(task => !(task.userId === currentUser.id && task.completed));
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                
                tasks = tasks.filter(task => !task.completed);
                renderTasks();
                updateStats();
            }
            
            function renderTasks() {
                // Filter tasks based on current filter
                let filteredTasks = tasks;
                if (currentFilter === 'active') {
                    filteredTasks = tasks.filter(task => !task.completed);
                } else if (currentFilter === 'completed') {
                    filteredTasks = tasks.filter(task => task.completed);
                }
                
                // Clear task list
                taskList.innerHTML = '';
                
                // Show empty state if no tasks
                if (filteredTasks.length === 0) {
                    const emptyState = document.createElement('div');
                    emptyState.className = 'empty-state';
                    
                    let message = '';
                    let icon = 'fas fa-clipboard-list';
                    
                    if (currentFilter === 'all') {
                        message = 'No tasks yet. Add a task to get started!';
                    } else if (currentFilter === 'active') {
                        message = 'No active tasks. Great job!';
                        icon = 'fas fa-check-circle';
                    } else {
                        message = 'No completed tasks yet.';
                        icon = 'fas fa-clipboard-check';
                    }
                    
                    emptyState.innerHTML = `<i class="${icon}"></i><p>${message}</p>`;
                    taskList.appendChild(emptyState);
                    return;
                }
                
                // Render each task
                filteredTasks.forEach(task => {
                    const taskItem = document.createElement('div');
                    taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
                    taskItem.setAttribute('data-id', task.id);
                    
                    taskItem.innerHTML = `
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                        <span class="task-text">${task.text}</span>
                        <div class="task-actions">
                            <button class="edit-btn" title="Edit task"><i class="fas fa-edit"></i></button>
                            <button class="delete-btn" title="Delete task"><i class="fas fa-trash"></i></button>
                        </div>
                    `;
                    
                    taskList.appendChild(taskItem);
                    
                    // Add event listeners to the task
                    const checkbox = taskItem.querySelector('.task-checkbox');
                    const editBtn = taskItem.querySelector('.edit-btn');
                    const deleteBtn = taskItem.querySelector('.delete-btn');
                    const taskText = taskItem.querySelector('.task-text');
                    
                    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
                    
                    deleteBtn.addEventListener('click', () => deleteTask(task.id));
                    
                    editBtn.addEventListener('click', () => {
                        const currentText = taskText.textContent;
                        const input = document.createElement('input');
                        input.type = 'text';
                        input.value = currentText;
                        input.className = 'edit-input';
                        
                        // Replace text with input
                        taskText.replaceWith(input);
                        input.focus();
                        input.select();
                        
                        // Save on Enter or blur
                        const saveEdit = () => {
                            editTask(task.id, input.value);
                        };
                        
                        input.addEventListener('keypress', (e) => {
                            if (e.key === 'Enter') {
                                saveEdit();
                            }
                        });
                        
                        input.addEventListener('blur', saveEdit);
                    });
                });
            }
            
            function updateStats() {
                const total = tasks.length;
                const completed = tasks.filter(task => task.completed).length;
                
                totalTasksSpan.textContent = `Total: ${total} ${total === 1 ? 'task' : 'tasks'}`;
                completedTasksSpan.textContent = `Completed: ${completed}`;
                
                // Show/hide clear completed button
                clearCompletedBtn.style.display = completed > 0 ? 'inline-block' : 'none';
            }
        });