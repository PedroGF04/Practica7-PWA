// --- Referencias al DOM ---
const taskList = document.getElementById('task-list');
const newTaskInput = document.getElementById('new-task');
const addTaskBtn = document.getElementById('add-task-btn');
// Capturamos el nuevo selector de rareza
const taskRaritySelect = document.getElementById('task-rarity'); 

// ==========================================
//   SISTEMA DE JUGADOR Y GAMIFICACIÓN
// ==========================================

// Obtenemos los datos del jugador o iniciamos en Nivel 1 con 0 EXP
let playerLevel = parseInt(localStorage.getItem('playerLevel')) || 1;
let playerExp = parseInt(localStorage.getItem('playerExp')) || 0;
const expToNextLevel = 100; // EXP necesaria para el siguiente nivel

// Diccionario de recompensas (EXP otorgada por rareza)
const rarityRewards = {
    'R': 10,   // Misiones comunes
    'SR': 30,  // Misiones raras/difíciles
    'SSR': 50  // Misiones épicas
};

// Función para actualizar la barra y los textos de estadísticas
const updatePlayerStats = () => {
    // Si los elementos HTML aún no existen (por si no has actualizado el index), evitamos errores
    const levelEl = document.getElementById('player-level');
    const expTextEl = document.getElementById('exp-text');
    const expBarEl = document.getElementById('exp-bar');

    if (levelEl && expTextEl && expBarEl) {
        levelEl.textContent = playerLevel;
        expTextEl.textContent = `${playerExp} / ${expToNextLevel} EXP`;
        
        const expPercentage = (playerExp / expToNextLevel) * 100;
        expBarEl.style.width = `${expPercentage}%`;
    }
};

// ==========================================
//   FUNCIONES DE ALMACENAMIENTO (CRUD)
// ==========================================

const getTasks = () => {
    const tasks = localStorage.getItem('tasks');
    return tasks ? JSON.parse(tasks) : [];
};

const saveTasks = (tasks) => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

// ==========================================
//   FUNCIONES DE INTERFAZ (DOM)
// ==========================================

// Renderiza la lista de misiones
const renderTasks = () => {
    taskList.innerHTML = ''; 
    const tasks = getTasks();

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        
        // Estado completado
        if (task.completed) {
            li.classList.add('completed');
        }
        
        // NUEVO: Agregamos la clase de rareza para que el CSS le dé color
        if (task.rarity) {
            li.classList.add(`rarity-${task.rarity}`);
        }

        const taskContent = document.createElement('div');
        taskContent.classList.add('task-content');

        const statusSymbol = document.createElement('span');
        statusSymbol.classList.add('task-status');
        statusSymbol.textContent = task.completed ? '✅' : '⬜'; 

        const taskTextSpan = document.createElement('span');
        taskTextSpan.textContent = task.text;
        taskTextSpan.classList.add('task-text');
        
        taskContent.appendChild(statusSymbol);
        taskContent.appendChild(taskTextSpan);

        // Evento para completar/descompletar
        taskContent.onclick = () => toggleComplete(index);
        
        li.appendChild(taskContent);

        // Botón Eliminar
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.onclick = () => deleteTask(index); 

        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
};

// Agrega una nueva misión
const addTask = () => {
    const taskText = newTaskInput.value.trim();
    // Obtenemos la rareza seleccionada (si no existe el select, por defecto es 'R')
    const taskRarity = taskRaritySelect ? taskRaritySelect.value : 'R'; 

    if (taskText) {
        const tasks = getTasks();
        
        const newTask = {
            text: taskText,
            completed: false,
            rarity: taskRarity // <- Guardamos la rareza
        };

        tasks.push(newTask);
        saveTasks(tasks);
        newTaskInput.value = ''; 
        renderTasks(); 
    }
};

// Completa la misión y otorga las recompensas
const toggleComplete = (index) => {
    const tasks = getTasks();
    const task = tasks[index];
    
    // NUEVO: Lógica de recompensas
    // Solo damos EXP si la estamos marcando como completada (no si la desmarcamos)
    if (!task.completed) {
        const reward = rarityRewards[task.rarity] || 10; 
        playerExp += reward;

        // Subida de nivel
        if (playerExp >= expToNextLevel) {
            playerLevel++;
            playerExp = playerExp - expToNextLevel; // Guardamos la EXP sobrante
            
            // Un pequeño feedback visual
            setTimeout(() => {
                alert(`¡Felicidades! Has subido al Nivel ${playerLevel} 🎉`);
            }, 100);
        }

        // Guardamos el progreso del jugador en localStorage
        localStorage.setItem('playerLevel', playerLevel);
        localStorage.setItem('playerExp', playerExp);
        updatePlayerStats();
    }

    // Invertimos el estado de la tarea
    task.completed = !task.completed; 
    saveTasks(tasks);
    renderTasks();
};

// Elimina una misión (sin dar EXP)
const deleteTask = (index) => {
    const tasks = getTasks();
    tasks.splice(index, 1); 
    saveTasks(tasks);
    renderTasks();
};

// ==========================================
//   INICIALIZACIÓN DE EVENTOS
// ==========================================

addTaskBtn.addEventListener('click', addTask);

newTaskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Carga inicial al abrir la app
renderTasks();
updatePlayerStats();