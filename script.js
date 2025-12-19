/**
 * ChronoPro - Reloj Digital Premium
 * Versión 2.0 con todas las funciones
 */

// Configuración inicial
const CONFIG = {
    VERSION: '2.0.0',
    API_KEY: 'DEMO_KEY',
    WEATHER_API: 'https://api.open-meteo.com/v1/forecast',
    TIMEZONES_API: 'http://worldtimeapi.org/api'
};

// Elementos del DOM
const DOM = {
    // Reloj principal
    time: document.getElementById('time'),
    hours: document.querySelector('.hours'),
    minutes: document.querySelector('.minutes'),
    seconds: document.querySelector('.seconds'),
    milliseconds: document.getElementById('milliseconds'),
    period: document.getElementById('period'),
    date: document.getElementById('date'),
    greeting: document.getElementById('greeting'),
    greetingIcon: document.getElementById('greetingIcon'),
    
    // Controles
    formatBtn: document.getElementById('formatBtn'),
    formatText: document.getElementById('formatText'),
    themeToggle: document.getElementById('themeToggle'),
    colorThemeToggle: document.getElementById('colorThemeToggle'),
    fullscreenToggle: document.getElementById('fullscreenToggle'),
    
    // Estadísticas
    dayOfYear: document.getElementById('dayOfYear'),
    weekNumber: document.getElementById('weekNumber'),
    secondsToday: document.getElementById('secondsToday'),
    dayProgress: document.getElementById('dayProgress'),
    yearProgress: document.getElementById('yearProgress'),
    sunriseTime: document.getElementById('sunriseTime'),
    sunsetTime: document.getElementById('sunsetTime'),
    
    // Zonas horarias
    timezone: document.getElementById('timezone'),
    nyTime: document.getElementById('nyTime'),
    londonTime: document.getElementById('londonTime'),
    tokyoTime: document.getElementById('tokyoTime'),
    
    // Sistema
    weatherTemp: document.getElementById('weatherTemp'),
    weatherWidget: document.getElementById('weatherWidget'),
    moonPhase: document.getElementById('moonPhase'),
    syncStatus: document.getElementById('syncStatus'),
    performance: document.getElementById('performance'),
    connectionStatus: document.getElementById('connectionStatus'),
    uptime: document.getElementById('uptime'),
    currentYear: document.getElementById('currentYear'),
    
    // Modales
    stopwatchModal: document.getElementById('stopwatchModal'),
    timerModal: document.getElementById('timerModal'),
    alarmModal: document.getElementById('alarmModal'),
    
    // Cronómetro
    stopwatchDisplay: document.getElementById('stopwatchDisplay'),
    startStopwatch: document.getElementById('startStopwatch'),
    pauseStopwatch: document.getElementById('pauseStopwatch'),
    resetStopwatch: document.getElementById('resetStopwatch'),
    lapStopwatch: document.getElementById('lapStopwatch'),
    lapTimes: document.getElementById('lapTimes'),
    closeStopwatch: document.getElementById('closeStopwatch'),
    
    // Temporizador
    timerDisplay: document.getElementById('timerDisplay'),
    timerHours: document.getElementById('timerHours'),
    timerMinutes: document.getElementById('timerMinutes'),
    timerSeconds: document.getElementById('timerSeconds'),
    startTimer: document.getElementById('startTimer'),
    pauseTimer: document.getElementById('pauseTimer'),
    resetTimer: document.getElementById('resetTimer'),
    closeTimer: document.getElementById('closeTimer'),
    
    // Alarma
    alarmTime: document.getElementById('alarmTime'),
    alarmList: document.getElementById('alarmList'),
    addAlarm: document.getElementById('addAlarm'),
    testAlarm: document.getElementById('testAlarm'),
    closeAlarm: document.getElementById('closeAlarm'),
    alarmSound: document.getElementById('alarmSound'),
    
    // Notificaciones
    notificationContainer: document.getElementById('notificationContainer'),
    
    // Botones
    stopwatchBtn: document.getElementById('stopwatchBtn'),
    timerBtn: document.getElementById('timerBtn'),
    alarmBtn: document.getElementById('alarmBtn')
};

// Estado de la aplicación
const STATE = {
    is24HourFormat: false,
    isDarkMode: true,
    currentColorTheme: 1,
    isFullscreen: false,
    lastUpdate: 0,
    startTime: Date.now(),
    alarms: [],
    stopwatch: {
        running: false,
        startTime: 0,
        elapsed: 0,
        laps: [],
        interval: null
    },
    timer: {
        running: false,
        targetTime: 0,
        remaining: 600000, // 10 minutos por defecto
        interval: null
    },
    performance: {
        fps: 60,
        lastFrame: 0,
        frameCount: 0
    }
};

/**
 * Inicializar la aplicación
 */
function init() {
    console.log(`🚀 ChronoPro v${CONFIG.VERSION} iniciando...`);
    
    // Configurar año actual
    DOM.currentYear.textContent = new Date().getFullYear();
    
    // Cargar preferencias
    loadPreferences();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Inicializar componentes
    initComponents();
    
    // Actualizar inmediatamente
    updateAll();
    
    // Iniciar loop de animación
    requestAnimationFrame(animationLoop);
    
    // Iniciar mediciones de rendimiento
    startPerformanceMonitor();
    
    // Mostrar notificación de bienvenida
    showNotification('ChronoPro iniciado correctamente', 'success');
    
    console.log('✅ Aplicación inicializada');
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botón de formato de hora
    DOM.formatBtn.addEventListener('click', toggleTimeFormat);
    
    // Botones de tema
    DOM.themeToggle.addEventListener('click', toggleTheme);
    DOM.colorThemeToggle.addEventListener('click', toggleColorTheme);
    DOM.fullscreenToggle.addEventListener('click', toggleFullscreen);
    
    // Botones de funciones
    DOM.stopwatchBtn.addEventListener('click', () => showModal('stopwatchModal'));
    DOM.timerBtn.addEventListener('click', () => showModal('timerModal'));
    DOM.alarmBtn.addEventListener('click', () => showModal('alarmModal'));
    
    // Controles del cronómetro
    DOM.startStopwatch.addEventListener('click', toggleStopwatch);
    DOM.pauseStopwatch.addEventListener('click', toggleStopwatch);
    DOM.resetStopwatch.addEventListener('click', resetStopwatch);
    DOM.lapStopwatch.addEventListener('click', addLap);
    DOM.closeStopwatch.addEventListener('click', () => hideModal('stopwatchModal'));
    
    // Controles del temporizador
    DOM.startTimer.addEventListener('click', toggleTimer);
    DOM.pauseTimer.addEventListener('click', toggleTimer);
    DOM.resetTimer.addEventListener('click', resetTimer);
    DOM.closeTimer.addEventListener('click', () => hideModal('timerModal'));
    
    // Actualizar display del temporizador cuando cambian los inputs
    [DOM.timerHours, DOM.timerMinutes, DOM.timerSeconds].forEach(input => {
        input.addEventListener('input', updateTimerDisplayFromInputs);
    });
    
    // Controles de la alarma
    DOM.addAlarm.addEventListener('click', addNewAlarm);
    DOM.testAlarm.addEventListener('click', testAlarmSound);
    DOM.closeAlarm.addEventListener('click', () => hideModal('alarmModal'));
    
    // Cerrar modales con ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hideModal('stopwatchModal');
            hideModal('timerModal');
            hideModal('alarmModal');
        }
    });
    
    // Detectar cambios de conexión
    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);
    
    // Detectar cambios en la visibilidad de la página
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            updateAll();
            showNotification('Aplicación reactivada', 'info');
        }
    });
}

/**
 * Inicializar componentes
 */
function initComponents() {
    // Cargar alarmas guardadas
    loadAlarms();
    
    // Configurar zona horaria local
    updateLocalTimezone();
    
    // Iniciar actualización de zonas horarias
    updateWorldClocks();
    
    // Iniciar actualización del clima (simulado)
    updateWeather();
    
    // Iniciar actualización de fase lunar
    updateMoonPhase();
    
    // Iniciar contador de tiempo activo
    startUptimeCounter();
}

/**
 * Loop de animación optimizado
 */
function animationLoop(timestamp) {
    // Calcular FPS
    STATE.performance.frameCount++;
    if (timestamp >= STATE.performance.lastFrame + 1000) {
        STATE.performance.fps = STATE.performance.frameCount;
        STATE.performance.frameCount = 0;
        STATE.performance.lastFrame = timestamp;
    }
    
    // Actualizar cada 16ms (~60fps) para animaciones suaves
    if (timestamp - STATE.lastUpdate >= 16) {
        updateClock(new Date());
        updateStopwatchDisplay();
        updateTimerDisplay();
        checkAlarms();
        STATE.lastUpdate = timestamp;
    }
    
    requestAnimationFrame(animationLoop);
}

/**
 * Actualizar todo
 */
function updateAll() {
    const now = new Date();
    updateClock(now);
    updateDate(now);
    updateGreeting(now.getHours());
    updateStats(now);
    updateWorldClocks();
    updatePerformance();
}

/**
 * Actualizar reloj principal - FUNCIÓN CORREGIDA
 */
function updateClock(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const milliseconds = date.getMilliseconds();
    
    // Determinar período (AM/PM)
    const period = hours >= 12 ? 'PM' : 'AM';
    
    // Convertir a formato 12h si es necesario
    if (!STATE.is24HourFormat) {
        hours = hours % 12 || 12;
        DOM.period.textContent = period;
        DOM.period.classList.remove('hidden');
    } else {
        DOM.period.classList.add('hidden');
    }
    
    // Actualizar cada componente por separado con animación
    updateElementWithAnimation(DOM.hours, String(hours).padStart(2, '0'));
    updateElementWithAnimation(DOM.minutes, String(minutes).padStart(2, '0'));
    updateElementWithAnimation(DOM.seconds, String(seconds).padStart(2, '0'));
    
    // CORRECCIÓN: Formatear milisegundos correctamente con punto inicial
    DOM.milliseconds.textContent = String(milliseconds).padStart(3, '0');
    
    // Añadir animación sutil a los milisegundos
    DOM.milliseconds.style.transform = 'scale(1.05)';
    DOM.milliseconds.style.opacity = '0.9';
    setTimeout(() => {
        DOM.milliseconds.style.transform = 'scale(1)';
        DOM.milliseconds.style.opacity = '1';
    }, 50);
}

/**
 * Actualizar elemento con animación
 */
function updateElementWithAnimation(element, newValue) {
    if (element.textContent !== newValue) {
        element.style.transform = 'scale(1.1)';
        element.style.opacity = '0.7';
        element.textContent = newValue;
        
        setTimeout(() => {
            element.style.transform = 'scale(1)';
            element.style.opacity = '1';
        }, 100);
    }
}

/**
 * Actualizar fecha
 */
function updateDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    
    const dateString = date.toLocaleDateString('es-ES', options);
    DOM.date.querySelector('span').textContent = 
        dateString.charAt(0).toUpperCase() + dateString.slice(1);
}

/**
 * Actualizar saludo
 */
function updateGreeting(hour) {
    let greeting, icon;
    
    if (hour >= 5 && hour < 12) {
        greeting = '¡Buenos días! ☀️';
        icon = '☀️';
    } else if (hour >= 12 && hour < 14) {
        greeting = '¡Buen mediodía! 🌤️';
        icon = '🌤️';
    } else if (hour >= 14 && hour < 19) {
        greeting = '¡Buenas tardes! ⛅';
        icon = '⛅';
    } else if (hour >= 19 && hour < 24) {
        greeting = '¡Buenas noches! 🌙';
        icon = '🌙';
    } else {
        greeting = '¡Buenas madrugadas! 🌠';
        icon = '🌠';
    }
    
    DOM.greeting.textContent = greeting;
    DOM.greetingIcon.textContent = icon;
}

/**
 * Actualizar estadísticas
 */
function updateStats(date) {
    // Día del año
    const dayOfYear = getDayOfYear(date);
    DOM.dayOfYear.textContent = dayOfYear;
    
    // Progreso del año
    const totalDays = isLeapYear(date.getFullYear()) ? 366 : 365;
    const yearProgress = (dayOfYear / totalDays * 100).toFixed(1);
    DOM.yearProgress.style.width = `${yearProgress}%`;
    
    // Semana del año
    DOM.weekNumber.textContent = getWeekNumber(date);
    
    // Segundos hoy
    const secondsToday = getSecondsToday(date);
    DOM.secondsToday.textContent = secondsToday.toLocaleString('es-ES');
    
    // Progreso del día
    const dayProgress = getDayProgress(date);
    DOM.dayProgress.textContent = `${dayProgress}%`;
    
    // Actualizar progreso visual
    const progressCard = DOM.dayProgress.closest('.stat-card');
    progressCard.style.background = `linear-gradient(to right, 
        var(--primary) ${dayProgress}%, 
        var(--bg-card) ${dayProgress}%)`;
}

/**
 * Actualizar zonas horarias del mundo
 */
function updateWorldClocks() {
    const now = new Date();
    
    // Nueva York (UTC-5/-4)
    const nyTime = new Date(now.toLocaleString('en-US', {timeZone: 'America/New_York'}));
    DOM.nyTime.textContent = formatTimeForZone(nyTime);
    
    // Londres (UTC+0/+1)
    const londonTime = new Date(now.toLocaleString('en-US', {timeZone: 'Europe/London'}));
    DOM.londonTime.textContent = formatTimeForZone(londonTime, true);
    
    // Tokio (UTC+9)
    const tokyoTime = new Date(now.toLocaleString('en-US', {timeZone: 'Asia/Tokyo'}));
    DOM.tokyoTime.textContent = formatTimeForZone(tokyoTime, true);
}

/**
 * Formatear hora para zona horaria
 */
function formatTimeForZone(date, is24h = false) {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    if (!is24h && !STATE.is24HourFormat) {
        const period = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        return `${hours}:${minutes} ${period}`;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
}

/**
 * Cambiar formato de hora
 */
function toggleTimeFormat() {
    STATE.is24HourFormat = !STATE.is24HourFormat;
    localStorage.setItem('24hFormat', STATE.is24HourFormat);
    
    DOM.formatText.textContent = STATE.is24HourFormat ? 'Formato 12h' : 'Formato 24h';
    DOM.formatBtn.querySelector('i').className = STATE.is24HourFormat ? 
        'fas fa-clock' : 'fas fa-history';
    
    updateAll();
    showNotification(`Formato cambiado a ${STATE.is24HourFormat ? '24h' : '12h'}`, 'info');
}

/**
 * Cambiar tema claro/oscuro
 */
function toggleTheme() {
    STATE.isDarkMode = !STATE.isDarkMode;
    localStorage.setItem('theme', STATE.isDarkMode ? 'dark' : 'light');
    applyTheme();
}

/**
 * Cambiar paleta de colores
 */
function toggleColorTheme() {
    STATE.currentColorTheme = STATE.currentColorTheme % 5 + 1;
    localStorage.setItem('colorTheme', STATE.currentColorTheme);
    applyColorTheme();
    
    const themes = ['Azul', 'Rojo', 'Turquesa', 'Púrpura', 'Naranja'];
    showNotification(`Paleta cambiada: ${themes[STATE.currentColorTheme - 1]}`, 'info');
}

/**
 * Aplicar tema
 */
function applyTheme() {
    if (STATE.isDarkMode) {
        document.documentElement.classList.add('dark-mode');
        document.documentElement.classList.remove('light-mode');
        DOM.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        DOM.themeToggle.title = 'Cambiar a tema claro';
    } else {
        document.documentElement.classList.add('light-mode');
        document.documentElement.classList.remove('dark-mode');
        DOM.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        DOM.themeToggle.title = 'Cambiar a tema oscuro';
    }
}

/**
 * Aplicar paleta de colores
 */
function applyColorTheme() {
    // Remover todas las clases de tema de color
    document.documentElement.classList.remove(
        'color-theme-1',
        'color-theme-2',
        'color-theme-3',
        'color-theme-4',
        'color-theme-5'
    );
    
    // Añadir la clase del tema actual
    document.documentElement.classList.add(`color-theme-${STATE.currentColorTheme}`);
}

/**
 * Cambiar pantalla completa
 */
function toggleFullscreen() {
    if (!STATE.isFullscreen) {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
        } else if (document.documentElement.webkitRequestFullscreen) {
            document.documentElement.webkitRequestFullscreen();
        } else if (document.documentElement.msRequestFullscreen) {
            document.documentElement.msRequestFullscreen();
        }
        STATE.isFullscreen = true;
        DOM.fullscreenToggle.innerHTML = '<i class="fas fa-compress"></i>';
        showNotification('Pantalla completa activada', 'info');
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        STATE.isFullscreen = false;
        DOM.fullscreenToggle.innerHTML = '<i class="fas fa-expand"></i>';
    }
}

/**
 * Mostrar modal
 */
function showModal(modalId) {
    DOM[modalId].classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Ocultar modal
 */
function hideModal(modalId) {
    DOM[modalId].classList.remove('active');
    document.body.style.overflow = 'auto';
}

/**
 * Cronómetro
 */
function toggleStopwatch() {
    if (!STATE.stopwatch.running) {
        // Iniciar o reanudar
        STATE.stopwatch.startTime = Date.now() - STATE.stopwatch.elapsed;
        STATE.stopwatch.running = true;
        
        DOM.startStopwatch.innerHTML = '<i class="fas fa-pause"></i> Pausar';
        DOM.startStopwatch.classList.remove('success-btn');
        DOM.startStopwatch.classList.add('warning-btn');
        DOM.lapStopwatch.disabled = false;
        DOM.pauseStopwatch.disabled = false;
        
        showNotification('Cronómetro iniciado', 'success');
    } else {
        // Pausar
        STATE.stopwatch.running = false;
        STATE.stopwatch.elapsed = Date.now() - STATE.stopwatch.startTime;
        
        DOM.startStopwatch.innerHTML = '<i class="fas fa-play"></i> Continuar';
        DOM.startStopwatch.classList.remove('warning-btn');
        DOM.startStopwatch.classList.add('success-btn');
        
        showNotification('Cronómetro pausado', 'warning');
    }
}

function resetStopwatch() {
    STATE.stopwatch.running = false;
    STATE.stopwatch.elapsed = 0;
    STATE.stopwatch.laps = [];
    STATE.stopwatch.startTime = 0;
    
    DOM.stopwatchDisplay.textContent = '00:00:00.000';
    DOM.lapTimes.innerHTML = '';
    DOM.startStopwatch.innerHTML = '<i class="fas fa-play"></i> Iniciar';
    DOM.startStopwatch.classList.remove('warning-btn');
    DOM.startStopwatch.classList.add('success-btn');
    DOM.lapStopwatch.disabled = true;
    DOM.pauseStopwatch.disabled = true;
    
    showNotification('Cronómetro reiniciado', 'info');
}

function addLap() {
    if (STATE.stopwatch.running) {
        const currentTime = Date.now() - STATE.stopwatch.startTime;
        const lapTime = STATE.stopwatch.laps.length > 0 ? 
            currentTime - STATE.stopwatch.laps[STATE.stopwatch.laps.length - 1].total : 
            currentTime;
        
        STATE.stopwatch.laps.push({
            number: STATE.stopwatch.laps.length + 1,
            time: lapTime,
            total: currentTime
        });
        
        updateLapTimes();
        showNotification(`Vuelta ${STATE.stopwatch.laps.length} registrada`, 'info');
    }
}

function updateStopwatchDisplay() {
    if (STATE.stopwatch.running) {
        STATE.stopwatch.elapsed = Date.now() - STATE.stopwatch.startTime;
        
        const hours = Math.floor(STATE.stopwatch.elapsed / 3600000);
        const minutes = Math.floor((STATE.stopwatch.elapsed % 3600000) / 60000);
        const seconds = Math.floor((STATE.stopwatch.elapsed % 60000) / 1000);
        const milliseconds = Math.floor(STATE.stopwatch.elapsed % 1000);
        
        DOM.stopwatchDisplay.textContent = 
            `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}.` +
            `${String(milliseconds).padStart(3, '0')}`;
    }
}

function updateLapTimes() {
    DOM.lapTimes.innerHTML = '';
    
    STATE.stopwatch.laps.forEach((lap, index) => {
        const lapElement = document.createElement('div');
        lapElement.className = 'lap-item';
        
        const hours = Math.floor(lap.time / 3600000);
        const minutes = Math.floor((lap.time % 3600000) / 60000);
        const seconds = Math.floor((lap.time % 60000) / 1000);
        const milliseconds = Math.floor(lap.time % 1000);
        
        const lapTimeStr = 
            `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}.` +
            `${String(milliseconds).padStart(3, '0')}`;
        
        lapElement.innerHTML = `
            <span class="lap-number">Vuelta ${lap.number}</span>
            <span class="lap-time">${lapTimeStr}</span>
        `;
        
        DOM.lapTimes.appendChild(lapElement);
    });
}

/**
 * Temporizador
 */
function updateTimerDisplayFromInputs() {
    const hours = parseInt(DOM.timerHours.value) || 0;
    const minutes = parseInt(DOM.timerMinutes.value) || 0;
    const seconds = parseInt(DOM.timerSeconds.value) || 0;
    
    STATE.timer.remaining = (hours * 3600 + minutes * 60 + seconds) * 1000;
    updateTimerDisplay();
}

function toggleTimer() {
    if (!STATE.timer.running) {
        // Iniciar temporizador
        if (STATE.timer.remaining <= 0) {
            updateTimerDisplayFromInputs();
        }
        
        STATE.timer.targetTime = Date.now() + STATE.timer.remaining;
        STATE.timer.running = true;
        
        DOM.startTimer.innerHTML = '<i class="fas fa-pause"></i> Pausar';
        DOM.startTimer.classList.remove('success-btn');
        DOM.startTimer.classList.add('warning-btn');
        DOM.pauseTimer.disabled = false;
        
        showNotification('Temporizador iniciado', 'success');
    } else {
        // Pausar temporizador
        STATE.timer.running = false;
        STATE.timer.remaining = STATE.timer.targetTime - Date.now();
        
        DOM.startTimer.innerHTML = '<i class="fas fa-play"></i> Continuar';
        DOM.startTimer.classList.remove('warning-btn');
        DOM.startTimer.classList.add('success-btn');
        
        showNotification('Temporizador pausado', 'warning');
    }
}

function resetTimer() {
    STATE.timer.running = false;
    updateTimerDisplayFromInputs();
    
    DOM.startTimer.innerHTML = '<i class="fas fa-play"></i> Iniciar';
    DOM.startTimer.classList.remove('warning-btn');
    DOM.startTimer.classList.add('success-btn');
    DOM.pauseTimer.disabled = true;
    
    showNotification('Temporizador reiniciado', 'info');
}

function updateTimerDisplay() {
    if (STATE.timer.running) {
        STATE.timer.remaining = STATE.timer.targetTime - Date.now();
        
        if (STATE.timer.remaining <= 0) {
            STATE.timer.remaining = 0;
            STATE.timer.running = false;
            timerComplete();
        }
    }
    
    const totalSeconds = Math.ceil(STATE.timer.remaining / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
        DOM.timerDisplay.textContent = 
            `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}`;
    } else {
        DOM.timerDisplay.textContent = 
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}`;
    }
    
    // Cambiar color cuando queda poco tiempo
    if (STATE.timer.remaining < 30000) { // Menos de 30 segundos
        DOM.timerDisplay.style.color = 'var(--danger)';
        DOM.timerDisplay.style.animation = 'pulse 0.5s infinite';
    } else {
        DOM.timerDisplay.style.color = '';
        DOM.timerDisplay.style.animation = '';
    }
}

function timerComplete() {
    DOM.timerDisplay.textContent = '00:00';
    DOM.timerDisplay.style.color = 'var(--danger)';
    DOM.timerDisplay.style.animation = 'pulse 0.5s infinite';
    
    DOM.startTimer.innerHTML = '<i class="fas fa-play"></i> Iniciar';
    DOM.startTimer.classList.remove('warning-btn');
    DOM.startTimer.classList.add('success-btn');
    DOM.pauseTimer.disabled = true;
    
    // Reproducir sonido de alarma
    DOM.alarmSound.currentTime = 0;
    DOM.alarmSound.play();
    
    showNotification('¡Temporizador completado!', 'warning', 5000);
    
    // Notificación del navegador si está permitido
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Temporizador completado', {
            body: '¡El tiempo ha terminado!',
            icon: '/favicon.ico'
        });
    }
}

/**
 * Sistema de alarmas
 */
function addNewAlarm() {
    const time = DOM.alarmTime.value;
    const [hours, minutes] = time.split(':').map(Number);
    
    const days = Array.from(document.querySelectorAll('.day-checkbox input:checked'))
        .map(input => parseInt(input.value));
    
    if (days.length === 0) {
        showNotification('Selecciona al menos un día', 'warning');
        return;
    }
    
    const alarm = {
        id: Date.now(),
        time: { hours, minutes },
        days: days,
        enabled: true,
        sound: 'default'
    };
    
    STATE.alarms.push(alarm);
    saveAlarms();
    updateAlarmList();
    
    showNotification(`Alarma configurada para ${time}`, 'success');
}

function testAlarmSound() {
    DOM.alarmSound.currentTime = 0;
    DOM.alarmSound.play();
    showNotification('Sonido de alarma probado', 'info');
}

function checkAlarms() {
    const now = new Date();
    const currentDay = now.getDay();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    
    STATE.alarms.forEach(alarm => {
        if (alarm.enabled && 
            alarm.days.includes(currentDay) &&
            alarm.time.hours === currentHours &&
            alarm.time.minutes === currentMinutes &&
            !alarm.triggeredToday) {
            
            triggerAlarm(alarm);
        }
    });
}

function triggerAlarm(alarm) {
    // Marcar como activada hoy
    alarm.triggeredToday = true;
    saveAlarms();
    
    // Reproducir sonido
    DOM.alarmSound.currentTime = 0;
    DOM.alarmSound.play();
    
    // Mostrar notificación
    showNotification(`¡Alarma! Son las ${String(alarm.time.hours).padStart(2, '0')}:${String(alarm.time.minutes).padStart(2, '0')}`, 'warning', 10000);
    
    // Notificación del navegador
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('¡Alarma!', {
            body: `Son las ${String(alarm.time.hours).padStart(2, '0')}:${String(alarm.time.minutes).padStart(2, '0')}`,
            icon: '/favicon.ico'
        });
    }
}

function updateAlarmList() {
    DOM.alarmList.innerHTML = '';
    
    STATE.alarms.forEach(alarm => {
        const alarmElement = document.createElement('div');
        alarmElement.className = 'alarm-item';
        
        const daysText = alarm.days.map(day => ['D','L','M','M','J','V','S'][day]).join('');
        const timeStr = `${String(alarm.time.hours).padStart(2, '0')}:${String(alarm.time.minutes).padStart(2, '0')}`;
        
        alarmElement.innerHTML = `
            <div class="alarm-info">
                <span class="alarm-time">${timeStr}</span>
                <span class="alarm-days">${daysText}</span>
            </div>
            <div class="alarm-controls">
                <button class="alarm-toggle ${alarm.enabled ? 'active' : ''}" 
                        onclick="toggleAlarm(${alarm.id})">
                    <i class="fas fa-power-off"></i>
                </button>
                <button class="alarm-delete" onclick="deleteAlarm(${alarm.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        DOM.alarmList.appendChild(alarmElement);
    });
}

function toggleAlarm(alarmId) {
    const alarm = STATE.alarms.find(a => a.id === alarmId);
    if (alarm) {
        alarm.enabled = !alarm.enabled;
        saveAlarms();
        updateAlarmList();
        showNotification(`Alarma ${alarm.enabled ? 'activada' : 'desactivada'}`, 'info');
    }
}

function deleteAlarm(alarmId) {
    STATE.alarms = STATE.alarms.filter(a => a.id !== alarmId);
    saveAlarms();
    updateAlarmList();
    showNotification('Alarma eliminada', 'info');
}

function loadAlarms() {
    const saved = localStorage.getItem('alarms');
    if (saved) {
        STATE.alarms = JSON.parse(saved);
        updateAlarmList();
    }
}

function saveAlarms() {
    localStorage.setItem('alarms', JSON.stringify(STATE.alarms));
}

/**
 * Funciones de utilidad
 */
function getDayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start;
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
}

function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function getSecondsToday(date) {
    return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
}

function getDayProgress(date) {
    const totalSeconds = 86400;
    const secondsElapsed = getSecondsToday(date);
    return Math.round((secondsElapsed / totalSeconds) * 100);
}

function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

function getTimezone() {
    const offset = new Date().getTimezoneOffset();
    const hours = Math.abs(Math.floor(offset / 60));
    const minutes = Math.abs(offset % 60);
    const sign = offset <= 0 ? '+' : '-';
    
    return `UTC${sign}${String(hours).padStart(2, '0')}${minutes > 0 ? ':' + String(minutes).padStart(2, '0') : ''}`;
}

function updateLocalTimezone() {
    DOM.timezone.textContent = getTimezone();
}

/**
 * Funciones de sistema
 */
function updateWeather() {
    // Simulación de datos del clima
    const temps = [22, 24, 26, 23, 25, 27];
    const temp = temps[Math.floor(Math.random() * temps.length)];
    DOM.weatherTemp.textContent = `${temp}°C`;
    
    const icons = ['fa-sun', 'fa-cloud-sun', 'fa-cloud', 'fa-cloud-rain'];
    const icon = icons[Math.floor(Math.random() * icons.length)];
    DOM.weatherWidget.querySelector('i').className = `fas ${icon}`;
}

function updateMoonPhase() {
    const phases = [
        {name: 'Luna nueva', icon: 'fa-moon'},
        {name: 'Cuarto creciente', icon: 'fa-moon'},
        {name: 'Luna llena', icon: 'fa-moon'},
        {name: 'Cuarto menguante', icon: 'fa-moon'}
    ];
    const phase = phases[Math.floor(Math.random() * phases.length)];
    DOM.moonPhase.querySelector('span').textContent = phase.name;
    DOM.moonPhase.querySelector('i').className = `fas ${phase.icon}`;
}

function updateConnectionStatus() {
    const isOnline = navigator.onLine;
    DOM.connectionStatus.innerHTML = isOnline ? 
        '<i class="fas fa-wifi"></i> Online' : 
        '<i class="fas fa-wifi-slash"></i> Offline';
    DOM.connectionStatus.style.background = isOnline ? 'var(--success)' : 'var(--danger)';
    
    DOM.syncStatus.textContent = isOnline ? 'Sincronizado' : 'Sin conexión';
    DOM.syncStatus.style.color = isOnline ? 'var(--success)' : 'var(--danger)';
}

function startUptimeCounter() {
    setInterval(() => {
        const uptime = Date.now() - STATE.startTime;
        const hours = Math.floor(uptime / 3600000);
        const minutes = Math.floor((uptime % 3600000) / 60000);
        const seconds = Math.floor((uptime % 60000) / 1000);
        
        DOM.uptime.textContent = 
            `Tiempo activo: ${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

function startPerformanceMonitor() {
    setInterval(() => {
        const perf = STATE.performance;
        if (perf.fps > 50) {
            DOM.performance.textContent = 'Excelente';
            DOM.performance.style.color = 'var(--success)';
        } else if (perf.fps > 30) {
            DOM.performance.textContent = 'Bueno';
            DOM.performance.style.color = 'var(--warning)';
        } else {
            DOM.performance.textContent = 'Lento';
            DOM.performance.style.color = 'var(--danger)';
        }
    }, 2000);
}

function updatePerformance() {
    STATE.performance.frameCount++;
}

/**
 * Notificaciones
 */
function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    notification.innerHTML = `
        <i class="fas ${icons[type]}"></i>
        <span>${message}</span>
    `;
    
    DOM.notificationContainer.appendChild(notification);
    
    // Remover después de la duración
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

/**
 * Cargar preferencias
 */
function loadPreferences() {
    // Cargar formato de hora
    const savedFormat = localStorage.getItem('24hFormat');
    if (savedFormat !== null) {
        STATE.is24HourFormat = savedFormat === 'true';
    }
    
    // Cargar tema
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme !== null) {
        STATE.isDarkMode = savedTheme === 'dark';
    } else {
        STATE.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    
    // Cargar paleta de colores
    const savedColorTheme = localStorage.getItem('colorTheme');
    if (savedColorTheme) {
        STATE.currentColorTheme = parseInt(savedColorTheme);
    }
    
    // Aplicar configuraciones
    applyTheme();
    applyColorTheme();
    DOM.formatText.textContent = STATE.is24HourFormat ? 'Formato 12h' : 'Formato 24h';
    updateLocalTimezone();
    
    // Solicitar permisos para notificaciones
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);

// Exportar funciones para el contexto global
window.toggleAlarm = toggleAlarm;
window.deleteAlarm = deleteAlarm;

// Manejar errores
window.addEventListener('error', (event) => {
    console.error('Error:', event.error);
    showNotification(`Error: ${event.message}`, 'error');
});