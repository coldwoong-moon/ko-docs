<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Agent Mesh 시작하기

A2A 또는 FastAPI로 재개 가능한 첫 이벤트 스트림을 만듭니다.

브라우저 데모 하나를 선택하세요. Agent2Agent(A2A) 작업 업데이트에 다시 연결하거나, FastAPI로 애플리케이션 정의 서버 전송 이벤트(SSE)를 재개합니다. 어느 예제에도 모델 계정이 필요하지 않습니다.

## 시작하기 전에

Python 3.11 이상, `pip`, 브라우저, 그리고 네이티브 생산자 멱등성(`XADD IDMP`)을 갖춘 버전 8.6.2 이상을 실행하는 Redis 데이터베이스가 필요합니다. A2A 예제에는 JSON(JavaScript Object Notation) 지원도 필요합니다. JSON이 활성화된 공식 Redis 배포판은 이를 제공하며, 소스 빌드에서는 JSON 모듈을 빌드하고 로드해야 합니다. 어떤 데이터베이스 옵션을 선택하든 데모 애플리케이션은 로컬 포트 8000에서 실행됩니다.

## Redis 데이터베이스 선택하기

Redis Cloud 또는 로컬 인스턴스를 선택한 다음, 데모 애플리케이션을 실행할 터미널에서 `REDIS_URL`을 설정하세요. 두 예제 모두 이 연결 값을 사용합니다.

=== "Redis Cloud"

    1. Redis 8.6.2 이상을 실행하는 전용 Redis Cloud 데이터베이스를 사용합니다. [데이터베이스 만들기](https://redis.io/docs/latest/operate/rc/databases/create-database/)와 [지원되는 데이터베이스 버전](https://redis.io/docs/latest/operate/rc/databases/version-management/#supported-database-versions)을 참고하세요.
    1. [전송 계층 보안(TLS)을 활성화하고](https://redis.io/docs/latest/operate/rc/security/database-security/tls-ssl/#enable-tls) 서버 인증서 번들을 다운로드합니다. [연결 안내서](https://redis.io/docs/latest/operate/rc/databases/connect/)에서 데이터베이스 엔드포인트, 사용자 이름, 비밀번호를 확인합니다.
    1. 애플리케이션 터미널에서 연결 URL을 설정합니다.

        ```bash
        export REDIS_URL='rediss://<username>:<encoded-password>@<host>:<port>/0?ssl_ca_certs=<absolute-path-to-redis_ca.pem>'
        ```

    자리 표시자를 데이터베이스 값과 인증서 번들의 절대 경로로 바꾸세요. 사용자 이름, 비밀번호, 인증서 경로의 특수 문자는 퍼센트 인코딩합니다. [연결 URL](../../../clients/connection-urls.md)을 참고하세요. 이 URL을 소스 관리와 로그에 남기지 마세요.

    이는 Redis 데이터베이스 자격 증명입니다. 로컬 브라우저 데모에는 여전히 토큰이나 로그인이 필요 없습니다. Redis Cloud 배포와 장애에 대한 검증은 [베타에서 테스트된 범위](index.md#requirements-and-limits)와 별개입니다.

=== "Local Redis"

    로컬 `redis-server` 실행 파일, 다른 터미널, 비어 있는 포트 6389가 필요합니다.

    1. 그 다른 터미널에서 일회용 Redis를 시작합니다.

        ```bash
        redis-server --bind 127.0.0.1 --port 6389 --save '' --appendonly no
        ```

        실행 상태로 두세요. 포트가 사용 중이면 기존 데이터베이스를 재사용하지 말고 중단하세요. 이 로컬 예제에서는 영속성이 비활성화되어 있습니다.

    1. 애플리케이션 터미널에서 연결 URL을 설정합니다.

        ```bash
        export REDIS_URL='redis://127.0.0.1:6389/0'
        ```

데모가 환경에서 `REDIS_URL`을 읽을 수 있도록 애플리케이션 터미널에서 계속하세요. 다른 예제를 사용해 보려고 새 터미널을 열면 거기에서도 `REDIS_URL`을 설정하세요.

## A2A 작업 업데이트 재개하기

시뮬레이션된 에이전트가 번호가 매겨진 업데이트 20개를 1초에 하나씩 생성합니다. 에이전트가 계속하는 동안 브라우저의 구독을 끊은 다음, 다시 연결하여 놓친 업데이트를 받습니다.

### 설치

애플리케이션 터미널에서 A2A 예제를 위한 환경을 만듭니다.

```bash
mkdir agent-mesh-a2a
cd agent-mesh-a2a
python3 -m venv .venv
source .venv/bin/activate
python -m pip install 'redis-iris[a2a]' uvicorn
```

### 데모 시작하기

1. 두 예제 파일을 `agent-mesh-a2a` 디렉터리에 저장합니다.

    - [a2a-demo.py 다운로드](https://redis.io/docs/latest/code/agent-mesh/a2a-demo.py)
    - [a2a-demo.html 다운로드](https://redis.io/docs/latest/code/agent-mesh/a2a-demo.html)

1. 애플리케이션을 실행합니다.

    ```bash
    python a2a-demo.py
    ```

1. 브라우저에서 <http://127.0.0.1:8000>을 엽니다.

루프백 전용인 이 예제는 고정된 데모 소유자 하나를 사용하며 토큰이나 로그인이 필요 없습니다. 배포된 애플리케이션에서는 검증된 신원에서 소유권을 도출하고 각 작업 구독을 인가하세요.

### 연결을 끊고 따라잡기

1. **Start task**를 선택합니다. 번호가 매겨진 업데이트가 페이지에 나타납니다.
1. 업데이트가 몇 개 도착한 후 **Disconnect**를 선택합니다. 표시된 업데이트 수가 멈춥니다.
1. 몇 초 기다린 다음 **Reconnect**를 선택합니다. 놓친 업데이트가 도착하고, 에이전트가 계속하는 동안 새 업데이트가 이어집니다.
1. **Complete — all 20 updates received**가 나타날 때까지 기다립니다.

구독이 끊어진 동안에도 작업은 계속 실행됩니다. 페이지는 마지막으로 적용한 이벤트 커서를 기억하고 `?after=`로 다시 연결하여 그 커서 이후에 보존된 업데이트를 받습니다. 작업 ID와 저장된 커서를 보려면 **What is being resumed?**를 펼치세요.

페이지는 브라우저의 내장 `EventSource` 클라이언트를 사용합니다. 다시 연결할 때 작업을 다시 시작하지 않습니다. 재생에는 보존된 Redis 이력이 필요하며, 중단된 에이전트 실행을 다시 시작하지는 않습니다.

### A2A 핸들러를 Redis에 연결하기

다운로드한 애플리케이션은 `CountingAgent`, 스트리밍 에이전트 카드, Redis 클라이언트를 정의합니다. 통합 지점은 다음과 같습니다.

```python
from redis_iris.agent_mesh.a2a import RedisTaskStore
from redis_iris.agent_mesh.a2a.routes import create_resumable_rest_routes

store = RedisTaskStore(
    redis,
    namespace="quickstart:a2a-browser",
    owner_resolver=lambda context: "local-demo-user",  # Loopback demo only.
)
events = store.event_stream()
handler = store.request_handler(CountingAgent(), agent_card=card, event_stream=events)
routes = create_resumable_rest_routes(
    handler, agent_card=card, store=store, event_stream=events
)
```

`RedisTaskStore`는 작업과 업데이트를 함께 저장합니다. 짝을 이루는 이벤트 스트림은 Redis에서 그 업데이트를 읽습니다. `create_resumable_rest_routes()`는 이벤트 커서가 있는 구독을 노출합니다. 에이전트 카드는 스트리밍을 활성화하고 `resumable_streams_extension()`을 알립니다.

다시 연결할 때 브라우저는 같은 작업 ID와 마지막으로 적용한 커서를 사용합니다.

```javascript
new EventSource(`/tasks/${taskId}:subscribe?after=${encodeURIComponent(cursor)}`);
```

이 요청은 기존 작업의 이벤트 전달을 재개하며, 작업을 다시 제출하지 않습니다.

같은 포트에서 FastAPI 예제를 사용해 보기 전에 Control-C로 애플리케이션을 중지하세요.

## FastAPI 이벤트 재개하기

시뮬레이션된 여행 에이전트가 로마에서의 하루를 계획합니다. 진행 이벤트 20개를 1초에 하나씩 게시한 다음 샘플 일정을 반환합니다. 에이전트가 작업하는 동안 연결을 끊은 다음, 다시 연결하여 따라잡고 답변을 받습니다. 에이전트는 스크립트로 정해진 단계를 사용하므로 모델 계정이나 실제 여행 서비스가 필요 없습니다. 이 이벤트는 A2A 작업과 무관한 애플리케이션 정의 이벤트입니다.

### 설치

애플리케이션 터미널에서 FastAPI 예제를 위한 환경을 만듭니다.

```bash
mkdir agent-mesh-sse
cd agent-mesh-sse
python3 -m venv .venv
source .venv/bin/activate
python -m pip install 'redis-iris[fastapi-sse]' uvicorn
```

### 데모 시작하기

1. 두 예제 파일을 `agent-mesh-sse` 디렉터리에 저장합니다.

    - [fastapi-sse-demo.py 다운로드](https://redis.io/docs/latest/code/agent-mesh/fastapi-sse-demo.py)
    - [fastapi-sse-demo.html 다운로드](https://redis.io/docs/latest/code/agent-mesh/fastapi-sse-demo.html)

1. 애플리케이션을 실행합니다.

    ```bash
    python fastapi-sse-demo.py
    ```

1. 브라우저에서 <http://127.0.0.1:8000>을 엽니다.

루프백 전용인 이 예제는 고정된 데모 소유자 하나를 사용하며 토큰이나 로그인이 필요 없습니다. 배포된 애플리케이션에서는 호출자를 인증하고 각 작업의 이벤트에 대한 접근을 인가하세요.

### 연결을 끊고 따라잡기

1. **Start agent**를 선택합니다. 에이전트가 일정을 준비하는 과정이 진행 메시지로 표시됩니다.
1. 이벤트가 몇 개 도착한 후 **Disconnect**를 선택합니다. 표시된 이벤트 수가 멈춥니다.
1. 몇 초 기다린 다음 **Reconnect**를 선택합니다. 놓친 이벤트가 도착하고, 에이전트가 계속하는 동안 새 이벤트가 이어집니다.
1. **Complete — all 20 events received**와 에이전트의 샘플 일정이 나타날 때까지 기다립니다.

페이지는 이벤트 커서를 저장하고 같은 에이전트 실행의 이벤트 스트림에 다시 연결합니다. 실행의 작업 ID와 저장된 커서를 보려면 **What is being resumed?**를 펼치세요. 애플리케이션은 구독과 독립적으로 에이전트를 실행하므로, 다시 연결해도 에이전트가 다시 시작되지 않습니다.

### 재개 가능한 이벤트 게시하고 제공하기

다운로드한 애플리케이션은 FastAPI SDK의 표준 설정을 사용합니다. `REDIS_URL`에서 Redis 풀을 만들고 프로세스 내 생산자 작업을 관리합니다.

```python
from redis_iris.agent_mesh.fastapi_sse import FastAPIRedis

FastAPIRedis(app).lifespan().streams()
```

각 데모 작업에 자체 스코프와 실행 ID를 부여합니다. 생산자를 한 번 시작한 다음, 생산자가 받는 라이터를 통해 게시합니다.

```python
async def produce(writer):
    await writer.append("progress", {"number": number, "message": message})
    await writer.finish("completed", {"count": 20, "answer": AGENT_ANSWER})

await streams.start(produce, scope=f"job:{job_id}", stream_id=job_id)
```

이 발췌는 API의 형태를 보여 줍니다. 다운로드할 수 있는 생산자는 스크립트로 정해진 20단계를 모두 반복합니다. 다시 연결해도 `start()`가 다시 호출되지 않습니다.

이벤트 엔드포인트는 인가된 작업의 스코프와 실행을 제공합니다.

```python
from redis_iris.agent_mesh.fastapi_sse import StreamBackendDep

@app.get("/jobs/{job_id}/events", response_class=StreamingResponse)
async def events(job_id: UUID, request: Request, streams: StreamBackendDep):
    job = get_job(job_id)
    return await streams.sse(str(job_id), request=request, scope=job["scope"])
```

브라우저는 마지막으로 적용한 커서로 다시 연결합니다. 데모는 재정의하지 않는 한 `REDIS_STREAM_DONE_TTL=3600`을 설정하여, 완료된 실행을 최대 1시간 동안 보존하되 실행의 원래 수명(기본 1시간)으로 제한합니다. 완료된다고 해서 그 수명이 연장되지는 않습니다. 재생에는 보존된 이력이 필요하며, 중단된 실행을 다시 시작하지는 않습니다.

## 완료한 후

Control-C로 데모 애플리케이션을 중지하세요. 이 예제를 위해 로컬 Redis를 시작했다면 그것도 Control-C로 중지하세요.

앱을 중지해도 Redis Cloud 데이터베이스는 계속 실행됩니다. 일회용 데이터베이스를 만들었고 더 이상 필요하지 않으면 [데이터베이스 삭제하기](https://redis.io/docs/latest/operate/rc/databases/delete-database/)를 참고하세요.

## 더 읽을거리

이 통합을 애플리케이션에 추가하려면 [A2A SDK 안내서](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/a2a-sdk/) 또는 [FastAPI SSE SDK 안내서](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/fastapi-sse-sdk/)를 따르세요. 베타 검증 범위는 [Agent Mesh 제한 사항](index.md#requirements-and-limits)을 참고하세요.
