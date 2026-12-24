<!-- 원문: https://fastapi.tiangolo.com/reference/background/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 백그라운드 작업 - `BackgroundTasks`

*경로 처리 함수*나 의존성 함수에서 `BackgroundTasks` 타입의 매개변수를 선언한 다음, 이를 사용하여 응답이 전송된 후 백그라운드 작업이 실행되도록 예약할 수 있습니다.

`fastapi`에서 직접 임포트할 수 있습니다.

```python
from fastapi import BackgroundTasks
```

<a id="fastapi.background.BackgroundTasks"></a>

## `fastapi.BackgroundTasks` {#fastapi.BackgroundTasks}

```python
BackgroundTasks(tasks=None)
```

기반 클래스: `StarletteBackgroundTasks`

응답이 클라이언트로 전송된 후 호출되는 백그라운드 작업의 컬렉션입니다.

자세한 내용은 [백그라운드 작업에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/background-tasks/)를 참고하세요.

#### 예제

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def write_notification(email: str, message=""):
    with open("log.txt", mode="w") as email_file:
        content = f"notification for {email}: {message}"
        email_file.write(content)

@app.post("/send-notification/{email}")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_notification, email, message="some notification")
    return {"message": "Notification sent in the background"}
```

[`starlette/background.py`](https://github.com/Kludex/starlette/blob/1.7.0/starlette/background.py#L27-L28)의 소스 코드

<a id="starlette.background.BackgroundTask.func"></a>

### `func` {#fastapi.BackgroundTasks.func}

`instance-attribute`

```python
func = func
```

<a id="starlette.background.BackgroundTask.args"></a>

### `args` {#fastapi.BackgroundTasks.args}

`instance-attribute`

```python
args = args
```

<a id="starlette.background.BackgroundTask.kwargs"></a>

### `kwargs` {#fastapi.BackgroundTasks.kwargs}

`instance-attribute`

```python
kwargs = kwargs
```

<a id="starlette.background.BackgroundTask.is_async"></a>

### `is_async` {#fastapi.BackgroundTasks.is_async}

`instance-attribute`

```python
is_async = is_async_callable(func)
```

<a id="starlette.background.BackgroundTasks.tasks"></a>

### `tasks` {#fastapi.BackgroundTasks.tasks}

`instance-attribute`

```python
tasks = list(tasks) if tasks else []
```

<a id="fastapi.background.BackgroundTasks.add_task"></a>

### `add_task` {#fastapi.BackgroundTasks.add_task}

```python
add_task(func, *args, **kwargs)
```

응답이 전송된 후 백그라운드에서 호출할 함수를 추가합니다.

자세한 내용은 [백그라운드 작업에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/background-tasks/)를 참고하세요.

**매개변수:**

- **`func`** (`Callable[P, Any]`)

    응답이 전송된 후 호출할 함수입니다.

    일반 `def` 함수일 수도 있고 `async def` 함수일 수도 있습니다.

[`fastapi/background.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/background.py#L41-L62)의 소스 코드
