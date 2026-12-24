<!-- 원문: https://starlette.dev/background/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->


Starlette에는 프로세스 내 백그라운드 작업을 위한 `BackgroundTask` 클래스가 있습니다.

백그라운드 작업은 응답에 연결해야 하며, 응답이 전송된 다음에만
실행됩니다.

### 백그라운드 작업 하나

응답에 단일 백그라운드 작업을 추가하는 데 사용합니다.

시그니처: `BackgroundTask(func, *args, **kwargs)`

```python
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route
from starlette.background import BackgroundTask


...

async def signup(request):
    data = await request.json()
    username = data['username']
    email = data['email']
    task = BackgroundTask(send_welcome_email, to_address=email)
    message = {'status': 'Signup successful'}
    return JSONResponse(message, background=task)

async def send_welcome_email(to_address):
    ...


routes = [
    Route('/user/signup', endpoint=signup, methods=['POST'])
]

app = Starlette(routes=routes)
```

### BackgroundTasks

응답에 여러 백그라운드 작업을 추가하는 데 사용합니다.

시그니처: `BackgroundTasks(tasks=[])`

```python
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.background import BackgroundTasks
from starlette.routing import Route

async def signup(request):
    data = await request.json()
    username = data['username']
    email = data['email']
    tasks = BackgroundTasks()
    tasks.add_task(send_welcome_email, to_address=email)
    tasks.add_task(send_admin_notification, username=username)
    message = {'status': 'Signup successful'}
    return JSONResponse(message, background=tasks)

async def send_welcome_email(to_address):
    ...

async def send_admin_notification(username):
    ...

routes = [
    Route('/user/signup', endpoint=signup, methods=['POST'])
]

app = Starlette(routes=routes)
```

!!! important "중요"
    작업은 순서대로 실행됩니다. 작업 중 하나에서 예외가 발생하면
    그 뒤의 작업들은 실행될 기회를 얻지 못합니다.
