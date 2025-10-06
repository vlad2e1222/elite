// Telegram бот настройки - НОВЫЙ БОТ!
const botToken = '8374567024:AAHN347cWHTzF4wr2u_biKq2Y2NGg0RINGg';
const chatId = '1160945554';

// Улучшенная функция отправки в Telegram
async function sendToTelegram(message) {
    try {
        console.log('🔄 Отправляем сообщение в Telegram...');
        
        // Простой GET запрос
        const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(message)}`;
        
        console.log('📡 URL запроса:', url);
        
        const response = await fetch(url);
        const data = await response.json();
        
        console.log('📨 Ответ от Telegram:', data);
        
        if (data.ok) {
            console.log('✅ УСПЕХ: Сообщение отправлено в Telegram!');
            return true;
        } else {
            console.error('❌ ОШИБКА Telegram:', data.description);
            
            if (data.description.includes('bot was blocked') || data.description.includes('Forbidden')) {
                showMessage('❌ БОТ ЗАБЛОКИРОВАН! Разблокируйте бота в Telegram и напишите ему сообщение!', 'error');
            } else if (data.description.includes('chat not found')) {
                showMessage('❌ Напишите боту сообщение в Telegram!', 'error');
            } else {
                showMessage('❌ Ошибка отправки: ' + data.description, 'error');
            }
            
            return false;
        }
        
    } catch (error) {
        console.error('💥 Ошибка сети:', error);
        showMessage('❌ Ошибка сети. Проверьте интернет соединение', 'error');
        return false;
    }
}

// Функция для создания красивого сообщения из формы
function createTelegramMessage(form) {
    let message = '🎯 *НОВАЯ ЗАЯВКА С САЙТА УЛЫБКА ELITE*\n\n';
    
    // Получаем данные формы
    const formData = new FormData(form);
    
    // Русские названия полей
    const fieldNames = {
        'name': '👤 Имя',
        'phone': '📞 Телефон', 
        'doctor': '👨‍⚕️ Врач',
        'service': '🛎️ Услуга',
        'message': '💬 Сообщение'
    };
    
    // Добавляем все поля в сообщение
    for (let [key, value] of formData.entries()) {
        if (value && value.toString().trim() !== '') {
            const fieldName = fieldNames[key] || key;
            message += `*${fieldName}:* ${value}\n`;
        }
    }
    
    // Добавляем дополнительную информацию
    message += `\n⏰ *Время:* ${new Date().toLocaleString('ru-RU')}`;
    message += `\n🌐 *Страница:* ${window.location.href}`;
    message += `\n\n_Заявка отправлена с сайта Улыбка ELITE_`;
    
    return message;
}

// Показываем красивое сообщение
function showMessage(text, type = 'success') {
    // Удаляем старые сообщения
    const oldMessages = document.querySelectorAll('.custom-alert');
    oldMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'custom-alert';
    messageDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${type === 'success' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'linear-gradient(135deg, #ff6b6b, #ee5a24)'};
        color: white;
        padding: 30px 40px;
        border-radius: 20px;
        font-weight: 700;
        z-index: 10000;
        box-shadow: 0 25px 60px rgba(0,0,0,0.4);
        text-align: center;
        max-width: 400px;
        font-family: 'Montserrat', sans-serif;
        border: 3px solid rgba(255,255,255,0.2);
    `;
    
    messageDiv.innerHTML = `
        <div style="font-size: 50px; margin-bottom: 15px;">
            ${type === 'success' ? '💎' : '❌'}
        </div>
        <div style="font-size: 18px; line-height: 1.4;">${text}</div>
    `;
    
    document.body.appendChild(messageDiv);
    
    // Автоматически скрываем через 5 секунд
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        messageDiv.style.transition = 'all 0.5s ease';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 500);
    }, 5000);
}

// Обработчик отправки формы
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    console.log('🚀 Форма отправляется!', form);
    
    // Находим кнопку отправки
    const submitButton = form.querySelector('button[type="submit"]');
    if (!submitButton) return;
    
    // Сохраняем оригинальный текст кнопки
    const originalText = submitButton.innerHTML;
    const originalDisabled = submitButton.disabled;
    
    // Показываем загрузку
    submitButton.innerHTML = '⏳ Отправляем...';
    submitButton.disabled = true;
    
    try {
        // Создаем сообщение для Telegram
        const telegramMessage = createTelegramMessage(form);
        console.log('📨 Сообщение для Telegram:', telegramMessage);
        
        // Отправляем в Telegram
        const isSuccess = await sendToTelegram(telegramMessage);
        
        if (isSuccess) {
            // Показываем красивый успех
            showMessage('✅ Заявка отправлена! Мы свяжемся с вами в течение 15 минут', 'success');
            
            // Очищаем форму
            form.reset();
            
            // Дополнительная анимация успеха
            const successEffect = document.createElement('div');
            successEffect.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: radial-gradient(circle, rgba(102,126,234,0.1) 0%, transparent 70%);
                pointer-events: none;
                z-index: 9998;
                animation: fadeOut 2s ease-in-out;
            `;
            document.body.appendChild(successEffect);
            
            setTimeout(() => {
                if (successEffect.parentNode) {
                    successEffect.remove();
                }
            }, 2000);
            
        } else {
            throw new Error('Не удалось отправить заявку в Telegram');
        }
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        showMessage('❌ Ошибка отправки. Позвоните нам: +7 (495) 123-45-67', 'error');
    } finally {
        // Восстанавливаем кнопку
        submitButton.innerHTML = originalText;
        submitButton.disabled = originalDisabled;
    }
}

// Настройка всех форм на странице
function setupAllForms() {
    console.log('🔧 Настраиваем формы на странице...');
    
    const allForms = document.querySelectorAll('form');
    console.log(`📋 Найдено ${allForms.length} форм`);
    
    allForms.forEach((form, index) => {
        console.log(`📝 Форма ${index + 1}:`, form);
        
        // Удаляем старые обработчики
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        // Добавляем новый обработчик
        newForm.addEventListener('submit', handleFormSubmit);
    });
}

// Тестовая функция
async function testTelegramBot() {
    const testMessage = `
🧪 *ТЕСТОВОЕ СООБЩЕНИЕ ОТ САЙТА*

👤 *Имя:* Тестовый пользователь
📞 *Телефон:* +7 (999) 999-99-99
👨‍⚕️ *Врач:* Доктор Иванов
🛎️ *Услуга:* Консультация

⏰ *Время:* ${new Date().toLocaleString('ru-RU')}
🌐 *Страница:* ${window.location.href}

✅ *Если вы видите это сообщение - бот работает правильно!*
    `;
    
    console.log('🧪 Начинаем тест отправки...');
    
    const success = await sendToTelegram(testMessage);
    
    if (success) {
        showMessage('✅ Тест успешен! Проверьте Telegram', 'success');
    } else {
        showMessage('❌ Тест не пройден. Проверьте консоль браузера', 'error');
    }
}

// Добавляем кнопку тестирования
function addTestButton() {
    // Удаляем старую кнопку если есть
    const oldBtn = document.getElementById('telegram-test-button');
    if (oldBtn) oldBtn.remove();
    
    const testBtn = document.createElement('button');
    testBtn.id = 'telegram-test-button';
    testBtn.innerHTML = '🧪 Тест Telegram';
    testBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        padding: 15px 20px;
        border-radius: 12px;
        cursor: pointer;
        z-index: 9999;
        font-weight: 700;
        font-family: 'Montserrat', sans-serif;
        box-shadow: 0 8px 25px rgba(102,126,234,0.3);
        transition: all 0.3s ease;
        font-size: 14px;
    `;
    
    testBtn.onmouseover = function() {
        this.style.transform = 'translateY(-3px)';
        this.style.boxShadow = '0 12px 30px rgba(102,126,234,0.4)';
    };
    
    testBtn.onmouseout = function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0 8px 25px rgba(102,126,234,0.3)';
    };
    
    testBtn.onclick = testTelegramBot;
    document.body.appendChild(testBtn);
}

// Проверяем доступность бота
async function checkBot() {
    try {
        console.log('🔍 Проверяем бота...');
        const response = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
        const data = await response.json();
        
        if (data.ok) {
            console.log('✅ Бот доступен:', data.result);
            showMessage('🤖 Бот готов к работе!', 'success');
            return true;
        } else {
            console.error('❌ Бот недоступен:', data.description);
            showMessage('❌ Бот недоступен. Проверьте токен', 'error');
            return false;
        }
    } catch (error) {
        console.error('💥 Ошибка проверки бота:', error);
        showMessage('❌ Ошибка сети при проверке бота', 'error');
        return false;
    }
}

// Запускаем когда страница загружена
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Страница загружена! Настраиваем Telegram бота...');
    
    // Добавляем CSS анимацию
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeOut {
            0% { opacity: 1; }
            100% { opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // Добавляем кнопку сразу
    addTestButton();
    
    // Проверяем бота
    setTimeout(async () => {
        const botAvailable = await checkBot();
        
        if (botAvailable) {
            // Настраиваем формы
            setTimeout(() => {
                setupAllForms();
                console.log('✅ Все формы настроены!');
            }, 1000);
        }
    }, 2000);
});

// Глобальные функции для тестирования
window.testBot = testTelegramBot;
window.checkTelegram = checkBot;