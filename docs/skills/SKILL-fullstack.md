# SKILL: Integración Full Stack Django + React – SGE

> Skill especial para Claude Code. Cubre Docker, CI/CD Azure Pipelines y patrones de integración end-to-end.

---

## docker-compose.yml (Desarrollo)

```yaml
version: '3.9'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: sge_db
      POSTGRES_USER: sge_user
      POSTGRES_PASSWORD: sge_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build:
      context: ./backend
      dockerfile: ../docker/Dockerfile.backend
    command: python manage.py runserver 0.0.0.0:8000
    volumes:
      - ./backend:/app
      - media_files:/app/media
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    depends_on:
      - db

  frontend:
    build:
      context: ./frontend
      dockerfile: ../docker/Dockerfile.frontend
    command: npm run dev -- --host
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:8000/api

volumes:
  postgres_data:
  media_files:
```

---

## docker/Dockerfile.backend

```dockerfile
FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    libpq-dev gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3"]
```

---

## docker/Dockerfile.frontend

```dockerfile
FROM node:20-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY ../docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

---

## docker/nginx.conf

```nginx
server {
    listen 80;

    # Servir frontend React
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Proxy al backend Django
    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Archivos de media (logos, etc.)
    location /media/ {
        proxy_pass http://backend:8000;
    }
}
```

---

## backend/.env (Ejemplo)

```env
SECRET_KEY=django-insecure-cambia-esto-en-produccion
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=sge_db
DB_USER=sge_user
DB_PASSWORD=sge_password
DB_HOST=db
DB_PORT=5432
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## frontend/.env (Ejemplo)

```env
VITE_API_URL=http://localhost:8000/api
```

---

## azure-pipelines.yml

```yaml
trigger:
  branches:
    include:
      - main
      - develop

variables:
  PYTHON_VERSION: '3.12'
  NODE_VERSION: '20'
  DOCKER_REGISTRY: 'sgeregistry.azurecr.io'

stages:

# ============================================================
# STAGE 1: Backend Django (pytest)
# ============================================================
- stage: Backend
  displayName: 'Backend – Django Tests'
  jobs:
  - job: TestBackend
    pool:
      vmImage: 'ubuntu-latest'
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_DB: sge_test
          POSTGRES_USER: sge_user
          POSTGRES_PASSWORD: sge_password
        ports:
          - 5432:5432
    steps:
    - task: UsePythonVersion@0
      inputs:
        versionSpec: '$(PYTHON_VERSION)'

    - script: |
        cd backend
        pip install -r requirements.txt
      displayName: 'Instalar dependencias Python'

    - script: |
        cd backend
        cp .env.example .env
        echo "DB_HOST=localhost" >> .env
        python manage.py migrate --settings=config.settings.testing
        pytest --cov=apps --cov-report=xml --cov-fail-under=70 -v
      displayName: 'Ejecutar pruebas pytest + cobertura'
      env:
        DJANGO_SETTINGS_MODULE: config.settings.testing

    - task: PublishCodeCoverageResults@1
      inputs:
        codeCoverageTool: 'Cobertura'
        summaryFileLocation: 'backend/coverage.xml'

# ============================================================
# STAGE 2: Frontend React (Vitest)
# ============================================================
- stage: Frontend
  displayName: 'Frontend – React Tests + Build'
  dependsOn: []
  jobs:
  - job: TestFrontend
    pool:
      vmImage: 'ubuntu-latest'
    steps:
    - task: NodeTool@0
      inputs:
        versionSpec: '$(NODE_VERSION)'

    - script: |
        cd frontend
        npm ci
      displayName: 'Instalar dependencias npm'

    - script: |
        cd frontend
        npm run test -- --coverage --reporter=verbose
      displayName: 'Ejecutar pruebas Vitest'

    - script: |
        cd frontend
        npm run build
      displayName: 'Build React (Vite)'

# ============================================================
# STAGE 3: Docker Build & Push
# ============================================================
- stage: Docker
  displayName: 'Docker – Build & Push'
  dependsOn:
    - Backend
    - Frontend
  condition: and(succeeded('Backend'), succeeded('Frontend'), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
  jobs:
  - job: DockerBuild
    pool:
      vmImage: 'ubuntu-latest'
    steps:
    - task: Docker@2
      displayName: 'Build & Push Backend'
      inputs:
        containerRegistry: 'AzureContainerRegistry'
        repository: 'sge-backend'
        command: 'buildAndPush'
        dockerfile: 'docker/Dockerfile.backend'
        buildContext: 'backend'
        tags: |
          $(Build.BuildId)
          latest

    - task: Docker@2
      displayName: 'Build & Push Frontend'
      inputs:
        containerRegistry: 'AzureContainerRegistry'
        repository: 'sge-frontend'
        command: 'buildAndPush'
        dockerfile: 'docker/Dockerfile.frontend'
        buildContext: 'frontend'
        tags: |
          $(Build.BuildId)
          latest

# ============================================================
# STAGE 4: Deploy (Azure App Service)
# ============================================================
- stage: Deploy
  displayName: 'Deploy – Azure App Service'
  dependsOn: Docker
  condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
  jobs:
  - deployment: DeployProd
    environment: 'production'
    pool:
      vmImage: 'ubuntu-latest'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebAppContainer@1
            displayName: 'Deploy Backend'
            inputs:
              azureSubscription: 'AzureServiceConnection'
              appName: 'sge-backend-app'
              containers: '$(DOCKER_REGISTRY)/sge-backend:$(Build.BuildId)'

          - task: AzureWebAppContainer@1
            displayName: 'Deploy Frontend'
            inputs:
              azureSubscription: 'AzureServiceConnection'
              appName: 'sge-frontend-app'
              containers: '$(DOCKER_REGISTRY)/sge-frontend:$(Build.BuildId)'
```

---

## Patrones de Integración End-to-End

### 1. Login Completo (React → Django → React)

```
Usuario llena formulario React
  → React Hook Form valida campos
  → Axios POST /api/auth/login/ { username, password }
  → Django verifica credenciales (authenticate())
  → SimpleJWT genera access + refresh tokens
  → Django retorna { access, refresh, nombre, rol }
  → Zustand authStore guarda tokens + usuario
  → React Router redirige a /dashboard
```

### 2. Request Autenticado con Refresh Automático

```
Componente React llama api.get('/emprendedores/')
  → Interceptor Axios añade Authorization: Bearer <accessToken>
  → Si 200: retorna datos normalmente
  → Si 401: interceptor llama /api/auth/token/refresh/
    → Si refresh OK: repite request original con nuevo token
    → Si refresh falla: logout() + redirect a /login
```

### 3. Upload de Logo (Multipart)

```jsx
// Frontend: FormData con archivo
const formData = new FormData();
formData.append('nombre', data.nombre);
formData.append('logo', data.logo[0]); // FileList
await api.post('/emprendimientos/', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

// Backend: Django maneja automáticamente con ImageField
# El serializer usa request.FILES automáticamente en DRF
```

### 4. Manejo de Errores de Validación Backend → Frontend

```python
# Backend DRF retorna HTTP 400:
{
  "nombre": ["Este campo es requerido."],
  "email": ["Ingrese una dirección de correo electrónico válida."]
}
```

```js
// Frontend muestra por campo:
} catch (err) {
  const errores = err.response?.data;
  if (typeof errores === 'object') {
    Object.entries(errores).forEach(([campo, msgs]) => {
      setError(campo, { message: Array.isArray(msgs) ? msgs[0] : msgs });
    });
  }
}
```

---

## Configuración de Azure DevOps Boards

### Work Item Types a usar
- **Epic** → Autenticación, Emprendedores, Emprendimientos, Eventos, Dashboard, Reportes, Auditoría
- **User Story (HU)** → Las 13 historias de usuario
- **Task** → Sub-tareas técnicas (Backend, Frontend, Testing)
- **Bug** → Errores encontrados en QA

### Cómo crear los Sprints en Azure DevOps
1. Ir a **Boards → Project Settings → Team → Iterations**
2. Crear 4 iterations:
   - Sprint 1: Semanas 1-2
   - Sprint 2: Semanas 3-4
   - Sprint 3: Semanas 5-6
   - Sprint 4: Semanas 7-8
3. En cada User Story asignar:
   - **Story Points** (ver tabla en CLAUDE.md)
   - **Iteration** (Sprint correspondiente)
   - **Area**: SGE
4. La **Burndown Chart** se genera automáticamente en Boards → Sprints → Analytics

### Estado de Work Items
```
New → Active → Resolved → Closed
       ↑                     ↓
       └──── (si hay bugs) ──┘
```

---

## Checklist de Integración Full Stack

### Antes del primer commit
- [ ] docker-compose.yml funciona con `docker-compose up`
- [ ] Backend responde en http://localhost:8000/api/
- [ ] Frontend responde en http://localhost:5173/
- [ ] CORS configurado correctamente (django-cors-headers)
- [ ] Variables de entorno separadas en .env (no commitear)
- [ ] .gitignore incluye: .env, __pycache__, node_modules, media/, dist/

### Antes de cada PR
- [ ] `pytest` pasa sin errores en backend
- [ ] `npm run test` pasa sin errores en frontend
- [ ] `npm run build` genera dist/ sin errores
- [ ] No hay secrets hardcodeados en el código

### Antes del deploy a producción
- [ ] DEBUG=False en settings de producción
- [ ] SECRET_KEY diferente al de desarrollo
- [ ] ALLOWED_HOSTS configurado con el dominio real
- [ ] Migraciones aplicadas: `python manage.py migrate`
- [ ] Archivos estáticos recolectados: `python manage.py collectstatic`
- [ ] SSL/HTTPS configurado en Nginx
