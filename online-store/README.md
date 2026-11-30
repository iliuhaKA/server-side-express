# Интернет-магазин

## Данные студента

- Имя и фамилия: Ilia Caralasciuc
- Группа: укажите номер группы перед защитой

## Назначение

Веб-приложение для просмотра каталога товаров и управления интернет-магазином.
Обычные пользователи могут просматривать товары, категории, профиль и статистику.
Администраторы имеют право добавлять, редактировать и удалять категории и товары.

## Используемые технологии

Node.js, Express.js, PostgreSQL, Sequelize, EJS, bcrypt, express-session,
express-validator, Morgan, Socket.IO и CSS.

## Модели и связи

- `User`: имя, уникальный email, хеш пароля, роль и дата последнего входа.
- `Category`: название, описание, позиция и активность.
- `Product`: название, описание, цена, остаток, бренд и статус.

Связь: одна категория содержит много товаров. В Sequelize используется
`Category.hasMany(Product)` и `Product.belongsTo(Category)`.

## Установка

```powershell
cd C:\MyWorkspace\Workflow\server-side\online-store
npm install
createdb -U postgres online_store
npm run seed
npm start
```

Если база уже существует, создайте её через pgAdmin или SQL:

```sql
CREATE DATABASE online_store;
```

Приложение запускается по адресу `http://localhost:3000`.

## Переменные окружения

Пример файла `.env`:

```text
PORT=3000
DB_NAME=online_store
DB_USER=postgres
DB_PASSWORD=example_password
DB_HOST=localhost
DB_PORT=5432
SESSION_SECRET=example_session_secret
BCRYPT_ROUNDS=10
```

Настоящие пароли и секреты в репозиторий не добавляйте.

## Основные маршруты

| Метод | Маршрут | Доступ |
|---|---|---|
| GET | `/products` | Все |
| GET | `/products/:id` | Все |
| GET/POST | `/products/create`, `/products` | Администратор |
| GET/POST | `/products/:id/edit`, `/products/:id` | Администратор |
| POST | `/products/:id/delete` | Администратор |
| GET | `/categories` | Все |
| GET | `/categories/:id` | Все |
| GET/POST | `/categories/create`, `/categories` | Администратор |
| GET/POST | `/categories/:id/edit`, `/categories/:id` | Администратор |
| POST | `/categories/:id/delete` | Администратор |
| GET/POST | `/register` | Гость |
| GET/POST | `/login` | Гость |
| POST | `/logout` | Авторизованный пользователь |
| GET | `/profile` | Авторизованный пользователь |
| GET | `/statistics` | Авторизованный пользователь |

## Тестовый администратор

- Email: `admin@store.local`
- Пароль: `Admin123`

Данные создаются командой `npm run seed`.
