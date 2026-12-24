<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/troubleshooting/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문제 해결

_Docker Agent를 사용할 때 자주 발생하는 문제와 해결 방법입니다._

## 일반적인 오류

### 컨텍스트 윈도 초과

오류 메시지: `context_length_exceeded` 또는 이와 유사한 메시지.

- TUI에서 `/compact`를 사용하여 대화 기록을 요약하고 줄입니다.
- 에이전트 구성에서 `num_history_items`를 설정하여 모델에 전송되는 메시지를 제한합니다.
- 컨텍스트가 더 큰 모델로 전환합니다(Claude Sonnet 4.5는 1M 토큰, Gemini는 최대 2M 토큰 지원).
- 큰 작업을 더 작은 대화로 나눕니다.

### 최대 반복 횟수 도달

에이전트가 작업을 완료하지 못한 채 `max_iterations` 한도에 도달했습니다.

- 에이전트 구성에서 `max_iterations`를 늘립니다(기본값은 무제한이지만 많은 에이전트가 20~50으로 설정함).
- 에이전트가 루프에 빠졌는지 확인합니다(`--debug`를 활성화하면 도구 호출을 볼 수 있음).
- 복잡한 작업을 더 작은 단계로 나눕니다.

### 모델 폴백 실행됨

주 모델이 실패하면 Docker Agent는 자동으로 폴백 모델로 전환합니다. `"Switching to fallback model"` 같은 로그 메시지를 찾아보세요.

- **429 오류:** 속도 제한에 걸린 상태입니다. 대기 기간 동안 폴백을 계속 사용합니다.
- **5xx 오류:** 서버 문제입니다. 먼저 지수 백오프로 재시도한 다음 폴백합니다.
- **4xx 오류:** 클라이언트 오류입니다. 곧바로 다음 모델로 넘어갑니다.

에이전트 구성에서 폴백 동작을 구성하세요.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    fallback:
      models: [openai/gpt-5-mini, openai/gpt-4o-mini]
      retries: 2 # retries per model for 5xx errors
      cooldown: 1m # how long to stick with fallback after 429
```

## 누락된 자격 증명 또는 모델 오류

Docker Agent는 시작할 때 사용할 수 있는 모델을 찾지 못하면 조치 방법이 담긴 오류와 함께 즉시 실패합니다. 메시지에는 정확한 다음 단계가 나와 있습니다. 어떤 제공자에 자격 증명이 있는지, Docker Model Runner에 연결할 수 있는지, `auto`가 어떤 모델을 선택할지 등 전체 상황을 가장 빠르게 확인하는 방법은 `docker agent doctor`입니다.

### 필수 환경 변수가 설정되지 않음

에이전트(또는 에이전트가 사용하는 도구)가 구성되지 않은 환경 변수에 의존합니다.

```text
The following environment variables must be set:
 - ANTHROPIC_API_KEY

Provide them using any of these sources:
 - Shell environment:      export ANTHROPIC_API_KEY=<value>
 - Env file:               docker agent run --env-from-file <file> ...
 - Docker Agent env file:  docker agent setup (stores the key in ~/.config/cagent/.env)

See https://docs.docker.com/ai/docker-agent/guides/secrets/ for details.
```

나열된 [시크릿 소스](../secrets/index.md) 중 하나를 통해 변수를 설정하세요. 누락된 변수가 모델 제공자 API 키이면, 오류는 API 키가 필요 없는 로컬 모델을 대신 실행하는 방법(`docker agent run --model dmr/ai/qwen3 ...`)도 제안하고 [모델 설정하기](../../getting-started/set-up-a-model/index.md) 튜토리얼로 연결합니다.

### 사용 가능한 모델 없음(`auto` 선택 실패)

`auto` 모델 선택기가 구성된 클라우드 제공자와 사용 가능한 Docker Model Runner 모델을 찾지 못했습니다.

```text
No model is currently available.

To fix this, you can:
  - Pull a Docker Model Runner model, e.g. `docker model pull ai/qwen3`
  - Install Docker Model Runner: https://docs.docker.com/ai/model-runner/get-started/
  - Configure an API key for a cloud provider:
    - anthropic: ANTHROPIC_API_KEY
    - openai: OPENAI_API_KEY
    ...
```

클라우드 제공자 API 키를 구성하거나(아래 [API 키가 설정되지 않음](#api-keys-not-set) 참고) 로컬 모델을 풀하세요. [모델 설정하기](../../getting-started/set-up-a-model/index.md) 튜토리얼에서 두 방법을 모두 안내합니다. 어떤 제공자에 자격 증명이 있는지, Docker Model Runner에 연결할 수 있는지 확인하려면 `docker agent doctor`를 실행하세요.

### Docker Model Runner 모델을 풀하지 않음

`dmr/...` 모델을 요청했지만 로컬에 없습니다.

```text
model ai/qwen3 is not pulled in Docker Model Runner

To resolve this, you can:
  - Pull it first: docker model pull ai/qwen3
  - Or choose a model that is already available (see `docker model ls`).
```

대신 `cannot query Docker Model Runner at <url>`이 표시되면 Docker Model Runner가 설치되지 않았거나 실행 중이 아닌 것입니다. [Model Runner 시작 가이드](../../../model-runner/get-started.md)를 참고하세요.

!!! tip "Tip"

    **실행하기 전에 진단하기**

    `docker agent doctor`(또는 파일의 요구 사항까지 포함하려면 `docker agent doctor ./agent.yaml`)를 실행하면 세 가지 문제를 한 번에 확인할 수 있습니다. 실행을 막을 문제가 있으면 0이 아닌 코드로 종료되므로 CI 사전 점검으로 유용합니다. [CLI 레퍼런스](../../features/cli/index.md#docker-agent-doctor)를 참고하세요.

## 디버그 모드

어떤 문제든 첫 단계는 디버그 로깅을 활성화하는 것입니다. Docker Agent가 내부에서 무엇을 하는지에 대한 자세한 정보를 제공합니다.

```bash
# Enable debug logging (writes to ~/.cagent/cagent.debug.log)
$ docker agent run config.yaml --debug

# Write debug logs to a custom file
$ docker agent run config.yaml --debug --log-file ./debug.log

# Enable OpenTelemetry tracing for deeper analysis
$ docker agent run config.yaml --otel
```

!!! tip "Tip"

    문제를 보고할 때는 항상 `--debug`를 활성화하세요. 로그 파일에는 API 호출, 도구 실행, 에이전트 상호 작용의 자세한 추적 내용이 담겨 있습니다.

## 에이전트가 응답하지 않음

### API 키가 설정되지 않음

Docker Agent를 실행하는 프로세스에서 제공자의 자격 증명을 사용할 수 있는지 확인하세요. 예를 들어 OpenAI는 `OPENAI_API_KEY`를, Anthropic은 `ANTHROPIC_API_KEY`를 사용합니다. 다른 제공자는 다른 변수, 계정 로그인, 자격 증명 체인을 사용하며, 로컬 모델에는 키가 필요 없을 수 있습니다. 전체 대응 관계는 [제공자 자격 증명](../../providers/overview/index.md#provider-credentials)을 참고하세요.

```bash
# Verify your keys are set
$ env | grep API_KEY
```

### 잘못된 모델 이름

모델 이름은 제공자의 명칭과 정확히 일치해야 합니다. 흔한 실수는 다음과 같습니다.

- 사용 중단된 모델 이름 사용(예: `gpt-5-mini`나 `gpt-4o` 대신 `gpt-4`)
- 모델 참조는 대소문자를 구분함: `openai/gpt-5-mini` ≠ `openai/GPT-5-mini`

### 네트워크 연결

에이전트가 멈추거나 타임아웃이 발생하면 제공자의 API 엔드포인트에 연결할 수 있는지 확인하세요. 방화벽, VPN, 프록시 설정이 요청을 차단할 수 있습니다. Docker Agent는 PAC 파일이나 URL을 직접 평가하지 않습니다. Docker Desktop이 실행 중이면 조건에 맞는 요청은 환경 프록시 설정보다 먼저 Docker Desktop의 PAC 어댑터를 사용하며, `NO_PROXY`로는 이 선택을 우회할 수 없습니다. 요청별 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅을 복원하려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)을 설정하세요. 적용 범위와 SSRF 동작은 [Docker Desktop 프록시](../../tools/fetch/index.md#docker-desktop-proxy)를 참고하세요.

## 도구 실행 실패

### MCP 도구를 찾을 수 없거나 실패함

- MCP 도구 명령이 설치되어 있고 `PATH`에 있는지 확인합니다.
- 파일 권한을 확인합니다. 도구에는 실행 권한이 있어야 합니다.
- Docker Agent와 통합하기 전에 MCP 도구를 독립적으로 테스트합니다.
- Docker 기반 MCP 도구(`ref: docker:*`)의 경우 Docker Desktop이 실행 중인지 확인합니다.

### 파일 시스템/셸 도구 오류

- 에이전트에 올바른 도구 세트가 구성되어 있는지 확인합니다(`type: filesystem`, `type: shell`).
- 작업 디렉터리가 존재하고 접근할 수 있는지 확인합니다.
- macOS에서는 터미널에 필요한 권한(예: Full Disk Access)이 있는지 확인합니다.

### 도구 수명 주기 문제

MCP와 LSP 도구 세트는 충돌하거나 세션이 끊기면 자동으로 다시 시작하는 감독자(supervisor)가 관리합니다. TUI에서는 두 가지 슬래시 명령으로 이 감독자를 사용할 수 있습니다.

- `/tools`: 통합 도구 대화 상자입니다. 위쪽 영역에는 모든 도구 세트가 현재 상태(`Stopped`, `Starting`, `Ready`, `Degraded`, `Restarting`, `Failed`), 재시작 횟수, 마지막 오류와 함께 나열되고, 아래쪽 영역에는 에이전트가 호출할 수 있는 모든 도구가 나열됩니다. 도구가 없거나 멈춘 것처럼 보이면 항상 여기서 시작하세요.
- `/toolset-restart <name>`: 지정한 도구 세트를 감독자가 강제로 다시 연결하게 합니다. OAuth를 완료한 후, 원격 MCP 서버가 다시 배포되었을 때, `gopls` 같은 언어 서버가 응답하지 않을 때 유용합니다.

저장된 OAuth 토큰이 취소되거나 교체되는 등의 이유로 `401 invalid_token`을 반환하는 원격 MCP 서버는 이제 스스로 복구됩니다. Docker Agent는 가능하면 리프레시 토큰을 새 토큰으로 조용히 교환하고, 갱신할 수 없으면 다음 메시지에서 OAuth 재인증 프롬프트를 표시합니다. 프로세스를 다시 시작해야 하는 멈춘 도구 세트는 더 이상 없습니다. 재인증을 즉시 실행하고 싶다면 `/toolset-restart <name>`으로 바로 강제할 수 있습니다.

stdio 전송을 사용하는 MCP 도구는 초기화 핸드셰이크를 완료해야 사용할 수 있습니다. 도구가 조용히 실패하면 다음을 수행하세요.

1. `/tools`를 실행하여 도구 세트가 `Failed` 상태인지 `Restarting`에서 멈췄는지, 마지막 오류가 무엇이었는지 확인합니다.
2. `--debug`를 활성화하고 로그에서 MCP 프로토콜 메시지를 찾습니다.
3. MCP 서버 프로세스가 시작되고 `initialize`에 응답하는지 확인합니다.
4. 도구에 필요한 환경 변수가 설정되어 있는지 확인합니다(도구 세트 구성의 `env`와 `env_file` 확인).

!!! note "Note"

    **시작 시 도구 목록 조회 타임아웃**

    Docker Agent는 시작할 때 각 도구 세트에 도구 목록을 질의합니다. 도구 세트가 10초 안에 응답하지 않으면(예: `tools/list`에 전혀 응답하지 않는 멈춘 MCP stdio 서버) 경고와 함께 해당 도구 세트를 건너뛰고 나머지 도구 세트는 정상적으로 로드합니다. 사이드바는 끝없이 로딩 표시를 보여 주지 않고 로드된 도구를 표시합니다. 경고 메시지를 보려면 `--debug`를 활성화하고, 서버가 다시 응답하면 `/toolset-restart <name>`을 사용하세요.

도구 세트가 짧은 간격으로 계속 충돌하면 도구 세트의 [`lifecycle`](../../configuration/tools/index.md#toolset-lifecycle) 블록을 조정하여(예: `backoff.initial`을 높이거나, `max_restarts`를 낮추거나, `best-effort` 프로필로 전환) 불안정한 의존성이 재시작 폭주로 번지지 않게 하세요.

임베딩 제공자가 요청 속도를 제한하여(HTTP 429) **RAG 지식 베이스**의 색인이 실패하면 Docker Agent가 자동으로 백오프하고 재시도합니다. 재시도 일정과 동시 부하의 양을 제어하는 `max_indexing_concurrency` / `max_embedding_concurrency` 설정은 [색인 실패, 재시도 및 백오프](../../tools/rag/index.md#indexing-failures-retries-and-backoff)를 참고하세요.

## 구성 오류

### YAML 구문 문제

Docker Agent는 시작할 때 구성의 유효성을 검사하고 줄 번호와 함께 오류를 보고합니다. 흔한 문제는 다음과 같습니다.

- 잘못된 들여쓰기(YAML은 공백에 민감함)
- 특수 문자(`:`, `#`, `{`, `}`)가 포함된 값에 따옴표 누락
- 공백 대신 탭 사용

### 누락된 참조

- `sub_agents`의 로컬 에이전트는 `agents` 섹션에 정의되어 있어야 합니다(`myorg/agent:tag` 같은 외부 OCI 참조는 레지스트리에서 자동으로 확인됩니다).
- 이름이 지정된 모델 참조는 `models` 섹션에 있어야 합니다(또는 `openai/gpt-5` 같은 인라인 형식 사용).
- 에이전트가 참조하는 RAG 소스 이름은 `rag` 섹션에 정의되어 있어야 합니다.

### 도구 세트 유효성 검사

- `path` 필드는 `memory`와 `tasks` 도구 세트, 그리고 에이전트 수준의 `cache` 블록에서 유효합니다.
- MCP 도구 세트에는 `command`(stdio), `remote`(Streamable HTTP/SSE), `ref`(Docker) 중 하나가 필요합니다.
- 제공자 이름은 `openai`, `anthropic`, `google`, `amazon-bedrock`, `dmr` 등 중 하나여야 합니다.

!!! note "Note"

    **스키마 유효성 검사**

    편집기에서 [JSON 스키마](https://github.com/docker/docker-agent/blob/main/agent-schema.json)를 사용하면 실시간 구성 유효성 검사와 자동 완성을 이용할 수 있습니다.

## 세션 및 연결 문제

### 더 새로운 데이터베이스 오류로 다운그레이드 실패

업그레이드 후 이전 버전의 Docker Agent 바이너리가 세션 데이터베이스를 열 수 없다면, 이전 바이너리가 알지 못하는 스키마 마이그레이션이 데이터베이스에 포함되어 있을 수 있습니다. 이전 버전에서 만든 데이터베이스를 복원하거나 해당 마이그레이션이 포함된 바이너리를 사용하세요.

### 포트 충돌

Docker Agent를 API 서버나 MCP 서버로 실행할 때는 포트가 이미 사용 중이 아닌지 확인하세요.

```bash
# Check if port 8080 is in use
$ lsof -i :8080

# Use a different port
$ docker agent serve api config.yaml --listen :9090 --auth-token "$AGENT_TOKEN"
```

### MCP 엔드포인트 접근성

원격 MCP 서버의 경우 엔드포인트에 연결할 수 있는지 확인하세요.

```bash
# Test streamable HTTP endpoint
$ curl -v https://mcp-server.example.com/mcp
```

### 세션 격리

API 서버는 모든 대화를 SQLite 데이터베이스(기본값 `session.db`)에 별개의 세션으로 저장합니다. 각 세션은 UUID로 식별되며, 같은 세션 ID를 재사용할 때만 메시지가 섞입니다. 대화가 서로 섞이는 것처럼 보이면 다음을 확인하세요.

- 각 클라이언트가 `POST /api/sessions`로 새 세션을 만드는지 확인합니다(여러 사용자가 세션 ID를 재사용하지 않도록 합니다).
- `--session-db`가 예상한 경로를 가리키는지 확인합니다. 다른 실행에서 남은 오래된 데이터베이스 때문에 이전 세션이 다시 나타날 수 있습니다.
- `GET /api/sessions/:id`로 실제로 저장된 내용을 살펴보고, 더 이상 필요 없는 세션은 `DELETE /api/sessions/:id`로 지웁니다.

### HTTP 413: 요청 본문이 너무 큼

세 종류의 프로세스가 너무 큰 요청 본문을 `413 Request Entity Too Large`로 거부합니다. `docker agent serve api`, `docker agent serve chat`, 대화형 실행의 제어 플레인([`docker agent run --listen`](../../features/api-server/index.md#listen))입니다. 구성 방식은 서로 다릅니다. `serve api`와 `serve chat`은 각각 자체 `--max-request-size` 플래그(기본값 1 MiB)를 제공합니다. `--listen` 제어 플레인에는 이런 플래그가 없고 구성할 수 없는 고정된 1 MiB 제한을 적용하며, `--auth-token`도 없습니다. 다음 단계를 순서대로 진행하세요.

1. **어떤 서버가 관련되어 있는지 파악합니다.** `serve api`, `serve chat`, 연결된 실행의 `--listen` 제어 플레인은 서로 다른 세 종류의 프로세스입니다. `serve api`와 `serve chat`은 각각 자체 `--max-request-size` 플래그와 1 MiB 기본값을 가지므로, 413을 반환한 프로세스가 실제로 어떤 플래그로 시작되었는지 확인하세요. `--listen` 제어 플레인에는 `--max-request-size` 플래그가 없으며 1 MiB 상한이 고정되어 있습니다.
2. **소스 파일의 크기가 아니라 직렬화된 요청 본문을 측정합니다.** JSON 문자열 이스케이프와, base64로 인코딩된 바이너리 콘텐츠의 경우 base64의 약 33% 팽창이 모두 전송 크기를 원본 파일 크기보다 훨씬 크게 만듭니다. 제한보다 약간 작은 파일도 인코딩된 요청은 제한을 넘을 수 있습니다.
3. **중간 장치를 배제합니다.** Docker Agent 앞에 리버스 프록시, 게이트웨이, 로드 밸런서가 있으면 보통 자체적인 별도의 본문 크기 제한을 적용하며 오류 형식도 다른 경우가 많습니다. Docker Agent가 요청을 보기도 전에 거부할 수 있습니다.
4. **실제로 누가 오류를 반환했는지 확인합니다.** 413(또는 컨텍스트 길이 오류)은 요청이 모델 제공자에 도달한 후 제공자 자체에서 발생할 수도 있습니다. 이는 `--max-request-size`와 무관한 별도의 제한입니다. 위의 [컨텍스트 윈도 초과](#context-window-exceeded)를 참고하세요.
5. **해결합니다.** Docker Agent 자체 서버가 요청을 거부한 것을 확인했다면 여러 턴으로 나누어 더 적은 콘텐츠를 보내세요. `serve api`나 `serve chat`에서는 신중하게 정한 더 큰 `--max-request-size`로 서버를 다시 시작할 수도 있습니다([API Server](../../features/api-server/index.md#cli-flags) 또는 [Chat Server](../../features/chat-server/index.md#cli-flags) 참고). `--listen` 제어 플레인에는 값을 높일 `--max-request-size` 플래그가 없으므로 더 적은 콘텐츠를 보내는 것이 유일한 해결책입니다.

흔히 놓치는 사항은 다음과 같습니다.

- `--max-request-size`는 프로세스 시작 시 한 번 설정되며 해당 서버가 처리하는 모든 요청에 적용됩니다. 요청별이나 클라이언트별 설정이 아닙니다. `serve api`와 `serve chat`에만 있으며, `--listen` 제어 플레인의 1 MiB 상한은 변경할 수 없습니다.
- `0`이나 음수 값은 1 MiB 기본값으로 대체됩니다. "제한 없음"을 의미하지 않습니다.
- 너무 큰 같은 본문을 같은 서버에 다시 보내도 성공하지 않습니다. 제한은 요청마다 달라지지 않습니다.
- 세 가지 모두 본문 크기 검사가 요청 인증보다 먼저 실행되므로, 너무 큰 요청은 유효한 자격 증명이 없어도 413으로 돌아올 수 있습니다.
- **로컬** 실행에 표준 입력을 파이프로 전달하는 경우(`docker agent run agent.yaml -`)에는 Docker Agent 자체의 인바운드 HTTP 경계를 절대 넘지 않습니다. Docker Agent가 HTTP를 통해 해당 콘텐츠를 모델이나 제공자에게 전달할 수는 있지만, `--max-request-size` 상한을 적용받을 요청이 Docker Agent 자체 서버에 도달하지는 않습니다. 반면 `docker agent run --remote ... -`에 표준 입력을 파이프로 전달하면 이 경계를 넘습니다. CLI는 표준 입력 텍스트를 네이티브 API 실행 요청으로 직렬화하여 `--remote` 주소가 가리키는 Docker Agent 서버로 보냅니다. 대상은 `serve api` 프로세스이거나 다른 실행의 `--listen` 제어 플레인이며, 다른 프로토콜을 사용하는 `serve chat`은 절대 아닙니다. 따라서 다른 요청과 마찬가지로 해당 서버 자체의 제한(`serve api`의 경우 구성 가능한 `--max-request-size`, `--listen` 제어 플레인의 경우 고정된 1 MiB 상한)이 적용됩니다. 이 초기 요청에는 메시지 텍스트만 담깁니다. 현재는 변환 과정에서 첫 메시지에 대해 로컬에서 확인된 첨부 파일(`@path`, `/attach`, `--attach`)이 제거되므로, 첨부 파일만으로는 413의 원인이 될 수 없습니다. 하지만 `--remote` 실행이 전체 수명 동안 텍스트 전용으로 유지되는 것은 아닙니다. 에이전트가 아직 작업 중일 때 기본 조종(steer) 동작이나 명시적 후속 메시지(Alt+Enter)를 통해 *이후* 메시지에 추가된, 로컬에서 확인된 첨부 파일은 네이티브 API 요청의 일부로 전달되고, 같은 제한에 포함되며, 크기를 초과한 다른 요청과 마찬가지로 413을 일으킬 수 있습니다.

!!! warning "Warning"

    `--max-request-size`를 높이면 인증되지 않았거나 악의적인 클라이언트가 요청마다 서버에 버퍼링하도록 강제할 수 있는 메모리 양이 늘어납니다. 배포의 노출 정도를 고려하여 값을 정하고, 루프백이 아닌 리스너에는 `--auth-token`(API 서버) 또는 `--api-key`/`--api-key-env`(채팅 서버)를 함께 사용하세요. `--listen` 제어 플레인에는 두 플래그가 모두 없으므로 리스너를 루프백이나 로컬 소켓에 두세요(루프백이 아닌 TCP는 거부됩니다). 인증을 수행하는 리버스 프록시가 해당 로컬 리스너에 연결할 수 있습니다.

### 위임된 작업이 첫 응답 전에 멈춘 것처럼 보임

직접적인 `transfer_task` 위임은 하위 모델 스트림이 응답 페이로드를 전혀 보내지 않은 채 조용하면 자동으로 한 번 재시도합니다. 이때 기존 경고 이벤트를 발생시키며, 재시도는 즉시 이루어지고 이후 턴과 폴백 모델을 포함한 전체 하위 실행에 한 번만 적용됩니다. 중첩된 각 네이티브 `transfer_task`는 자체적인 새 재시도 허용 횟수를 가진 새 하위 실행을 시작합니다. 부분 출력이 나온 후, `background_agents`, 또는 취소나 실행 예산이 막는 경우에는 재시도가 적용되지 않습니다.

`--debug`로 실행하고 `Delegated model stream idle before response; retrying immediately`를 찾아보세요. 하위 실행이 여전히 실패하면 제공자 연결, 폴백 구성, 취소, 실행 예산 이벤트를 확인하세요. 컨텍스트가 취소되었거나 실행 예산이 소진되면 Docker Agent는 재시도하지 않습니다.

## 성능 문제

### 높은 메모리 사용량

- 큰 컨텍스트 윈도(64K 토큰 이상)는 상당한 메모리를 소비하므로 `max_tokens`를 줄이는 것을 고려합니다.
- 에이전트 구성에서 `num_history_items`를 사용하여 대화 기록을 제한합니다.
- DMR(로컬 모델)의 경우 하드웨어에 맞게 `runtime_flags`를 조정합니다(예: GPU 레이어용 `--ngl`).

### 느린 응답

- MCP 도구가 지연 시간을 늘리고 있는지 확인합니다(디버그 로그에서 볼 수 있음).
- TUI에서 `/cost` 명령을 사용하여 토큰 사용량을 확인하고 비용이 큰 상호 작용을 찾습니다.
- DMR의 경우 추론 속도를 높이기 위해 [추측 디코딩](../../providers/dmr/index.md)을 활성화하는 것을 고려합니다.

### 도구 리소스 누수

제대로 정리되지 않는 도구가 있는지 모니터링하세요. 디버그 로그에서 MCP 서버 시작/중지 수명 주기 이벤트를 확인하세요. 고아가 된 도구 프로세스는 시스템 리소스를 소비할 수 있습니다.

## 에이전트 저장소 문제

### 풀/푸시 실패

```bash
# Test registry connectivity
$ docker pull docker.io/username/agent:latest

# Verify pulled agent content
$ docker agent share pull docker.io/username/agent:latest
```

### 에이전트 콘텐츠 문제

- 푸시한 YAML이 유효한지 확인합니다. 푸시하기 전에 로컬에서 `docker agent run`을 실행합니다.
- 참조된 리소스(MCP 도구, 파일)를 대상 머신에서 사용할 수 있는지 확인합니다.
- 자동 새로 고침(`--pull-interval`)의 경우 서버에서 레지스트리에 접근할 수 있는지 확인합니다.

## 로그 분석

디버그 로그를 검토할 때는 다음 주요 패턴을 검색하세요.

| 로그 패턴 | 의미 |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| `"Starting runtime stream"` | 에이전트 실행 시작 |
| `"Tool call"` | 도구 실행 중 |
| `"Tool call result"` | 도구 실행 완료 |
| `"Stream stopped"` | 에이전트 처리 완료 |
| `HTTP 429` | 속도 제한. [폴백 모델](../../configuration/agents/index.md) 추가 고려 |
| `context canceled` | 작업 중단됨(타임아웃 또는 사용자 취소) |
| `[RAG Manager]` | RAG 검색 작업 |
| `[Reranker]` | 재순위화 작업 |

!!! warning "Warning"

    **아직 해결되지 않았나요?**

    이 단계로 문제가 해결되지 않으면 디버그 로그를 첨부하여 [GitHub 이슈 트래커](https://github.com/docker/docker-agent/issues)에 버그를 등록하거나 [Slack](https://dockercommunity.slack.com/archives/C09DASHHRU4)에서 질문하세요.
