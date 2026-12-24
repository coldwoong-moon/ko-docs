<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/dmr/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Model Runner

_Docker로 AI 모델을 로컬에서 실행합니다. API 키도 비용도 필요 없고, 데이터 프라이버시가 완전히 보장됩니다._

## 개요

Docker Model Runner(DMR)를 사용하면 오픈 소스 AI 모델을 컴퓨터에서 직접 실행할 수 있습니다. 모델은 Docker에서 실행되므로 API 키가 필요하지 않으며, 로컬 러너를 사용하면 프롬프트가 컴퓨터 밖으로 나가지 않습니다.

Docker Agent는 DMR에서 이미 풀한 모델을 자동으로 발견합니다. 모델이 명시적으로 구성되지 않은 경우 자동 선택은 항상 `ai/qwen3:latest`를 기본값으로 사용하여 풀 프롬프트를 띄우는 대신 로컬에 설치된 모델을 우선합니다(에이전트 YAML의 `model:` 키로 지정된 모델이 이미 로컬에 풀되어 있으면 그 모델을, 그렇지 않으면 사용할 수 있는 첫 번째 비임베딩 모델을 선택).

!!! tip "Tip"

    **API 키 불필요**

    로컬 DMR 엔드포인트를 사용하면 데이터가 컴퓨터에 머뭅니다. 개발, 민감한 데이터, 오프라인 사용에 적합합니다.

## 사전 요구 사항

- Model Runner 기능이 활성화된 [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- 확인 명령: `docker model status --json`

## 연결 선택

Docker Desktop의 경우 `docker agent doctor`와 DMR 기반 에이전트는 `--context`, `--host`, `DOCKER_CONTEXT`, `DOCKER_HOST`를 포함하여 CLI가 선택한 Docker 연결을 사용합니다. 요청은 해당 엔진의 소켓을 통해 전달되며, 레거시 `/var/run/docker.sock` 심볼릭 링크를 활성화할 필요가 없습니다.

```console
docker --context desktop-linux agent doctor
```

독립 실행형 `docker-agent` 바이너리는 Docker의 환경 변수와 현재 컨텍스트를 사용합니다. 상태 확인, 모델 검사, 풀은 같은 선택을 사용합니다. 선택한 Desktop 연결이 실패해도 로컬 러너로 대체되지 않습니다.

명시적인 모델 `base_url` 또는 `MODEL_RUNNER_HOST`는 로컬 검색을 우회합니다. 모델 게이트웨이도 추론에서 로컬 검색을 우회합니다. 원격 엔진, URL 또는 게이트웨이를 선택하면 프롬프트가 컴퓨터에 머물지 않고 그곳으로 전송됩니다.

## 구성

### 인라인

```yaml
agents:
  root:
    model: dmr/ai/qwen3
```

### 이름이 지정된 모델

```yaml
models:
  local:
    provider: dmr
    model: ai/qwen3
    max_tokens: 8192
```

## 사용 가능한 모델

Docker Model Runner를 통해 사용할 수 있는 모든 모델을 사용할 수 있습니다. 일반적인 선택지는 다음과 같습니다.

| 모델          | 설명                                                  |
| ------------- | ----------------------------------------------------- |
| `ai/qwen3`    | Qwen 3: 다재다능하며 코딩과 일반 작업에 적합          |
| `ai/llama3.2` | Llama 3.2: Meta의 오픈 소스 모델                      |

## 추가 요청 본문

각 Chat Completions 요청에 백엔드별 필드를 보내려면 [`provider_opts.extra_body`](../../configuration/models/index.md#extra-request-body)를 사용하세요. 예를 들어 `extra_body: {chat_template_kwargs: {enable_thinking: false}}`는 엔진과 모델 템플릿이 지원하는 경우 사고를 비활성화합니다. 이 필드는 모델 전체에 적용되는 `_configure` 엔드포인트로는 전송되지 않습니다.

## 런타임 플래그

`provider_opts.runtime_flags`를 사용하여 기반 추론 런타임(예: llama.cpp)에 플래그를 전달합니다.

```yaml
models:
  local:
    provider: dmr
    model: ai/qwen3
    max_tokens: 8192
    provider_opts:
      runtime_flags: ["--threads", "8"]
```

런타임 플래그는 단일 문자열도 받습니다.

```yaml
provider_opts:
  runtime_flags: "--threads 8"
```

Model Runner 백엔드가 허용하는 플래그만 사용하세요(`docker model configure --help`와 백엔드 문서 참고). 샘플링 매개변수(`temperature`, `top_p`, 페널티)는 `runtime_flags`에 **넣지 마세요**. 모델에 설정하세요(`temperature`, `top_p` 등). 이 값은 OpenAI 호환 채팅 API를 통해 **요청별로** 전송됩니다.

## 컨텍스트 크기

`max_tokens`는 채팅 완성 요청당 **최대 출력 토큰 수**를 제어합니다. 엔진의 **전체 컨텍스트 윈도**를 설정하려면 `provider_opts.context_size`를 사용하세요.

```yaml
models:
  local:
    provider: dmr
    model: ai/qwen3
    max_tokens: 4096            # max output tokens (per-request)
    provider_opts:
      context_size: 32768       # total context window (sent via _configure)
```

`context_size`를 생략하면 Docker Agent는 러너의 완성 구성을 조회한 다음, 패키징된 모델의 컨텍스트 윈도로 폴백합니다. 이 읽기 전용 검색 결과는 잠시 캐시되며 컨텍스트 사용량과 자동 압축의 기준이 됩니다. 명시적인 `context_size`가 항상 우선하며, `max_tokens`는 컨텍스트 윈도로 사용되지 **않습니다**.

검색은 최선 노력 방식입니다. 오래되었거나 연결할 수 없는 러너, 게이트웨이, 컨텍스트 할당을 재정의하는 런타임 플래그 때문에 윈도를 알 수 없을 수 있습니다. 이런 경우에는 `context_size`를 명시적으로 설정하세요. 임의의 `raw_runtime_flags`도 자동 컨텍스트 검색을 비활성화합니다.

모델 선택기는 DMR이 보고한 아키텍처, 매개변수 수, 양자화, 크기, 그리고 사용할 수 있는 경우 패키징된 컨텍스트 윈도를 표시합니다. 패키징된 윈도는 실행 중인 모델에 구성된 컨텍스트 크기와 다를 수 있습니다.

Docker Agent의 자동 압축은 요약 및 끝부분 유지 토큰 예산을 `context_size`에 비례하여 조정합니다. 따라서 작은 컨텍스트 윈도에서도 압축이 올바르게 작동합니다. 예를 들어 8k 토큰 로컬 모델의 세션 기록이 압축 중에 지워지지 않습니다.

## 사고 / 추론 예산

**llama.cpp** 백엔드를 사용하면 `thinking_budget`은 `_configure`에서 구조화된 `llamacpp.reasoning-budget`으로 전송됩니다(`--reasoning-budget`에 매핑). 문자열 effort는 다른 제공자와 같은 토큰 매핑을 사용하며, `adaptive`는 무제한(`-1`)에 매핑됩니다.

**vLLM** 백엔드를 사용하면 `thinking_budget`은 각 채팅 완성 요청에서 `thinking_token_budget`으로 전송됩니다. effort 수준은 다른 제공자와 같은 척도로 토큰 수에 매핑되며, `adaptive`는 무제한(`-1`)에 매핑됩니다.

```yaml
models:
  local:
    provider: dmr
    model: ai/qwen3
    thinking_budget: medium   # llama.cpp: reasoning-budget=8192; vLLM: thinking_token_budget=8192
```

**MLX**와 **SGLang** 백엔드에서는 `thinking_budget`이 알림 없이 무시됩니다. 이 엔진들은 현재 요청별 추론 토큰 예산을 조절하는 수단을 제공하지 않습니다.

## vLLM 전용 구성

**vLLM** 백엔드에서 모델을 실행할 때는 추가 엔진 수준 설정을 `provider_opts`로 전달할 수 있으며, 이 설정은 model-runner의 `_configure` 엔드포인트로 전달됩니다.

- `gpu_memory_utilization`: vLLM이 사용할 수 있는 GPU 메모리의 비율(0.0–1.0)입니다. 이 범위를 벗어난 값은 거부됩니다.
- `hf_overrides`: vLLM이 모델을 로드할 때 적용되는 Hugging Face 구성 재정의의 맵입니다.

```yaml
models:
  vllm-local:
    provider: dmr
    model: ai/some-model-safetensors
    provider_opts:
      gpu_memory_utilization: 0.9
      hf_overrides:
        max_model_len: 8192
        dtype: bfloat16
```

`hf_overrides` 키(중첩된 키 포함)는 `^[a-zA-Z_][a-zA-Z0-9_]*$`와 일치해야 합니다. 이는 플래그를 통한 주입을 차단하기 위해 model-runner가 서버 측에서 강제하는 것과 같은 규칙입니다. 유효하지 않은 키는 클라이언트 생성 시점에 거부되므로, 서버를 한 번 왕복한 뒤가 아니라 곧바로 실패합니다.

이 옵션은 vLLM이 아닌 백엔드에서는 무시됩니다.

## 모델을 메모리에 상주시키기(`keep_alive`)

기본적으로 model-runner는 유휴 모델을 몇 분 후에 언로드합니다. `provider_opts.keep_alive`로 유휴 타임아웃을 재정의하세요.

```yaml
models:
  sticky:
    provider: dmr
    model: ai/qwen3
    provider_opts:
      keep_alive: "30m"   # duration string
      # keep_alive: "0"   # unload immediately after each request
      # keep_alive: "-1"  # keep loaded forever
```

허용되는 값은 Go 기간 문자열(`"30s"`, `"5m"`, `"1h"`, `"2h30m"`), `"0"`(즉시 언로드), `"-1"`(언로드하지 않음)입니다. 유효하지 않은 값은 구성 요청이 전송되기 전에 거부됩니다.

## 에이전트 전환 시 모델 언로드하기

두 DMR 모델이 동시에 GPU 메모리에 들어갈 수 없는 다중 에이전트 설정에서는 각 에이전트의 `on_agent_switch` 체인에 내장 훅 [`unload`](../../configuration/hooks/index.md#available-built-ins)를 연결하세요. 활성 에이전트가 제어를 넘길 때마다 런타임은 엔진의 `_unload` 엔드포인트로 POST 요청을 보내, 다음 모델이 로드되기 전에 이전 모델의 리소스를 해제합니다.

```yaml
agents:
  coder:
    model: qwen3-large
    handoffs: [reviewer]
    hooks:
      on_agent_switch:
        - type: builtin
          command: unload
  reviewer:
    model: qwen3-coder
    handoffs: [coder]
    hooks:
      on_agent_switch:
        - type: builtin
          command: unload
```

언로드 URL은 `base_url` 끝의 `/v1` 세그먼트를 대체하여 도출됩니다(예: `http://127.0.0.1:12434/engines/llama.cpp/v1/` → `http://127.0.0.1:12434/engines/llama.cpp/_unload`). 비표준 model-runner 배포를 대상으로 실행할 때는 제공자 수준의 `unload_api` 필드로 명시적으로 재정의하세요.

```yaml
providers:
  my_dmr:
    provider: dmr
    base_url: http://model-runner.docker.internal/engines/v1
    unload_api: /engines/_unload   # default; absolute URLs also work

models:
  big:
    provider: my_dmr
    model: ai/qwen3
```

언로드 오류는 기록만 되고 전파되지 않습니다. 멈췄거나 연결할 수 없는 엔진이 에이전트 전환을 막는 일은 없습니다(각 호출은 10초로 제한됨). 모델이 단일 에이전트의 실행 중 유휴 기간*에도* 유지되기를 원할 때만 이를 [`keep_alive`](#keeping-models-resident-in-memory-keep_alive)와 함께 사용하세요. 이 훅은 **에이전트 간** 언로드를 독립적으로 제어합니다.

!!! warning "Warning"

    **단일 테넌트 가정**

    `_unload` 엔드포인트는 엔진 수준에서 작동합니다. 누가 사용하고 있는지와 관계없이 DMR의 메모리에서 모델을 제거합니다. 같은 런타임의 두 동시 세션(예: 여러 사용자에게 서비스를 제공하는 API 서버)이 같은 에이전트를 사용하는 경우, 세션 A에서 다른 에이전트로 전환하면 세션 B가 처리 중인 요청에서 모델이 사라지고, 세션 B는 다시 로드될 때까지 기다려야 합니다. 이러한 모델을 사용하는 에이전트가 동시에 실행되지 않을 때만(보통 단일 TUI/CLI 세션) `unload`를 연결하세요.

전체 예제는 [`examples/unload_on_switch.yaml`](https://github.com/docker/docker-agent/blob/main/examples/unload_on_switch.yaml)을 참고하세요.

## 작동 모드(`mode`)

Model-runner는 보통 요청 경로에서 백엔드 모드를 추론합니다. `provider_opts.mode`로 명시적으로 고정할 수 있습니다.

```yaml
provider_opts:
  mode: embedding   # one of: completion, embedding, reranking, image-generation
```

대부분의 에이전트에는 필요하지 않습니다. 필요하다는 것을 확실히 아는 경우가 아니면 설정하지 마세요.

## 원시 런타임 플래그(`raw_runtime_flags`)

플래그를 전달할 때는 `runtime_flags`(목록)를 권장합니다. 미리 만들어 둔 명령줄 문자열을 그대로 전달하고 싶다면 대신 `raw_runtime_flags`를 사용하세요.

```yaml
provider_opts:
  raw_runtime_flags: "--threads 8 --batch-size 512"
```

Model-runner는 셸 방식의 단어 분리로 문자열을 파싱합니다. `runtime_flags`와 `raw_runtime_flags`는 상호 배타적이며, 둘 다 설정하면 오류가 발생합니다.

## 추측 디코딩

더 작은 드래프트 모델로 토큰을 미리 예측하여 추론 속도를 높입니다.

```yaml
models:
  fast-local:
    provider: dmr
    model: ai/qwen3:14B
    max_tokens: 8192
    provider_opts:
      speculative_draft_model: ai/qwen3:0.6B-F16
      speculative_num_tokens: 16
      speculative_acceptance_rate: 0.8
```

## 사용자 지정 엔드포인트

`base_url`을 생략하면 Docker Agent가 DMR 엔드포인트를 자동으로 검색합니다. 수동으로 설정하려면 다음과 같이 하세요.

```yaml
models:
  local:
    provider: dmr
    model: ai/qwen3
    base_url: http://127.0.0.1:12434/engines/llama.cpp/v1
```

## 문제 해결

- **플러그인을 찾을 수 없음:** Docker Desktop에서 Docker Model Runner가 활성화되어 있고 같은 Docker 컨텍스트에서 `docker model status --json`이 작동하는지 확인하세요. CLI 검색 실패는 다른 로컬 러너로 폴백하지 않고 보고됩니다.
- **엔드포인트가 비어 있음:** `docker model status --json`으로 Model Runner가 실행 중인지 확인하세요.
- **성능:** `runtime_flags`를 사용하여 GPU 레이어(`--ngl`)와 스레드 수(`--threads`)를 조정하세요.

다운로드가 중단되거나 손상된 경우 에이전트와 같은 Docker 연결 및 구성 디렉터리를 사용하여 다시 시도하세요. 예를 들면 다음과 같습니다.

```console
docker --context desktop-linux --config /path/to/docker-config model pull ai/qwen3
```

CLI가 선택한 연결을 사용할 때 Docker Agent는 로컬의 부분 다운로드 파일을 삭제하겠다고 제안하지 않습니다. 러너의 콘텐츠 저장소가 원격에 있거나 다른 Docker 구성에 속할 수 있기 때문입니다. 풀이 HTTP 416으로 반복해서 실패하면 관련 없는 로컬 `~/.docker/models` 디렉터리에서 파일을 삭제하지 말고, 선택한 러너의 로그와 콘텐츠 저장소를 살펴보세요.
