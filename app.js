new Vue({
    el: '#app',
    data() {
        return {
            // Список задач
            tasks: [],
            // Новая задача
            newTask: '',
            // ID для новых задач
            nextId: 1,
            // Текущая тема (custom/classic)
            currentTheme: 'custom',
            // Текущий фильтр (all/active/completed)
            filter: 'all',
            // ID редактируемой задачи
            editingTaskId: null,
            // Текст при редактировании
            editingText: ''
        }
    },
    
    computed: {
        // Количество выполненных задач
        completedCount() {
            return this.tasks.filter(task => task.completed).length;
        },
        // Количество невыполненных задач
        pendingCount() {
            return this.tasks.filter(task => !task.completed).length;
        },
        // Класс для темы
        themeClass() {
            return this.currentTheme === 'custom' ? 'custom-theme' : 'classic-theme';
        },
        // Отфильтрованные задачи на основе выбранного фильтра
        filteredTasks() {
            switch (this.filter) {
                case 'active':
                    return this.tasks.filter(task => !task.completed);
                case 'completed':
                    return this.tasks.filter(task => task.completed);
                case 'all':
                default:
                    return this.tasks;
            }
        }
    },
    
    mounted() {
        // Используем jQuery для анимации при загрузке
        this.animateContainer();
        
        // Загружаем задачи из localStorage
        this.loadTasks();
        
        // Загружаем сохраненную тему
        this.loadTheme();
        
        // Загружаем сохраненный фильтр
        this.loadFilter();
    },
    
    methods: {
        // Переключение темы
        switchTheme(theme) {
            this.currentTheme = theme;
            
            // Переключаем CSS файлы
            if (theme === 'custom') {
                $('#custom-style').prop('disabled', false);
                $('#classic-style').prop('disabled', true);
            } else {
                $('#custom-style').prop('disabled', true);
                $('#classic-style').prop('disabled', false);
            }
            
            // Анимация переключения темы
            this.animateThemeSwitch();
            
            // Сохраняем тему
            localStorage.setItem('theme', theme);
        },
        
        // Анимация переключения темы
        animateThemeSwitch() {
            $('.todo-container').css({
                'transform': 'scale(0.98)',
                'opacity': '0.8'
            }).delay(100).queue(function(next) {
                $(this).css({
                    'transform': 'scale(1)',
                    'opacity': '1'
                });
                next();
            });
        },
        
        // Загрузка сохраненной темы
        loadTheme() {
            const savedTheme = localStorage.getItem('theme') || 'custom';
            this.switchTheme(savedTheme);
        },
        
        // Загрузка сохраненного фильтра
        loadFilter() {
            const savedFilter = localStorage.getItem('filter');
            if (savedFilter && ['all', 'active', 'completed'].includes(savedFilter)) {
                this.filter = savedFilter;
            }
        },
        
        // Добавление новой задачи
        addTask() {
            if (this.newTask.trim()) {
                const task = {
                    id: this.nextId++,
                    text: this.newTask.trim(),
                    completed: false,
                    createdAt: new Date().toISOString()
                };
                
                this.tasks.push(task);
                this.newTask = '';
                
                // Используем jQuery для анимации
                this.highlightNewTask(task.id);
                
                // Сохраняем в localStorage
                this.saveTasks();
            }
        },
        
        // Начать редактирование задачи
        startEdit(task) {
            // Нельзя редактировать завершённые задачи
            if (task.completed) {
                return;
            }
            
            this.editingTaskId = task.id;
            this.editingText = task.text;
            
            // Фокус на поле ввода после рендеринга
            this.$nextTick(() => {
                const editInputs = this.$refs.editInput;
                if (editInputs && editInputs.length > 0) {
                    editInputs[0].focus();
                }
            });
        },
        
        // Сохранить редактирование
        saveEdit(taskId) {
            if (this.editingTaskId === taskId) {
                const task = this.tasks.find(t => t.id === taskId);
                // Проверяем, что задача не завершена и текст не пустой
                if (task && !task.completed && this.editingText.trim()) {
                    task.text = this.editingText.trim();
                    this.saveTasks();
                }
                this.cancelEdit();
            }
        },
        
        // Отменить редактирование
        cancelEdit() {
            this.editingTaskId = null;
            this.editingText = '';
        },
        
        // Удаление задачи
        deleteTask(taskId) {
            // Используем jQuery для анимации удаления
            this.animateDelete(taskId);
            
            // Удаляем задачу из массива
            setTimeout(() => {
                this.tasks = this.tasks.filter(task => task.id !== taskId);
                this.saveTasks();
            }, 200);
        },
        
        // Переключение статуса задачи
        toggleTask(taskId) {
            const task = this.tasks.find(task => task.id === taskId);
            if (task) {
                task.completed = !task.completed;
                
                // Если задача становится выполненной и мы её редактировали - отменяем редактирование
                if (task.completed && this.editingTaskId === taskId) {
                    this.cancelEdit();
                }
                
                // Анимация при изменении статуса
                this.animateTaskToggle(taskId);
                
                this.saveTasks();
            }
        },
        
        // Анимация контейнера с помощью jQuery
        animateContainer() {
            $('#app').hide().fadeIn(400);
        },
        
        // Подсветка новой задачи
        highlightNewTask(taskId) {
            $(`.task-item[data-task-id="${taskId}"]`)
                .css('border-color', '#667eea')
                .css('box-shadow', '0 0 0 3px rgba(102, 126, 234, 0.3)')
                .delay(400)
                .queue(function(next) {
                    $(this).css('border-color', '');
                    $(this).css('box-shadow', '');
                    next();
                });
        },
        
        // Анимация удаления задачи
        animateDelete(taskId) {
            $(`.task-item[data-task-id="${taskId}"]`).fadeOut(200);
        },
        
        // Анимация изменения статуса
        animateTaskToggle(taskId) {
            $(`.task-item[data-task-id="${taskId}"]`)
                .css('transform', 'scale(0.98)')
                .delay(80)
                .queue(function(next) {
                    $(this).css('transform', 'scale(1)');
                    next();
                });
        },
        
        // Сохранение задач в localStorage
        saveTasks() {
            localStorage.setItem('tasks', JSON.stringify(this.tasks));
            localStorage.setItem('nextId', this.nextId);
        },
        
        // Загрузка задач из localStorage
        loadTasks() {
            const savedTasks = localStorage.getItem('tasks');
            const savedNextId = localStorage.getItem('nextId');
            
            if (savedTasks) {
                this.tasks = JSON.parse(savedTasks);
            }
            
            if (savedNextId) {
                this.nextId = parseInt(savedNextId);
            }
        }
    },
    
    watch: {
        // Отслеживаем изменения в задачах для сохранения
        tasks: {
            handler() {
                this.saveTasks();
            },
            deep: true
        },
        // Сохраняем выбранный фильтр
        filter(newFilter) {
            localStorage.setItem('filter', newFilter);
        }
    }
});