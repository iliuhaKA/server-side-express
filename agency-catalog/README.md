# DOMA Agency — система управления агентством недвижимости

## Данные студента

- Имя и фамилия: Ilia Caralasciuc
- Группа: IA2403

## Назначение приложения

Приложение помогает агентству вести список сотрудников-агентов и объектов
недвижимости, назначать ответственного агента объекту, отслеживать цену,
площадь и статус объекта. Посетители могут смотреть и фильтровать каталог.
Авторизованные пользователи имеют доступ к статистике и профилю, а
администраторы управляют агентами и объектами.

## Технологии

Node.js, Express.js, PostgreSQL, Sequelize, EJS, bcrypt, express-session,
express-validator, Morgan, Socket.IO и CSS.

## Модели и связь

- `User`: имя, уникальный email, bcrypt-хеш пароля, роль и последний вход.
- `Agent`: имя, email, телефон, специализация, стаж и активность.
- `Property`: название, адрес, описание, цена, площадь, количество комнат,
  тип недвижимости, статус и ответственный агент.

Связь один-ко-многим: один агент может отвечать за несколько объектов
недвижимости. Реализована как `Agent.hasMany(Property)` и
`Property.belongsTo(Agent)`.

## Запуск

1. Создайте PostgreSQL базу `agency_catalog` или запустите контейнер с ней.
2. Установите зависимости и запустите приложение:

```powershell
cd C:\MyWorkspace\Workflow\server-side\agency-catalog
npm install
npm run seed
npm start
```

Пример запуска PostgreSQL в Docker:

```powershell
docker run --name agency-catalog-postgres `
  -e POSTGRES_DB=agency_catalog `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=postgres `
  -p 5432:5432 `
  -d postgres
```

Если PostgreSQL контейнер уже работает, создайте в нём базу командой
`docker exec -it <имя-контейнера> createdb -U postgres agency_catalog`.
Параметр `DB_NAME` в `.env` уже установлен в `agency_catalog`.
Приложение доступно по адресу `http://localhost:3000`.

При запуске Sequelize создаёт новые таблицы `Agents` и `Properties`.
Существующие старые таблицы `Categories` и `Products` автоматически не
удаляются, чтобы не потерять данные; новая версия приложения их не использует.

## Переменные окружения

Пример `.env` (подставьте свои локальные пароль и секрет):

```text
PORT=3000
DB_NAME=agency_catalog
DB_USER=postgres
DB_PASSWORD=your_local_password
DB_HOST=localhost
DB_PORT=5432
SESSION_SECRET=replace_with_a_long_random_secret
BCRYPT_ROUNDS=10
```

Не добавляйте реальные пароли и секреты в репозиторий.

## Основные маршруты

| Метод | Маршрут | Доступ |
|---|---|---|
| GET | `/properties` | Все |
| GET | `/properties/:id` | Все |
| GET/POST | `/properties/create`, `/properties` | Администратор |
| GET/POST | `/properties/:id/edit`, `/properties/:id` | Администратор |
| POST | `/properties/:id/delete` | Администратор |
| GET | `/agents` | Все |
| GET | `/agents/:id` | Все |
| GET/POST | `/agents/create`, `/agents` | Администратор |
| GET/POST | `/agents/:id/edit`, `/agents/:id` | Администратор |
| POST | `/agents/:id/delete` | Администратор |
| GET/POST | `/register`, `/login` | Гость |
| POST | `/logout` | Авторизованный |
| GET | `/profile`, `/statistics` | Авторизованный |

Каталог объектов поддерживает поиск по названию и адресу, фильтры по типу и
статусу, сортировку по названию, цене, площади и числу комнат.

## Тестовые данные администратора

- Email: `admin@agency.local`
- Пароль: `Admin123`

Команда `npm run seed` создаёт администратора, двух агентов и примеры объектов.
