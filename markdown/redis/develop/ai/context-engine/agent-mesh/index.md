<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Agent Mesh

A2A 또는 FastAPI를 통해 Agent Mesh로 재개 가능한 이벤트 스트림을 만듭니다.

!!! note "참고"

    Redis Agent Mesh는 현재 베타 상태입니다. 기능과 동작은 변경될 수 있습니다.

## Redis Agent Mesh란 무엇인가요?

Redis Agent Mesh는 Redis 위에서 재개 가능한 이벤트 스트림을 제공합니다. 클라이언트의 연결이 끊어져도 애플리케이션은 계속 이벤트를 생성합니다. 클라이언트가 다시 연결되면 마지막 이벤트 커서 이후에 보존된 업데이트를 받을 수 있습니다.

Agent Mesh 소프트웨어 개발 키트(SDK)는 두 가지 Python 통합 경로를 제공합니다. 공식 A2A Python SDK를 통한 Agent2Agent(A2A) 작업 업데이트와, FastAPI를 통한 서버 전송 이벤트(SSE)입니다. 둘 다 `redis-iris` Python 배포판에서 사용할 수 있습니다. 에이전트 실행과 인증은 애플리케이션이 제공합니다. A2A는 애플리케이션이 소유한 Redis 클라이언트를 받아들이고, FastAPI 통합은 SDK가 관리하는 풀과 생산자 수명 주기를 사용합니다.

- **[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/quickstart/)**: A2A 또는 FastAPI로 첫 재개 가능한 이벤트 스트림 만들기

## 재개 가능한 이벤트 스트림을 사용하는 이유

에이전트 응답은 도구를 호출하고, 결과를 기다리고, 답변을 준비하느라 몇 초에서 몇 분까지 걸릴 수 있습니다. 도중에 사용자의 연결이 끊어지면, 요청을 다시 제출하지 않고도 따라잡아 결과를 받을 방법이 필요합니다.

재개 가능한 스트림을 사용하면 다음을 할 수 있습니다.

- **작업 전반에 걸쳐 진행 상황을 표시합니다.** 애플리케이션이 생성하는 대로 진행 상황 업데이트, 도구 결과, 완료된 출력을 전달합니다.
- **같은 작업에 다시 연결합니다.** 클라이언트의 연결이 끊어진 동안에도 애플리케이션은 계속 게시할 수 있습니다. 클라이언트는 저장된 커서로 돌아와 놓친 업데이트 중 보존된 것을 받고 새 업데이트를 따라갑니다.
- **다른 제공 복제본을 통해 재개합니다.** Redis는 복제본에 공유 이벤트 로그를 제공합니다. 같은 Redis 구성과 접근 정책을 가진 복제본은 어떤 프로세스가 이벤트를 생성했는지와 관계없이 다시 연결하는 클라이언트에 서비스를 제공할 수 있습니다.

재개는 이벤트 전달을 복구합니다. 작업을 실행하는 프로세스가 중지된 경우 작업을 다시 시작하는 책임은 여전히 애플리케이션에 있습니다. A2A를 사용하면 다른 프로세스가 [Task를 넘겨받아](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/a2a-sdk/#hand-off-a-task-to-another-process) 같은 이벤트 로그에서 완료할 수 있습니다.

## 통합 선택하기

| 통합 | 용도 | Python 모듈 | 설치 명령 |
| --- | --- | --- | --- |
| A2A 서버 | 다른 서버 복제본을 통하는 경우를 포함하여, 다시 연결한 후 보존된 작업 업데이트 재개하기 | `redis_iris.agent_mesh.a2a` | `pip install 'redis-iris[a2a]'` |
| FastAPI 이벤트 스트리밍 | 이벤트 로그를 게시하고, 다시 연결한 후 보존된 서버 전송 이벤트(SSE) 재생하기 | `redis_iris.agent_mesh.fastapi_sse` | `pip install 'redis-iris[fastapi-sse]'` |

이 통합들은 서로 독립적입니다. 사용하는 통합만 설치하거나, `pip install 'redis-iris[a2a,fastapi-sse]'`로 하나의 Python 환경에 둘 다 설치하세요. 둘 다 사용하면 redis-py `>=8.0.1,<9`가 선택됩니다. 이는 Python 클라이언트 버전입니다. 둘 다 Redis 서버 8.6.2 이상이 필요하며, A2A에는 JSON(JavaScript Object Notation) 지원도 필요합니다.

## 동작 방식

두 통합 모두 Redis에 이벤트를 보존하고 클라이언트에 전달을 재개하기 위한 커서를 제공합니다. 클라이언트는 마지막 이벤트 커서로 다시 연결하여 보존된 업데이트를 받습니다.

A2A의 경우 `RedisTaskStore`와 이에 짝지어진 이벤트 스트림을 공식 SDK의 요청 핸들러에 연결하고 재개 가능한 라우트를 노출하세요. 이 통합은 업데이트와 함께 Task 스냅샷도 저장합니다. 같은 데이터베이스, 네임스페이스, 소유권 정책을 사용하는 복제본은 구독에 서비스를 제공할 수 있습니다.

FastAPI의 경우 `FastAPIRedis(app).lifespan().streams()`를 구성하고, `StreamWriter`를 통해 범위가 지정된 실행 이벤트를 게시하고, `backend.sse()`로 제공하세요. 이벤트 생성은 클라이언트 연결과 독립적입니다.

## 요구 사항과 제한

- 두 통합 모두 Python 3.11 이상과 네이티브 생산자 멱등성(`XADD IDMP`)이 필요합니다. 둘 다 Redis 8.6.2 이상이 필요하며, A2A에는 JSON 지원도 필요합니다. A2A 통합은 공식 A2A Python SDK 1.2.x를 대상으로 합니다.
- 검증된 ID에서 소유권을 도출하세요. 작업 ID와 커서는 접근 권한을 부여하지 않습니다. 애플리케이션에서 요청과 재연결을 인가하세요.
- 보존 기간이 재생 범위를 제한합니다. A2A는 이벤트 기록을 사용할 수 없을 때 현재 스냅샷으로 대체할 수 있습니다. 이벤트가 더 이상 보존되지 않는 경우, FastAPI 애플리케이션은 클라이언트가 현재 상태를 가져올 다른 방법을 제공해야 합니다.
- 실행과 Redis 내구성은 애플리케이션의 책임입니다. 저장된 작업은 중단된 계산을 다시 시작하지 않으며 정확히 한 번의 외부 효과를 보장하지 않습니다.
- 독립 실행형 Redis와 프라이머리 세 개로 구성된 Redis Open Source Cluster에서의 일반적인 A2A 동작에는 로컬 검증 근거가 있습니다. Cloud, Enterprise, 장애 조치 복구, 지속적인 용량은 이 베타에서 아직 검증되지 않았습니다.

## 시작하기

[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/quickstart/)을 따라 [A2A 작업 업데이트를 재개](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/quickstart/#resume-a2a-task-updates)하거나 [FastAPI 이벤트를 재개](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/quickstart/#resume-fastapi-events)하세요.

애플리케이션과 통합하려면 [A2A SDK 안내서](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/a2a-sdk/) 또는 [FastAPI SSE SDK 안내서](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/fastapi-sse-sdk/)를 따르세요. 이 안내서들은 구성, 인가, 재생, 복구를 다룹니다.

[에이전트 SDK 레시피](https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/fastapi-sse-sdk/#agent-sdk-recipes)를 사용하여 기존 OpenAI Agents SDK, PydanticAI, Google ADK 또는 LangGraph 에이전트를 FastAPI를 통해 스트리밍하세요.
