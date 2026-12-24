<!-- 원문: https://docs.docker.com/ai/docker-agent/features/api-server/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API 서버

_프로그래밍 방식의 접근, 웹 프런트엔드, 통합을 위해 HTTP API로 에이전트를 노출합니다._

## 개요

`docker agent serve api` 명령은 Server-Sent Events(SSE) 스트리밍을 지원하는 REST 방식 API로 에이전트를 노출하는 HTTP 서버를 시작합니다. 웹 UI를 만들거나, CI/CD 파이프라인과 통합하거나, 에이전트를 다른 서비스에 연결할 때 사용하세요.

```bash
# Start the API server
$ docker agent serve api agent.yaml

# Custom listen address
$ docker agent serve api agent.yaml --listen 0.0.0.0:8080 --auth-token "$AGENT_TOKEN"

# With session persistence
$ docker agent serve api agent.yaml --session-db ./sessions.db

# Auto-refresh from OCI registry every 10 minutes
$ docker agent serve api myorg/coder --pull-interval 10
```

!!! tip "Tip"

    **API 서버와 채팅 서버 중 선택하기**

    세션, 에이전트 실행, 도구 호출 확인, 스트리밍되는 런타임 이벤트를 완전히 제어하려면 **API 서버**를 사용하세요. 이것이 Docker Agent의 네이티브 프로토콜입니다. 대신 기존 OpenAI 호환 도구(채팅 UI, IDE 통합, OpenAI SDK 클라이언트)에 Docker Agent를 연결하려면 [채팅 서버](../chat-server/index.md)를 사용하세요.

## 엔드포인트

모든 엔드포인트는 `/api` 접두사 아래에 있습니다.

### 에이전트

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `GET` | `/api/agents` | 사용 가능한 모든 에이전트 나열 |
| `GET` | `/api/agents/:id` | 에이전트의 전체 구성 가져오기 |

`GET /api/agents` 응답의 각 에이전트 항목에는 다음이 포함됩니다.

| 필드 | 유형 | 설명 |
| --- | --- | --- |
| `name` | string | 에이전트 식별자(`.yaml`을 뺀 구성 파일 이름)입니다. |
| `description` | string | 루트 에이전트의 `description` 필드입니다. |
| `multi` | boolean | 구성이 둘 이상의 에이전트를 정의하면 `true`입니다. |
| `commands` | array of string | 루트 에이전트에 정의된 이름 있는 명령 키의 정렬된 목록입니다. 명령이 없으면 생략됩니다. |

### 원격 에이전트 소스

원격 HTTP(S) 구성 소스에서 불러온 에이전트의 경우, 해당 소스를 불러와야 하는 엔드포인트는 가져오기에 실패하면 `502 Bad Gateway`를 반환합니다. 구성된 에이전트가 없으면 `404 Not Found`를, 소스 URL이나 구성이 잘못되면 `500 Internal Server Error`를 반환합니다.

### 세션

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `GET` | `/api/sessions` | 모든 세션을 나열합니다. `?active=true`를 전달하면 이 서버에 연결된 런타임만 가벼운 `working_dir` 및 `streaming` 상태와 함께 반환하며, 세션 기록은 읽지 않습니다. |
| `POST` | `/api/sessions` | 새 세션을 만듭니다. 선택적 `title` 필드를 받으며, 설정하면 이를 저장하고 LLM 제목 생성을 건너뜁니다. |
| `GET` | `/api/sessions/:id` | ID로 세션을 가져옵니다(메시지, 토큰, 권한) |
| `GET` | `/api/sessions/:id/status` | 가벼운 런타임 상태(스트리밍, 제목, 에이전트, 토큰)입니다. 연결된 런타임이 필요합니다. |
| `GET` | `/api/sessions/:id/snapshot` | 공백 없는 재동기화를 위해 전체 상태(저장된 필드 + 런타임 상태 + `last_event_seq`)를 한 번의 호출로 가져옵니다. [공백 없이 다시 연결하기](#reconnecting-without-gaps)를 참고하세요. |
| `GET` | `/api/sessions/:id/events` | 시퀀스 번호와 재생을 지원하는 라이브 세션 이벤트 스트림(SSE)입니다. [`--listen`](#listen)으로 연결된 실행에서 사용할 수 있고, 또는 세션이 대역 외 이벤트(예: 백그라운드 작업의 정보 요청이나 유휴 세션 재호출)를 하나 이상 발생시킨 뒤에 사용할 수 있습니다. 후자의 경우 이러한 대역 외 이벤트를 담는 세션 범위 이벤트 로그가 필요할 때 생성됩니다. 각 로그에 담기는 내용은 [세션 이벤트 스트림](#session-event-stream-and-reconnection)을 참고하세요. |
| `DELETE` | `/api/sessions/:id` | 세션을 삭제합니다 |
| `PATCH` | `/api/sessions/:id/title` | 세션 제목을 업데이트합니다 |
| `PATCH` | `/api/sessions/:id/permissions` | 세션 권한을 업데이트합니다 |
| `POST` | `/api/sessions/:id/fork` | 사용자 메시지에서 세션을 포크합니다. 부모의 메시지 `[0, message_index)`로 새 세션을 만듭니다([세션 포크](#session-forking) 참고) |
| `POST` | `/api/sessions/:id/messages` | 세션 기록에 메시지를 직접 추가합니다(모델을 우회). 세션에 활성 실행이 있는 동안에는 `409 Conflict`를 반환합니다([에이전트 실행](#agent-execution) 참고). |
| `PATCH` | `/api/sessions/:id/messages/:msg_id` | ID로 기존 메시지를 업데이트합니다. 세션에 활성 실행이 있는 동안에는 `409 Conflict`를 반환합니다. |
| `POST` | `/api/sessions/:id/resume` | 일시 중지된 세션을 재개합니다(도구 확인 후) |
| `POST` | `/api/sessions/:id/tools/toggle` | 자동 승인(YOLO) 모드를 전환합니다 |
| `POST` | `/api/sessions/:id/elicitation` | MCP 도구의 정보 요청(elicitation)에 응답합니다. 특정 동시 요청을 대상으로 하려면 `elicitation_request` 이벤트의 `elicitation_id`를 전달하세요. 생략하면 대기 중인 유일한 요청에 응답합니다. |
| `POST` | `/api/sessions/:id/steer` | 실행 중인 턴에 메시지를 주입합니다(현재 턴을 선점) |
| `POST` | `/api/sessions/:id/followup` | 현재 턴이 끝난 후 실행할 메시지를 대기열에 넣습니다(`Idempotency-Key` 지원. [멱등 후속 메시지](#idempotent-follow-ups) 참고). |
| `GET` | `/api/sessions/:id/models` | 세션의 현재 에이전트에서 사용할 수 있는 모델을 나열합니다 |

### 에이전트 실행

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `POST` | `/api/sessions/:id/agent/:agent` | 세션의 루트 에이전트를 실행합니다(SSE 스트림) |
| `POST` | `/api/sessions/:id/agent/:agent/:name` | 이름을 지정한 특정 에이전트를 실행합니다(SSE 스트림) |
| `GET` | `/api/agents/:id/:agent_name/tools/count` | `:agent_name`에서 현재 사용할 수 있는 도구 수를 셉니다(지연된 도구 세트 반영). |

**경로 매개변수:**

- **`:agent`**: 에이전트 식별자로, **`.yaml` 확장자를 뺀 구성 파일 이름**입니다. `docker agent serve api`에 전달한 파일 이름과 일치해야 합니다. 예를 들어 `docker agent serve api my-assistant.yaml`로 서버를 시작하면 에이전트 식별자는 `my-assistant`입니다. YAML 파일이 있는 디렉터리를 제공하면 각 파일이 확장자를 뺀 파일 이름으로 식별되는 별도의 에이전트가 됩니다.
- **`:name`** _(선택 사항)_: 멀티 에이전트 구성에 정의된 특정 하위 에이전트의 이름입니다. 생략하면 요청은 `root` 에이전트를 대상으로 합니다. 예를 들어 `root`, `coder`, `reviewer`라는 에이전트를 정의한 구성에서 `coder` 하위 에이전트를 직접 실행하려면 `/api/sessions/:id/agent/my-config/coder`를 사용합니다.

**예:**

```bash
# Single-agent config: my-assistant.yaml
# Start: docker agent serve api my-assistant.yaml
# Run the root agent:
curl -N -X POST http://localhost:8080/api/sessions/$SID/agent/my-assistant \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role": "user", "content": "Hello!"}]}'

# Multi-agent config: team.yaml (defines agents: root, coder, reviewer)
# Start: docker agent serve api team.yaml
# Run the root agent:
curl -N -X POST http://localhost:8080/api/sessions/$SID/agent/team \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role": "user", "content": "Review this PR"}]}'

# Run a specific sub-agent (reviewer):
curl -N -X POST http://localhost:8080/api/sessions/$SID/agent/team/reviewer \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role": "user", "content": "Review this PR"}]}'
```

### 실행 예산

API로 생성한 네이티브 런타임은 매니페스트의 `budget`과 에이전트가 선택한 `budgets`를 따릅니다. 소비량은 같은 라이브 런타임의 요청과 위임된 작업 전체에 걸쳐 누적됩니다. 스트림은 `budget_usage`와 `budget_exceeded`를 보고합니다. 지갑이 소진되면 그 지갑에 청구되는 이후의 모델 호출은 계속할지 묻지 않고 중지됩니다. 예산이 없는 구성은 계속 무제한입니다.

카운터는 서버 재시작 후를 포함해 런타임이 재구성될 때 초기화됩니다. 저장된 대화 기록의 사용량과 비용 합계는 유지되지만 새 지갑의 초깃값으로 쓰이지 않습니다. 이는 실행 제한이며 영구적인 할당량이 아니고, 외부 `harness:` 실행에는 적용되지 않습니다. [예산](../../configuration/budget/index.md)을 참고하세요.

### 실행 기능

`team_info.available_agents` 항목에는 선택적 `execution_capabilities`가 있습니다. 로컬 시작/새로 고침의 `agent_info` 이벤트에도 같은 프로필이 포함됩니다. Agent Inspector는 도구나 하네스 드라이버를 시작하지 않고 이를 표시합니다.

```json
{
  "mode": "native",
  "tool_execution": "docker-agent",
  "tool_approval": "docker-agent-policy",
  "budget_supported": true,
  "compaction_supported": true,
  "mid_turn_steering_supported": true,
  "prompt_hook_context_supported": true
}
```

이것은 통합 기능이며 **활성화된 설정이나 보안 증명이 아닙니다**. 네이티브 승인은 묻지 않고 호출을 허용할 수 있습니다. 예산 지원에는 호출자가 예산 구성을 설치해야 합니다. 현재 CLI와 HTTP API는 이를 수행하지만, ACP, MCP, A2A는 매니페스트 지갑을 전달하지 않습니다. 압축(compaction) 지원이 자동 압축이 활성화되어 있다는 뜻은 아닙니다. 프로필은 각 에이전트 자체의 실행을 가리킵니다. 네이티브 오케스트레이터의 제어는 위임된 외부 하네스의 작업에는 적용되지 않습니다.

하네스 프로필은 `mode: harness`, `tool_execution: harness-reported`, `tool_approval: external`을 사용하며, 네 가지 지원 플래그는 false입니다. 보고된 하네스 도구는 이미 docker-agent의 승인 파이프라인 밖에서 실행된 것입니다. `external`은 하네스가 승인을 묻거나 적용한다고 보장하지 않습니다. 하네스 수명 주기 훅과 LLM 호출 전 훅은 여전히 실행되지만, 네이티브의 일시적인 프롬프트 훅 컨텍스트는 하네스의 대화로 전달되지 않습니다.

이전 버전의 서버나 매니페스트만 사용하는 원격 검사를 포함해, 프로필이 없으면 **알 수 없음**을 뜻합니다. 명단의 기준으로는 `team_info`를 사용하세요. 모델만 담은 `agent_info` 업데이트는 프로필을 생략할 수 있으며, 이전에 받은 프로필을 지워서는 안 됩니다. 원격 클라이언트는 모델 이름이나 매니페스트에서 기능을 추론하지 않고 서버 메타데이터를 전달합니다.

### 상태 확인

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `GET` | `/api/ping` | 상태 확인. `{"status": "ok"}`를 반환 |

### OAuth

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `POST` | `/api/mcp-oauth/callback` | 대기 중인 비관리형 OAuth 흐름에 OAuth 딥링크 콜백을 전달합니다. 성공 경로: `?state=<state>&code=<code>`, 인가 서버 오류 경로: `?state=<state>&error=<error>&error_description=<desc>`. `state`가 없거나 `code`와 `error`가 모두 제공되지 않으면 400을, 해당 `state`를 기다리는 흐름이 없으면 404를 반환합니다. 자세한 내용은 [원격 MCP OAuth](../remote-mcp/index.md)를 참고하세요. |

## 스트리밍 응답

에이전트 실행 엔드포인트(`POST /api/sessions/:id/agent/:agent`)는 **Server-Sent Events**(SSE)를 반환합니다. 요청 본문은 `messages` 배열과 선택적 `model` 필드가 있는 JSON 객체입니다. `model`을 설정하면 턴이 시작되기 전에 세션에 에이전트별 재정의가 지속적으로 적용됩니다(이후 턴에서도 재사용). `model`이 비어 있거나 생략되면 기존 재정의를 그대로 둡니다. (각 이벤트는 런타임 이벤트를 나타내는 JSON 객체입니다. `:agent`는 `.yaml` 확장자를 뺀 구성 파일 이름임을 기억하세요.)

```bash
# Send a message and stream the response
# (assuming the server was started with: docker agent serve api my-agent.yaml)
$ curl -N -X POST http://localhost:8080/api/sessions/$SID/agent/my-agent \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role": "user", "content": "Hello!"}]}'

# Same call, but switch the agent's model for this turn (and persist it):
$ curl -N -X POST http://localhost:8080/api/sessions/$SID/agent/my-agent \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello!"}],"model":"openai/gpt-4o"}'

# Response (SSE stream):
data: {"type":"stream_started","session_id":"...","agent_name":"root"}
data: {"type":"agent_choice","content":"Hello! How","agent_name":"root"}
data: {"type":"agent_choice","content":" can I help","agent_name":"root"}
data: {"type":"agent_choice","content":" you today?","agent_name":"root"}
data: {"type":"stream_stopped","session_id":"...","agent_name":"root"}
```

스트리밍 델타(`agent_choice`, `agent_choice_reasoning`, `partial_tool_call`, `tool_call_output`)는 새 바이트만 담으므로 클라이언트가 이어 붙여야 합니다. 서버는 `--stream-coalesce-window`(기본값 50ms) 안에 도착한 같은 메시지나 도구 호출의 연속된 델타를 하나의 이벤트로 병합합니다. 이는 이 엔드포인트와 `GET /api/sessions/:id/events`에 적용됩니다. 병합된 이벤트는 같은 내용을 같은 순서로 담습니다. 청크 경계만 바뀌므로 모델 토큰당 이벤트가 하나라고 가정하지 마세요. 조용한 구간 뒤의 첫 델타는 즉시 전송되며, 다른 이벤트는 앞선 델타가 모두 전송된 후에만 전송됩니다.

`stream_stopped` 이벤트에는 해당 응답에 콘텐츠나 사용량이 없더라도 최종 모델 결과(`stop`, `length`, `refusal` 등)를 담은 `finish_reason`이 포함될 수 있습니다. 실행이 반복 한도에서 중지되면 스트림 수준의 `reason`은 `max_iterations`입니다. 이 값들은 `session_id`로 식별되는 루트 세션이나 하위 세션을 설명하며, 소비자는 하위 결과를 루트 결과와 합쳐서는 안 됩니다. 스트림 중지는 세션 종료 훅보다 먼저 전달되므로, 스트림이 닫힐 때까지 드레인하는 것이 여전히 완료를 판단하는 기준입니다.

이벤트 유형은 다음과 같습니다.

- `stream_started` / `stream_stopped`: 에이전트 실행 수명 주기
- `agent_choice`: 스트리밍된 텍스트 콘텐츠(부분 응답)
- `agent_choice_reasoning`: 스트리밍된 추론 콘텐츠
- `partial_tool_call`: `tool_call.id`를 키로 하는 스트리밍된 도구 호출 인수. 첫 번째 이벤트에는 `tool_definition`도 포함됨
- `tool_call`: 에이전트가 도구 실행을 요청함
- `tool_call_output`: `tool_call_id`를 키로 하는 실행 중인 도구의 스트리밍된 출력
- `tool_call_confirmation`: 사용자 승인을 기다리는 도구 호출
- `tool_call_response`: 도구 실행 결과
- `plan_changed`: plan 도구 세트를 통해 공유 계획이 생성, 업데이트 또는 삭제됨. 페이로드에는 계획의 `scope`, `name`, `action`, `version`이 담기며 내용은 절대 담기지 않습니다. 공유 계획은 의도적으로 프로세스 전역입니다. 같은 프로세스가 제공하는 모든 활성 스트림은 같은 공유 계획 알림기를 구독하므로 어떤 세션이 변경했는지와 관계없이 이벤트를 받으며, 페이로드는 변경한 세션을 식별하지 않습니다(협업 시 누가 변경했는지는 계획의 `author` 메타데이터를 읽으세요).
- `error`: 실행 중 오류

## 일반적인 워크플로

1. **에이전트 나열**: `GET /api/agents`로 사용 가능한 에이전트를 찾습니다
2. **세션 생성**: `POST /api/sessions`로 대화를 시작합니다
3. **메시지 전송**: 사용자 메시지와 함께 `POST /api/sessions/:id/agent/:agent`를 호출합니다
4. **응답 스트리밍**: 에이전트가 처리하는 동안 SSE 이벤트를 읽습니다
5. **확인 처리**: 도구 호출에 승인이 필요하면 `POST /api/sessions/:id/resume`을 호출합니다
6. **계속하기**: 같은 세션에 후속 메시지를 보냅니다

```bash
# 1. List available agents
$ curl http://localhost:8080/api/agents
[{"name":"my-agent","multi":false,"description":"A helpful assistant","commands":["deploy","review"]}]

# 2. Create a session
$ curl -X POST http://localhost:8080/api/sessions \
  -H "Content-Type: application/json" -d '{}'
{"id":"abc-123","title":"","created_at":"..."}

# Create a session with a pre-supplied title (skips LLM title generation)
$ curl -X POST http://localhost:8080/api/sessions \
  -H "Content-Type: application/json" -d '{"title":"deploy check"}'
{"id":"def-456","title":"deploy check","created_at":"..."}
# title preserved; LLM title generation skipped

# 3. Run the agent with a message
$ curl -N -X POST http://localhost:8080/api/sessions/abc-123/agent/my-agent \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"What files are in the current directory?"}]}'
```

## HTTP 보안

REST API는 Fetch Metadata와 Origin 확인을 사용해 교차 출처 브라우저 요청을 거부합니다. 본문 없는 승인 전환과 OAuth 콜백 POST도 포함됩니다. 읽기도 보호됩니다. 에이전트의 도구 수를 가져오는 것만으로도 도구 프로세스가 시작될 수 있기 때문입니다. JSON 엔드포인트에는 `Content-Type: application/json`이 필요합니다(선택적 미디어 유형 매개변수 허용). 양식과 `text/plain` 본문은 HTTP 415로 거부됩니다. 브라우저 헤더가 없는 네이티브 클라이언트는 계속 지원됩니다.

인증 없는 TCP 리스너는 DNS 리바인딩을 방지하기 위해 Host 헤더에 루프백 IP 주소와 `localhost`만 허용합니다. Unix 소켓과 명명된 파이프는 합성 호스트 이름을 계속 지원하며 로컬 접근 권한에 의존합니다. 모든 비루프백 TCP 리스너에는 `--auth-token`이 필요하며, 클라이언트는 이를 `Authorization: Bearer <token>`으로 보내야 합니다. `/health`와 `/ready` 프로브는 계속 Bearer 인증에서 제외됩니다. 리버스 프록시는 이러한 보호를 유지해야 하며, 전달된 헤더는 브라우저 요청을 인가하지 않습니다. 네트워크 배포에서는 TLS나 신뢰할 수 있는 TLS 종료 프록시를 사용해 전송 중인 Bearer 토큰을 보호하세요.

### CLI로 연결하기

`run --remote`와 함께 `--remote-auth-token`을 사용하거나, 토큰을 명령줄 인수에 넣지 않으려면 `DOCKER_AGENT_REMOTE_AUTH_TOKEN`을 설정하세요. 플래그가 환경 변수보다 우선합니다.

```bash
$ export DOCKER_AGENT_REMOTE_AUTH_TOKEN='<server-token>'
$ docker agent run --remote https://agent.example.com agent.yaml
```

## CLI 플래그

```bash
docker agent serve api <agent-file>|<agents-dir> [flags]
```

모든 플래그, 기본값, 공통 런타임 옵션은 [CLI 레퍼런스](../cli/index.md#docker-agent-serve-api)를 참고하세요.

!!! warning "Warning"

    상속된 TCP 리스너를 포함해 비루프백 TCP 리스너에는 `--auth-token`이 필요합니다. 다중 사용자 배포나 네트워크에 노출된 배포에서는 호출자가 세션에 사용할 수 있는 호스트 디렉터리를 제한하도록 `--session-workingdir-root`도 설정하세요.

!!! note "Note"

    **`--max-request-size`가 적용되는 범위와 적용되지 않는 범위**

    이는 직렬화된 인바운드 HTTP 요청 본문 하나에 대한 유한한 프로세스 전체 상한입니다. 모델의 컨텍스트 창 한도가 아니며, 값을 높여도 공급자/모델이 허용하는 양이나 로컬 첨부 파일/프롬프트 파일의 최대 크기가 늘어나지 않습니다. 상한이 크면 인증되지 않았거나 악의적인 클라이언트의 요청마다 서버가 더 많은 메모리를 버퍼에 쓰게 되므로, 배포의 노출 정도를 함께 고려하세요. 이 서버 앞에 리버스 프록시나 게이트웨이가 있으면 이 플래그와 관계없이 자체적으로 더 낮은 상한을 적용할 수 있습니다. 전체 진단 방법은 [문제 해결: HTTP 413](../../guides/troubleshooting/index.md#http-413-request-body-too-large)을 참고하세요.

!!! tip "Tip"

    **라이브 프로파일링(고급)**

    프로덕션 진단을 위해 `DOCKER_AGENT_PPROF_ADDR` 환경 변수(이전 이름 `CAGENT_PPROF_ADDR`도 지원)를 설정하거나 숨겨진 `--pprof-addr` 플래그를 사용하고, `127.0.0.1:6060` 같은 TCP 주소를 지정하세요. Docker Agent가 `/debug/pprof/`에서 Go pprof HTTP 서버를 시작하며, `go tool pprof`로 조회할 수 있습니다. 루프백 주소를 사용하세요. 루프백이 아닌 주소에 바인딩하면 보안 경고가 로그에 남습니다. 이 플래그는 의도적으로 `--help`에 표시하지 않습니다.

!!! tip "Tip"

    **멀티 에이전트 구성**

    여러 에이전트 YAML 파일이 있는 디렉터리를 `docker agent serve api`에 지정할 수 있습니다. 각 파일은 `/api/agents`로 접근할 수 있는 별도의 에이전트가 됩니다. `--pull-interval`과 함께 사용하면 OCI 레지스트리에서 에이전트를 자동으로 새로 고칩니다.

## 세션 지속성

세션은 SQLite 데이터베이스(기본값: 현재 디렉터리의 `session.db`)에 저장됩니다. 이는 다음을 뜻합니다.

- 서버를 다시 시작해도 세션이 유지됩니다
- 여러 서버 인스턴스가 데이터베이스를 공유할 수 있습니다
- `--session-db`로 사용자 지정 경로를 지정할 수 있습니다

## 도구 호출 승인

기본적으로 도구 호출에는 승인이 필요합니다. API 워크플로에서는 다음과 같습니다.

1. 에이전트가 도구를 호출하면 → 서버가 `tool_call_confirmation` 이벤트를 내보냅니다
2. 클라이언트가 검토하고 결정을 담아 `POST /api/sessions/:id/resume`을 보냅니다
3. 승인/거부에 따라 실행이 계속됩니다

자동화된 워크플로에서는 `POST /api/sessions/:id/tools/toggle`로 자동 승인을 전환하세요.

## `--listen`으로 실행 중인 TUI 조종하기 {#listen}

같은 세션 API를 **대화형 실행**에서도 노출할 수 있으므로, 외부 프로세스가 터미널을 스크레이핑하지 않고도 후속 프롬프트를 보내고, 진행 상황을 관찰하고, 제목을 읽는 등 실행을 조종할 수 있습니다. 일반 실행을 시작하면서 `--listen`을 추가하세요.

```bash
# Expose this run's control plane on a TCP port...
$ docker agent run agent.yaml --listen 127.0.0.1:8080

# ...or on a unix socket (no port to allocate; access is gated by file
# permissions). npipe:// (Windows) and fd:// are also accepted.
$ docker agent run agent.yaml --listen unix:///tmp/my-run.sock
```

실행은 대화형 TUI를 유지하고, 제어 영역은 그와 나란히 실행됩니다. HTTP로 전달된 후속 메시지는 TUI에 직접 입력한 것과 똑같이 처리됩니다. 에이전트가 유휴 상태여도 턴을 시작하고, 첫 번째 턴에서 세션 제목을 생성하며, 결과 이벤트를 터미널과 연결된 모든 API 클라이언트로 스트리밍합니다.

```bash
# Send a follow-up to the attached run (SID is the --session id):
$ curl -X POST http://127.0.0.1:8080/api/sessions/$SID/followup \
    -H 'Content-Type: application/json' \
    -d '{"messages":[{"content":"Now add tests"}]}'
```

!!! note "Note"

    **실행 찾기**

    `--listen`으로 시작한 각 실행은 주소와 초기 세션 ID가 담긴 검색 레코드를 `<data-dir>/runs/<pid>.json`에 기록하므로, 감독 프로세스가 세션 ID, pid, 주소로 라이브 실행을 찾을 수 있습니다. 나중에 연 TUI 탭은 같은 제어 영역에 연결된 별도의 세션입니다. 세션 기록을 불러오지 않고 이를 열거하고 `streaming` 상태를 읽으려면 해당 주소에서 `GET /api/sessions?active=true`를 사용하세요.

!!! warning "Warning"

    **이 제어 영역에는 고정된 1 MiB 요청 본문 상한이 있고 기본 제공 인증이 없습니다**

    위의 독립 실행형 `docker agent serve api` 프로세스와 달리, 연결된 실행의 `--listen` 제어 영역은 `--max-request-size`도 `--auth-token`도 제공하지 않습니다. 모든 요청의 본문은 구성할 수 없는 고정된 1 MiB로 제한되며(초과하면 HTTP 413 반환. [문제 해결: HTTP 413](../../guides/troubleshooting/index.md#http-413-request-body-too-large) 참고), 요구할 Bearer 토큰도 없습니다. 구성 가능한 상한, 기본 제공 Bearer 인증, 네트워크에서 접근할 수 있는 리스너가 필요하면 대신 독립 실행형 `docker agent serve api` 배포를 실행하세요. `--listen`은 루프백 TCP 주소나 로컬 소켓만 지원하며, 비루프백 TCP 리스너는 거부됩니다. 인증 프록시는 로컬 리스너에 연결할 수 있습니다.

## 세션 이벤트 스트림과 재연결

Go 원격 클라이언트는 마지막으로 받은 ID부터 시퀀스 번호가 있는 `/events` 스트림에 다시 연결합니다. 재생에 공백이 생기면 원격 TUI는 유휴 스냅샷을 기다렸다가 빠진 일반 어시스턴트 텍스트를 메시지 ID로 복구합니다. 도구 결과, 추론, 일시적인 상호작용 이벤트는 재구성되지 않으며, 경고로 이 제한을 알립니다. 모호한 기록은 답변을 두 번 재생하는 대신 눈에 띄게 실패합니다.

포그라운드 POST 실행 스트림은 중단된 후 자동으로 다시 제출되지 않습니다. 실행을 재시도하면 도구의 부작용이 반복될 수 있기 때문입니다. 루트 `stream_stopped` 이벤트 없이 끝난 스트림은 불완전한 응답 오류를 보고합니다. 스트리밍 요청에는 메타데이터 클라이언트의 총 30초 타임아웃이 적용되지 않습니다.

`GET /api/sessions/:id/events`는 세션 런타임 이벤트(`stream_started`, `agent_choice`, `tool_call`, `session_title`, `token_usage`, `stream_stopped` 등)의 **Server-Sent Events** 스트림입니다. 에이전트 실행 엔드포인트가 반환하는 요청별 스트림과 달리 세션 범위이며 턴이 바뀌어도 유지되므로, 클라이언트는 세션의 전체 수명 동안 세션을 지켜볼 수 있습니다. [`--listen`](#listen)으로 연결된 실행에서 사용할 수 있습니다. 또한 세션이 처음으로 유휴 재호출을 실행하거나 백그라운드 작업의 `elicitation_request` 같은 대역 외 이벤트를 발생시킬 때 세션 범위 이벤트 로그가 필요에 따라 생성되므로, 그런 이벤트를 하나 이상 만든 API 생성 세션에서도 사용할 수 있습니다(위의 [세션 엔드포인트 표](#sessions) 참고). 두 종류의 로그는 다루는 범위가 다릅니다. `--listen` 실행은 전체 런타임 이벤트 스트림을 로그에 공급합니다. 반면 API 생성 세션의 필요 시 생성되는 로그에는 세션의 대역 외 이벤트가 담기며, 일반적인 턴 이벤트가 모두 담기는 것은 아닙니다. 일반 턴 이벤트는 해당 턴을 실행하는 [에이전트 실행](#agent-execution) 요청의 요청별 SSE 스트림으로 흐릅니다.

각 이벤트는 SSE `id:` 필드에 단조 증가하는 **시퀀스 번호**를 담으며, 서버는 최근 이벤트를 버퍼에 보관합니다. 따라서 스트림을 재개할 수 있습니다.

- **끊긴 후 재개**: 표준 `Last-Event-ID` 헤더(브라우저의 `EventSource` 클라이언트가 자동으로 전송)나 `?since=<seq>` 쿼리 매개변수로 다시 연결하세요. 라이브 추적을 재개하기 전에 그 지점보다 새로운 버퍼의 이벤트를 재생하므로 놓치는 것이 없습니다.
- **공백 신호**: 재개 지점이 이미 버퍼에서 밀려났으면 서버는 재생 전에 단일 `{"type":"gap"}` 이벤트(id 없음)를 보냅니다. 클라이언트는 스냅샷을 다시 가져와 재동기화한 다음 추적을 계속해야 합니다.
- **세션 종료**: 서버 측에서 세션이 종료되면(예: `DELETE /api/sessions/:id` 사용) 서버는 최종 `{"type":"session_exited"}` 이벤트를 보내고 스트림을 닫습니다. 이를 받은 클라이언트는 중지해야 합니다. `session_exited` **없이** 닫힌 스트림은 실행 프로세스 자체가 종료된 경우를 포함해 연결이 끊긴 것이므로 마지막 id로 다시 연결하세요. 실행이 사라졌다면 재연결은 그냥 실패합니다.

### 공백 없이 다시 연결하기

`GET /api/sessions/:id/snapshot`은 세션의 전체 상태를 한 번의 응답으로 반환합니다. 여기에는 저장된 필드(메시지, 토큰, 권한), 라이브 런타임 상태(`streaming`, 현재 `agent`), 가장 최근 이벤트의 시퀀스 번호인 `last_event_seq`가 포함됩니다. 이벤트 스트림과 함께 사용하면 정확하고 공백 없이 재동기화할 수 있습니다.

```bash
# 1. Read the full state and the stream position it corresponds to.
$ SEQ=$(curl -s http://127.0.0.1:8080/api/sessions/$SID/snapshot | jq .last_event_seq)

# 2. Tail everything that happens after that point (replaying anything that
#    occurred between the two calls).
$ curl -N "http://127.0.0.1:8080/api/sessions/$SID/events?since=$SEQ"
```

이렇게 스냅샷 후 추적하는 패턴을 사용하면 클라이언트(또는 방금 다시 시작한 클라이언트)가 세션 상태를 재구성하고 폴링 없이 정확하게 유지할 수 있습니다.

### 준비 상태 기다리기

`GET /api/sessions/:id/status`는 세션의 런타임 상태를 보고합니다. `?wait=<duration>`(예: `?wait=10s`)을 추가하면 해당 세션의 런타임이 연결되어 후속 메시지를 받을 준비가 될 때까지 차단한 다음 상태를 반환하고, 타임아웃되면 `503`을 반환합니다. 어떤 세션이든 준비되면 바로 응답하는 `GET /api/ready`와 달리 세션 범위로 동작합니다.

## 세션 포크

`POST /api/sessions/:id/fork`는 지정한 사용자 메시지 직전까지(해당 메시지는 **제외**) 부모의 기록을 복사한 새 세션을 만듭니다. 이를 통해 클라이언트는 그 이전의 공유 기록을 잃지 않고 대화를 "분기"할 수 있습니다. 예를 들어 이전 질문으로 되돌아가 다른 프롬프트를 시도할 수 있습니다.

**요청 본문:**

```json
{ "user_message_index": 1 }
```

`user_message_index`는 사용자에게 보이는 부모의 평면 메시지 목록에서 사용자 역할 메시지만 세는 **0부터 시작하는 순번**입니다. 대상 사용자 메시지는 포크에서 **제외**되므로, 클라이언트는 사용자가 편집해 다시 제출할 수 있도록 이를 채팅 입력에 미리 채울 수 있습니다.

**예시:**

```bash
# Fork a session before the second user message (ordinal 1)
$ curl -X POST http://localhost:8080/api/sessions/$SID/fork \
  -H 'Content-Type: application/json' \
  -d '{"user_message_index": 1}'
# Returns: api.SessionResponse for the new forked session
# New session title: "<parent title> (fork 1)", "(fork 2)", etc.
```

**유효성 검사:**

- 범위를 벗어난 순번(음수이거나 사용자 메시지 수 이상)은 `400 Bad Request`를 반환합니다.
- 하위 세션 안의 사용자 메시지로 해석되는 순번은 `400 Bad Request`를 반환합니다. 하위 세션은 멀티 에이전트 구성이 하위 에이전트에 작업을 위임할 때 생성되는 중첩된 세션입니다. 그 메시지는 부모 세션의 메시지 목록에 포함되어 있으며 포크 경계로 사용할 수 없습니다.

## 멱등 후속 메시지

`POST /api/sessions/:id/followup`은 선택적 `Idempotency-Key` 헤더를 받으므로 네트워크 타임아웃 후 요청을 안전하게 재시도할 수 있습니다. 세션에서 이미 본 키로 반복하면 후속 메시지를 다시 전달하지 않고 수신만 확인합니다.

```bash
$ curl -X POST http://127.0.0.1:8080/api/sessions/$SID/followup \
    -H 'Content-Type: application/json' \
    -H 'Idempotency-Key: 7f3a-...' \
    -d '{"messages":[{"content":"Ship it"}]}'
# => {"status":"queued_streaming","duplicate":false}
# A retry with the same key => {"status":"duplicate","duplicate":true}
```

응답의 `status`는 `queued_streaming`(턴이 실행 중이거나 시작되는 중), `queued_idle`(유휴 헤드리스 세션에 전달되어 다음 턴에 실행됨), `duplicate` 중 하나입니다.

!!! note "Note"

    **함께 보기**

    대화형으로 사용하려면 [터미널 UI](../tui/index.md)를 참고하세요. 에이전트 간 통신은 [A2A 프로토콜](../a2a/index.md)과 [ACP](../acp/index.md)를, MCP 통합은 [MCP 모드](../mcp-mode/index.md)를, OpenAI 호환 chat-completions API는 [채팅 서버](../chat-server/index.md)를 참고하세요.
