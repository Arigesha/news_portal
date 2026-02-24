// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
  // Проверяем, включен ли инвертированный скролл
  const scrollInverted = localStorage.getItem('scrollInverted') === 'true';
  if (scrollInverted) {
      document.body.classList.add('inverted-scroll');
  }
  
  // Загружаем посты из localStorage
  loadPosts();
  
  // Загружаем текущего пользователя
  loadCurrentUser();
  
  // Инициализируем обработчики событий
  initEventListeners();
  
  // Устанавливаем сегодняшнюю дату по умолчанию в форме создания поста
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('postDate').value = today;
});

// Инициализация обработчиков событий
function initEventListeners() {
  // Кнопка "Написать пост"
  document.getElementById('writePostBtn').addEventListener('click', function() {
      const currentUser = getCurrentUser();
      if (currentUser) {
          showModal('postModal');
      } else {
          showModal('authModal');
      }
  });
  
  // Форма авторизации
  document.getElementById('loginForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();
      
      if (loginUser(username, password)) {
          hideModal('authModal');
          showModal('postModal');
          document.getElementById('authError').textContent = '';
      } else {
          document.getElementById('authError').textContent = 'Неверное имя пользователя или пароль';
      }
  });
  
  // Форма регистрации
  document.getElementById('registerForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const username = document.getElementById('regUsername').value.trim();
      const password = document.getElementById('regPassword').value.trim();
      
      if (registerUser(username, password)) {
          document.getElementById('successMessage').style.display = 'block';
          document.getElementById('regError').textContent = '';
          
          // Очищаем форму
          document.getElementById('registerForm').reset();
          
          // Автоматический вход после регистрации
          setTimeout(() => {
              setCurrentUser(username);
              hideModal('registerModal');
              showModal('postModal');
          }, 1500);
      } else {
          document.getElementById('regError').textContent = 'Пользователь с таким именем уже существует';
      }
  });
  
  // Форма создания поста
  document.getElementById('createPostForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const topic = document.getElementById('postTopic').value.trim();
      const date = document.getElementById('postDate').value;
      const text = document.getElementById('postText').value.trim();
      const currentUser = getCurrentUser();
      
      if (topic && date && text && currentUser) {
          createPost(topic, date, text, currentUser);
          hideModal('postModal');
          document.getElementById('createPostForm').reset();
          
          // Сбрасываем дату на сегодня
          const today = new Date().toISOString().split('T')[0];
          document.getElementById('postDate').value = today;
      }
  });
  
  // Ссылки для переключения между формами авторизации и регистрации
  document.getElementById('registerLink').addEventListener('click', function(e) {
      e.preventDefault();
      hideModal('authModal');
      showModal('registerModal');
  });
  
  document.getElementById('loginLink').addEventListener('click', function(e) {
      e.preventDefault();
      hideModal('registerModal');
      showModal('authModal');
  });
  
  // Кнопки закрытия модальных окон
  document.querySelectorAll('.close-btn').forEach(btn => {
      btn.addEventListener('click', function() {
          const modal = this.closest('.modal');
          hideModal(modal.id);
      });
  });
  
  // Закрытие модальных окон при клике вне их
  window.addEventListener('click', function(e) {
      if (e.target.classList.contains('modal')) {
          hideModal(e.target.id);
      }
  });
  
  // Обработка нажатия клавиши Escape
  document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
          hideAllModals();
      }
  });
  
  // Инвертированный скролл (дополнительная функция)
  initInvertedScroll();
}

// Функции для работы с модальными окнами
function showModal(modalId) {
  document.getElementById(modalId).style.display = 'flex';
}

function hideModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
  // Сбрасываем сообщения об ошибках
  if (modalId === 'authModal') {
      document.getElementById('authError').textContent = '';
  } else if (modalId === 'registerModal') {
      document.getElementById('successMessage').style.display = 'none';
      document.getElementById('regError').textContent = '';
  }
}

function hideAllModals() {
  document.querySelectorAll('.modal').forEach(modal => {
      modal.style.display = 'none';
  });
}

// Функции для работы с пользователями
function getUsers() {
  const usersJSON = localStorage.getItem('users');
  return usersJSON ? JSON.parse(usersJSON) : {};
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function registerUser(username, password) {
  const users = getUsers();
  
  if (users[username]) {
      return false; // Пользователь уже существует
  }
  
  users[username] = password;
  saveUsers(users);
  return true;
}

function loginUser(username, password) {
  const users = getUsers();
  
  if (users[username] === password) {
      setCurrentUser(username);
      return true;
  }
  
  return false;
}

function setCurrentUser(username) {
  localStorage.setItem('currentUser', username);
  updateUIForUser(username);
}

function getCurrentUser() {
  return localStorage.getItem('currentUser');
}

function loadCurrentUser() {
  const currentUser = getCurrentUser();
  if (currentUser) {
      updateUIForUser(currentUser);
  }
}

function updateUIForUser(username) {
  const writeBtn = document.getElementById('writePostBtn');
  if (username) {
      writeBtn.innerHTML = `<i class="fas fa-pen"></i> Написать пост (${username})`;
  } else {
      writeBtn.innerHTML = `<i class="fas fa-pen"></i> Написать пост`;
  }
}

// Функции для работы с постами
function getPosts() {
  const postsJSON = localStorage.getItem('posts');
  return postsJSON ? JSON.parse(postsJSON) : [];
}

function savePosts(posts) {
  localStorage.setItem('posts', JSON.stringify(posts));
}

function createPost(topic, date, text, author) {
  const posts = getPosts();
  const newPost = {
      id: Date.now(),
      topic: topic,
      date: date,
      text: text,
      author: author,
      timestamp: new Date().toISOString()
  };
  
  posts.unshift(newPost); // Добавляем в начало массива (новые посты сверху)
  savePosts(posts);
  loadPosts();
}

function loadPosts() {
  const posts = getPosts();
  const postsContainer = document.getElementById('postsContainer');
  
  if (posts.length === 0) {
      postsContainer.innerHTML = `
          <div class="post">
              <div class="post-content" style="text-align: center; color: #95a5a6;">
                  <i class="fas fa-newspaper" style="font-size: 3rem; margin-bottom: 20px;"></i>
                  <p>Пока нет ни одного поста. Будьте первым, кто поделится новостью!</p>
              </div>
          </div>
      `;
      return;
  }
  
  postsContainer.innerHTML = '';
  
  posts.forEach(post => {
      const postElement = document.createElement('div');
      postElement.className = 'post';
      postElement.innerHTML = `
          <div class="post-header">
              <div class="post-topic">${escapeHtml(post.topic)}</div>
              <div class="post-date">${formatDate(post.date)}</div>
          </div>
          <div class="post-content">${escapeHtml(post.text).replace(/\n/g, '<br>')}</div>
          <div class="post-author">Автор: ${escapeHtml(post.author)}</div>
      `;
      postsContainer.appendChild(postElement);
  });
}

// Вспомогательные функции
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
  return date.toLocaleDateString('ru-RU', options);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Дополнительная функция для инвертированного скролла
function initInvertedScroll() {
  // Кнопка для переключения режима скролла (можно добавить в интерфейс)
  // Здесь просто как пример реализации
  const toggleScrollBtn = document.createElement('button');
  toggleScrollBtn.innerHTML = '<i class="fas fa-exchange-alt"></i>';
  toggleScrollBtn.className = 'floating-btn';
  toggleScrollBtn.style.left = '30px';
  toggleScrollBtn.style.right = 'auto';
  toggleScrollBtn.title = 'Переключить направление скролла';
  
  toggleScrollBtn.addEventListener('click', function() {
      const isInverted = document.body.classList.toggle('inverted-scroll');
      localStorage.setItem('scrollInverted', isInverted);
      
      // Показать уведомление
      showNotification(isInverted ? 
          'Инвертированный скролл включен' : 
          'Обычный скролл включен');
  });
  
  document.body.appendChild(toggleScrollBtn);
}

// Функция для показа временных уведомлений
function showNotification(message) {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(90deg, #4b6cb7 0%, #182848 100%);
      color: white;
      padding: 15px 25px;
      border-radius: 50px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      z-index: 10000;
      font-weight: 600;
      animation: fadeInOut 3s ease-in-out;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
      notification.remove();
  }, 3000);
}

// Добавляем стили для анимации уведомления
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInOut {
      0% { opacity: 0; top: 0; }
      10% { opacity: 1; top: 20px; }
      90% { opacity: 1; top: 20px; }
      100% { opacity: 0; top: 0; }
  }
`;
document.head.appendChild(style);