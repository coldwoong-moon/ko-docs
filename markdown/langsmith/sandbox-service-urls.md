<!-- 원문: https://docs.langchain.com/langsmith/sandbox-service-urls | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 샌드박스 서비스 URL

브라우저나 코드에서 인증된 URL로 샌드박스 안에서 실행되는 HTTP 서비스에 접근합니다.

서비스 URL을 사용하면 터널, 포트 포워딩, CLI 도구 없이 샌드박스 안에서 실행되는 HTTP 서비스(REST API, Streamlit 앱, Jupyter 노트북, API 문서)에 접근할 수 있습니다. 샌드박스와 포트의 조합마다 고유한 URL이 있으며, 이를 브라우저에서 열거나, 코드에서 호출하거나, 팀원과 공유할 수 있습니다.

![서비스 URL 보기](../../langsmith/img/sb-service-feature.png.webp)

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](sandbox-sdk.md#migrate-from-sandboxclient)를 참고하세요.

## 빠른 시작

샌드박스 안에서 HTTP 서버를 시작한 다음, 접근할 URL을 가져옵니다.

```python
from langsmith.sandbox import Sandboxes

sandboxes = Sandboxes()

with sandboxes.sandbox() as sb:
    handle = sb.run("python -m http.server 8000", timeout=0, wait=False)

    svc = sb.service(port=8000)

    # Open in a browser
    print(svc.browser_url)

    # Or make requests programmatically
    resp = svc.get("/")
    print(resp.status_code)

    handle.kill()
```

## 사용 사례

| 시나리오 | 방법 |
|----------|-----|
| 웹 앱 미리 보기(Streamlit, Jupyter 등) | `sb.service(port=<PORT>)` 후 `browser_url` 열기 |
| 코드나 CI에서 API 호출 | `svc.get(...)` / `svc.post(...)` 또는 서비스 토큰과 함께 `curl` |
| 팀원과 실시간 데모 공유 | UI에서 **Share Link**를 클릭하고 URL 전송 |

## UI에서 서비스 열기

1. 샌드박스 세부 정보 페이지를 엽니다.
2. **Open service** 위젯을 찾습니다.
3. 포트 번호를 입력합니다(예: `3000`).
4. **Open**을 클릭해 새 탭에서 열거나, **Share Link**를 클릭해 팀원에게 보낼 수 있는 URL을 복사합니다.

링크가 있는 사람은 LangSmith 계정이 없어도 누구나 서비스에 접근할 수 있습니다. 토큰이 만료되면 UI에서 새 링크를 생성하세요.

## 시작할 때마다 서비스 계속 실행하기

LangSmith Cloud에서는 `POST /api/v2/sandboxes/boxes`에 `startup_command`를 설정해 서비스를 백그라운드로 실행합니다. `run_config`의 사용자와 작업 디렉터리로 실행됩니다. 문자열은 샌드박스 셸을 통해 실행됩니다. 배열은 실행 파일과 인수를 직접 전달합니다. Python 샌드박스 도우미와 TypeScript 샌드박스 도우미는 이 필드를 노출하지 않습니다. REST API를 사용해 설정하세요.

명령 안에서 서비스 프로세스를 포그라운드로 유지하세요. 프로세스가 종료되면 LangSmith가 백오프를 적용해 다시 시작합니다. 명령은 생성 시, 그리고 기본 유휴 중지 후의 깨우기를 포함해 메모리를 버리는 시작에서 실행됩니다. 메모리를 복원하는 시작은 변경되지 않은 명령을 재개합니다. 샌드박스가 준비되었다고 해서 서비스가 수신 대기 중이라는 뜻은 아닙니다. 트래픽을 보내기 전에 서비스가 준비되었는지 확인하세요.

생성할 때 `startup_command`를 생략하면 스냅샷에서 상속합니다. 새 샌드박스에 기본값을 제공하려면 스냅샷을 빌드할 때 `POST /api/v2/sandboxes/snapshots`에 설정하세요. `POST /api/v2/sandboxes/boxes/{name}/snapshot`으로 실행 중인 샌드박스를 캡처하면 재정의하지 않는 한 샌드박스의 `startup_command`가 유지됩니다. `docker_image`를 설정하는 캡처에는 직접 설정하지 않는 한 `startup_command`가 없으며, 이미지의 `CMD`는 이에 해당하지 않습니다.

명령을 변경하려면 `PATCH /api/v2/sandboxes/boxes/{name}`에 `startup_command`를 설정하세요. 변경 사항은 메모리를 복원하는 시작을 포함해 다음 시작부터 적용됩니다. 지우려면 빈 문자열이나 빈 배열을 전달하세요. 명령줄에 비밀을 넣지 마세요. 샌드박스나 스냅샷을 읽을 수 있는 사람은 누구나 `startup_command`를 볼 수 있습니다.

## SDK에서 서비스 열기

### 서비스 URL 가져오기

샌드박스 인스턴스나 `sandboxes`에서 직접 `service()`를 호출합니다.

```python
svc = sb.service(port=3000)

# Or from sandboxes, by sandbox name
svc = sandboxes.service("my-sandbox", port=3000)

# Customize token lifetime (default: 10 minutes, max: 24 hours)
svc = sb.service(port=3000, expires_in_seconds=3600)
```

!!! note

    서비스 URL을 요청하기 전에 서비스가 실행 중이고 지정한 포트에서 수신 대기하고 있어야 합니다. URL은 트래픽을 라우팅할 뿐 서비스를 시작해 주지 않습니다.

### 요청 보내기

반환된 `ServiceURL` 객체에는 인증 헤더를 주입해 주는 내장 HTTP 도우미가 있습니다.

토큰은 수명이 짧으며(기본값 10분, 최대 24시간) 서버 측 갱신 메커니즘이 없습니다. 토큰이 만료되면 `sb.service(port=...)`를 다시 호출해 새 토큰을 요청하세요.

```python
svc = sb.service(port=8000)

resp = svc.get("/api/items")
resp = svc.post("/api/items", json={"name": "widget"})
resp = svc.put("/api/items/1", json={"name": "updated"})
resp = svc.patch("/api/items/1", json={"status": "active"})
resp = svc.delete("/api/items/1")
```

### 자체 HTTP 클라이언트 사용하기

다른 HTTP 클라이언트를 선호한다면 원시 URL과 토큰을 사용하세요.

```python
import httpx

svc = sb.service(port=8000)

resp = httpx.get(
    svc.service_url + "api/items",
    headers={"X-Langsmith-Sandbox-Service-Token": svc.token},
)
```

### 브라우저에서 열기

브라우저에서 서비스를 열려면 `browser_url`을 사용하세요. 인증 쿠키를 자동으로 설정하므로 이후의 모든 페이지 로드, 이미지, API 호출이 URL에 토큰 없이 인증됩니다.

```python
svc = sb.service(port=8000)
print(svc.browser_url)
```

이 URL을 팀원과 공유할 수 있습니다. 접근하는 데 LangSmith 로그인이 필요하지 않습니다.

### REST API로 URL 생성하기

```bash
curl -X POST \
  "$LANGSMITH_ENDPOINT/api/v2/sandboxes/boxes/{sandbox_name}/service-url" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"port": 3000, "expires_in_seconds": 3600}'
```

응답:

```json
{
  "browser_url": "https://{sandbox-id}--3000.smithbox.dev/_svc/auth?token=ey...",
  "service_url": "https://{sandbox-id}--3000.smithbox.dev/",
  "token": "ey...",
  "expires_at": "2026-04-08T15:30:00Z"
}
```

## 예제: FastAPI 앱 제공하기

```python
from langsmith.sandbox import Sandboxes

sandboxes = Sandboxes()

with sandboxes.sandbox() as sb:
    sb.write("/app/main.py", """
from fastapi import FastAPI

app = FastAPI()
items = []

@app.get("/items")
def list_items():
    return items

@app.post("/items")
def create_item(item: dict):
    items.append(item)
    return item
""")

    sb.run("pip install fastapi uvicorn", timeout=120)
    handle = sb.run(
        "uvicorn main:app --host 0.0.0.0 --port 8000",
        timeout=0,
        wait=False,
        env={"PYTHONPATH": "/app"},
    )

    import time
    time.sleep(3)

    svc = sb.service(port=8000)

    svc.post("/items", json={"name": "widget", "price": 9.99})
    svc.post("/items", json={"name": "gadget", "price": 24.99})

    resp = svc.get("/items")
    print(resp.json())
    # [{"name": "widget", "price": 9.99}, {"name": "gadget", "price": 24.99}]

    # Open the auto-generated API docs in a browser
    print(svc.browser_url)

    handle.kill()
```

## 서비스 URL과 TCP 터널 비교

| | 서비스 URL | TCP 터널 |
|---|---|---|
| **프로토콜** | HTTP | 모든 TCP(데이터베이스, Redis, SSH, HTTP) |
| **설정** | 없음, URL만 있으면 됨 | SDK 또는 CLI 필요 |
| **접근 위치** | 브라우저, 스크립트, CI, 어디서나 | 로컬 머신만 |
| **공유** | URL을 복사해 전송 | 공유 불가 |
| **다중 페이지 웹 앱** | 완전 지원(하위 도메인 라우팅) | 완전 지원(로컬 포트) |
| **HTTP가 아닌 서비스** | 지원하지 않음 | 완전 지원 |

브라우저에서 접근하거나 다른 사람과 공유하려는 HTTP 서비스에는 **서비스 URL**을 사용하세요. HTTP가 아닌 프로토콜(`psql`이나 `redis-cli` 등)이거나 로컬에서만 접근해야 할 때는 **[TCP 터널](sandbox-sdk.md#tcp-tunnels-python)**을 사용하세요.

실행 중인 서비스가 아니라 파일 하나를 공유하려면 **[다운로드 링크](sandbox-download-links.md)**를 사용하세요.

## 문제 해결

| 오류 | 원인 | 해결 방법 |
|-------|-------|-----|
| **"Service link has expired"** | 토큰 수명 초과 | LangSmith에서 서비스를 다시 열거나 `sb.service()`를 호출해 새 URL을 받으세요 |
| **"Service is not reachable"** | 해당 포트에서 수신 대기하는 것이 없음 | 샌드박스 안에서 서버가 실행 중인지 확인하세요 |
| **"Authentication required"** | 헤더나 쿠키에 토큰이 없음 | 브라우저 접근에는 `browser_url`을 사용하거나 `X-Langsmith-Sandbox-Service-Token` 헤더를 설정하세요 |
