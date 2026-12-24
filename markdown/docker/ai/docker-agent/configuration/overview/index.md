<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/overview/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구성 개요

*Docker Agent는 YAML 또는 HCL 구성 파일을 사용하여 에이전트, 모델, 도구와 이들 간의 관계를 정의합니다.*

## 파일 구조

Docker Agent 구성은 YAML 또는 HCL로 작성할 수 있습니다. 이 페이지의 예제는 YAML을 사용합니다. 블록 기반 HCL 구문은 [HCL 구성](../hcl/index.md)을 참고하세요.

Docker Agent 구성에는 다음과 같은 주요 섹션이 있습니다.

```bash
# 1. Version — configuration schema version (optional but recommended)
version: 16

# 2. Metadata — optional agent metadata for distribution
metadata:
  author: my-org
  description: My helpful agent
  version: "1.0.0"

# 3. Models — define AI models with their parameters
models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5
    max_tokens: 64000

# 4. Agents — define AI agents with their behavior (at least one is required)
agents:
  root:
    model: claude
    description: A helpful assistant
    instruction: You are helpful.
    toolsets:
      - type: think

# 5. RAG — define retrieval-augmented generation sources (optional)
rag:
  docs:
    docs: ["./docs"]
    strategies:
      - type: chunked-embeddings
        embedding_model: openai/text-embedding-3-small

# 6. MCPs — reusable MCP server definitions (optional)
mcps:
  github:
    remote:
      url: https://api.githubcopilot.com/mcp
      transport_type: sse

# 7. Providers — optional reusable provider definitions
providers:
  my_provider:
    provider: anthropic  # or openai (default), google, amazon-bedrock, etc.
    token_key: MY_API_KEY
    max_tokens: 16384

# 8. Permissions — agent-level tool permission rules (optional)
#    For user-wide global permissions, see ~/.config/cagent/config.yaml
permissions:
  allow: ["read_*"]
  deny: ["shell:cmd=sudo*"]

# 9. Commands & Skills — reusable, named groups shared across agents (optional)
commands:
  ci:
    deploy: "Deploy the application"
skills:
  base: [local, git]

# 10. Toolsets — reusable, named toolset definitions shared across agents (optional)
toolsets:
  fs:
    type: filesystem
```

재사용 가능한 [평가기](../evaluators/index.md)도 최상위 수준에서 정의할 수 있습니다. 평가기는 채팅 모델 및 도구 승인 정책과 독립적으로 TypeSafe Jev 같은 공급자를 통해 타입이 지정된 평가 결과를 반환합니다.

## 최소 구성

다음은 인라인 모델을 사용하는 단일 에이전트로 이루어진 가장 단순한 구성입니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    description: A helpful assistant
    instruction: You are a helpful assistant.
```

같은 구성을 HCL로 작성하면 다음과 같습니다.

```hcl
agent "root" {
  model       = "openai/gpt-5"
  description = "A helpful assistant"
  instruction = "You are a helpful assistant."
}
```

## 인라인 모델과 이름 있는 모델

모델은 인라인으로 참조하거나 `models` 섹션에 정의할 수 있습니다.

- **인라인**: 빠르고 간단합니다. `provider/model` 구문을 직접 사용합니다. `model: openai/gpt-5`
- **이름 있는 모델**: 매개변수를 완전히 제어할 수 있고 여러 에이전트에서 재사용할 수 있습니다. `model: my_claude`

## 구성 섹션

- [**HCL 구성**](../hcl/index.md): 레이블이 지정된 블록, heredoc, 블록 기반 도구 정의를 사용하여 같은 에이전트 스키마를 HCL로 작성합니다.
- [**에이전트 구성**](../agents/index.md): 모델, 지침, 도구, 하위 에이전트, 훅 등 모든 에이전트 속성을 다룹니다.
- [**모델 구성**](../models/index.md): 공급자 설정, 매개변수, 사고 예산, 공급자별 옵션을 다룹니다.
- [**도구 구성**](../tools/index.md): 내장 도구, MCP 도구, Docker MCP, LSP, API 도구, 도구 필터링을 다룹니다.

## 고급 구성

- [**훅**](../hooks/index.md): 도구 호출, 세션 시작/종료 같은 수명 주기 이벤트에서 셸 명령을 실행합니다.
- [**권한**](../permissions/index.md): 어떤 도구를 자동으로 승인할지, 확인을 요구할지, 차단할지 제어합니다.
- [**샌드박스 모드**](../sandbox/index.md): 보안을 위해 격리된 Docker 컨테이너에서 에이전트를 실행합니다.
- [**구조화된 출력**](../structured-output/index.md): 에이전트 응답이 특정 JSON 스키마와 일치하도록 제한합니다.
- [**Flavor**](../flavors/index.md): 하나의 에이전트 파일에 이름 있는 변형을 담아 제공하고, 실행 시 YAML 패치로 활성화합니다.

## 환경 변수

API 키와 시크릿은 에이전트 구성에 포함하지 말고 런타임에 확인되도록 하세요. 환경 변수, 헤더, URL 같은 필드에는 리터럴 시크릿이 들어갈 수 있으므로 `${env.VAR}` 참조나 아래의 시크릿 관리 옵션을 사용하세요. 자격 증명을 제공하는 모든 방법(env 파일, Docker Compose 시크릿, Docker Agent env 파일)은 [시크릿 관리하기](../../guides/secrets/index.md)를 참고하세요.

내장 공급자 키와 인증 방법의 전체 목록은 [공급자 자격 증명](../../providers/overview/index.md#provider-credentials)을 참고하세요.

**도구 자동 설치:**

| 변수              | 설명                                                     |
| --------------------- | --------------------------------------------------------------- |
| `DOCKER_AGENT_AUTO_INSTALL` | 도구 자동 설치를 비활성화하려면 `false`로 설정           |
| `DOCKER_AGENT_TOOLS_DIR`    | 설치된 도구의 기본 디렉터리 재정의(기본값: `~/.cagent/tools/`) |

**런타임 재정의:**

| 변수                            | 설명                                                                                          |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `DOCKER_AGENT_DATA_DIR`             | 세션과 프롬프트 기록을 포함하는 데이터 디렉터리를 재정의합니다(기본값: `~/.cagent`). `--data-dir` 플래그가 우선합니다. |
| `DOCKER_AGENT_DEFAULT_MODEL`        | 모델을 지정하지 않았을 때 사용하는 기본 모델이며 `provider/model` 형식입니다(예: `openai/gpt-5`).      |
| `DOCKER_AGENT_MODELS_GATEWAY`       | 모델 트래픽을 게이트웨이를 통해 라우팅합니다. `--models-gateway` 플래그와 같습니다.                    |
| `DOCKER_AGENT_HIDE_TELEMETRY_BANNER`| 첫 실행 시 텔레메트리 안내를 표시하지 않으려면 `1`로 설정합니다.                                               |
| `DOCKER_AGENT_AUTO_UPDATE`          | 독립 실행형 릴리스 바이너리가 실행 전에 자체 업데이트하도록 하려면 참으로 평가되는 값(`1`, `true`, `yes`, `on`)으로 설정합니다. [선택적 자체 업데이트](../../getting-started/installation/index.md#optional-self-updates)를 참고하세요. |
| `DOCKER_AGENT_NO_TOKEN_EXCHANGE`    | Docker Agent가 `docker login`이 저장한 액세스 토큰을 Docker 토큰으로 교환하지 않게 하려면 `1`로 설정합니다. [Docker 인증](../../guides/secrets/index.md#docker-authentication)을 참고하세요. |
| `DOCKER_AGENT_HUB_LOGIN_URL`        | 토큰 교환이 Docker 스테이징 환경을 가리키도록 합니다. HTTPS `docker.com` URL이 아니면 무시됩니다. |
| `DOCKER_AGENT_DISABLE_DESKTOP_PROXY` | 요청별로 Docker Desktop의 PAC 어댑터를 우회하고 표준 `HTTP_PROXY`/`HTTPS_PROXY`/`ALL_PROXY`/`NO_PROXY` 라우팅을 복원하려면 참으로 평가되는 값(`1`, `true`, `yes`, `on`)으로 설정합니다. |

!!! note "Note"

    **레거시 `CAGENT_*` 별칭**

    하위 호환성을 위해 같은 변수를 레거시 `CAGENT_` 접두사로도 사용할 수 있습니다(예: `CAGENT_DEFAULT_MODEL`, `CAGENT_MODELS_GATEWAY`, `CAGENT_HIDE_TELEMETRY_BANNER`). `DOCKER_AGENT_DATA_DIR`과 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY`는 예외로, 레거시 `CAGENT_*` 별칭이 없습니다. 새로 설정할 때는 `DOCKER_AGENT_*` 형식을 사용하세요.

!!! important "Important"

    모델 참조는 대소문자를 구분합니다. `openai/gpt-5`는 `openai/GPT-5`와 같지 않습니다.

## 구성 필드의 변수 확장

Docker Agent는 많은 구성 필드에서 `${env.VAR}` 참조를 확장합니다. 이것이 **모든 곳에서 통용되는 표준 구문**이므로 모든 필드에서 이 구문을 우선 사용하세요. 내부적으로는 두 엔진이 이를 처리합니다. 프롬프트/HTTP 필드에는 완전한 JavaScript 평가기(기본값, 삼항 연산자, 도구 호출도 사용 가능)가, 파일 시스템/env 필드에는 더 단순한 경로 확장기(레거시 `$VAR` / `${VAR}` / `~` 셸 형식도 허용)가 쓰입니다. 어디서나 `${env.VAR}`를 선택하면 항상 동작합니다. 한 가지 주의할 점은 경로 확장기가 더 복잡한 JS 표현식을 평가하지 않는다는 것입니다. JS 템플릿 필드에서 셸 방식의 `$VAR`를 사용하면 현재는 아무런 알림 없이 무시되어 리터럴 문자열이 그대로 전달됩니다. 추적 이슈: [#2615](https://github.com/docker/docker-agent/issues/2615).

### JavaScript 템플릿 리터럴: `${env.VAR}`

에이전트 프롬프트나 HTTP 트래픽이 템플릿으로 처리되는 모든 곳에서 사용됩니다. JS 평가기가 처리하므로 `||` 기본값, 삼항 연산자, 도구 호출(`${tool({...})}`)도 사용할 수 있습니다.

다음에 적용됩니다.

- `agents.<name>.description`
- `agents.<name>.welcome_message`
- `agents.<name>.instruction`
- `agents.<name>.commands.*`(문자열 형식 및 `instruction:` 필드)
- `toolsets[*].instruction`
- `toolsets[*].headers` 및 `toolsets[*].remote.headers`(MCP, A2A, OpenAPI, fetch, API)

`api` 도구 세트의 경우 `api_config.endpoint`와 `api_config.headers`도 JS 확장기를 통해 렌더링됩니다(같은 구문 적용).

```yaml
agents:
  root:
    description: "Assistant for ${env.USER || 'guest'}"
    commands:
      deploy: "Deploy ${env.PROJECT_NAME || 'app'} to ${env.ENV || 'staging'}"
    toolsets:
      - type: openapi
        url: https://api.example.com
        headers:
          Authorization: "Bearer ${env.INTERNAL_TOKEN}"
```

정의되지 않은 변수는 빈 문자열로 확장됩니다.

### 경로 및 env 필드: `${env.VAR}`(표준), `$VAR` / `${VAR}` / `~`(별칭)

파일 시스템 경로와 프로세스 환경 값에 사용됩니다. `os.ExpandEnv`와 현재 사용자의 홈 디렉터리를 기준으로 하는 물결표 확장이 처리합니다. 여기서도 표준 `${env.VAR}` 형식을 사용할 수 있으므로 하나의 구문이 모든 필드에서 동작합니다. 단순한 `$VAR` / `${VAR}` 셸 형식도 별칭으로 계속 지원됩니다.

다음에 적용됩니다.

- `agents.<name>.toolsets[*].working_dir`(MCP, LSP)
- `agents.<name>.toolsets[*].path`(memory, tasks)
- `agents.<name>.toolsets[*].env` 값(MCP, shell, script, LSP)
- `agents.<name>.toolsets[*].shell.<tool>.working_dir`(스크립트 도구)
- `agents.<name>.hooks.*.working_dir`
- `~` 접두사는 이를 지원한다고 문서화된 모든 경로형 필드에서도 사용할 수 있습니다.

```yaml
agents:
  root:
    toolsets:
      - type: memory
        path: "~/notes/${env.PROJECT}/memory.db"
      - type: mcp
        command: my-server
        working_dir: "${env.HOME}/work"
```

위의 JS 템플릿 필드와 달리 이 필드는 단순한 변수 참조만 허용합니다. 더 복잡한 JS 표현식(예: `${env.VAR || 'default'}`)은 여기서 평가되지 **않으며**, 레거시 `$VAR` / `${VAR}` 형식은 하위 호환성을 위해 계속 동작합니다.

훅과 스크립트 도구의 `env` 값은 단순한 `${env.VAR}` 형식만 확장하며, **OS 프로세스 환경**을 기준으로 확인합니다(dotenv/시크릿 공급자 값은 조회하지 않음). 단순한 `$VAR`나 `${VAR}`는 **리터럴 그대로** 전달되므로, 정당하게 `$`를 포함하는 값(비밀번호, 템플릿)이 훼손되지 않습니다.

```yaml
agents:
  root:
    hooks:
      session_start:
        - type: command
          command: ./notify.sh
          working_dir: "~/scripts"                # ~, $VAR, ${VAR}, ${env.VAR} all work
          env:
            API_TOKEN: "${env.NOTIFY_TOKEN}"      # expanded
            PASSWORD: "pa$$word"                  # kept literal
```

모델 정의도 같은 규칙을 따릅니다. `models.<name>.model`과 `models.<name>.base_url` 필드는 공급자를 만들 때 확장되며 `${env.VAR}`와 `${VAR}`를 모두 허용합니다. 모델 ID나 엔드포인트를 환경에서 주입하는 경우(예: 모델 참조를 변수로 내보내는 Docker Compose / DMR 설정)에 유용합니다.

```yaml
models:
  nemotron3:
    provider: dmr
    model: "${env.NEMOTRON3_MODEL}" # resolved from the environment at load time
    base_url: "${DMR_BASE_URL}"     # ${VAR} is accepted as well
```

`token_key`는 확장되지 **않습니다**. 이미 API 토큰을 담은 환경 변수의 이름을 나타내므로, 값은 치환되지 않고 키로 사용됩니다. `model`이나 `base_url`에 설정되지 않은 변수가 있으면 빈 값으로 연결하는 대신 오류로 보고됩니다.

### 빠른 참조

| 필드                                         | `${env.X}` | `$X` / `${X}` | `~` |
| --------------------------------------------- | :--------: | :-----------: | :-: |
| `description`, `welcome_message`              |     ✓      |       ✗       |  ✗  |
| `instruction`(에이전트 및 도구 세트)             |     ✓      |       ✗       |  ✗  |
| `commands.*`                                  |     ✓      |       ✗       |  ✗  |
| `headers`, `remote.headers`, `api_config.headers` |     ✓      |       ✗       |  ✗  |
| `models.*.model`, `models.*.base_url`         |     ✓      |       ✓       |  ✗  |
| `working_dir`, `path`(도구 세트, 스크립트 도구, 훅) |     ✓      |       ✓       |  ✓  |
| `env` 값(도구 세트)                        |     ✓      |       ✓       |  ✗  |
| `env` 값(훅, 스크립트 도구)              |     ✓      |   리터럴     |  ✗  |

`~` 접두사는 경로형 필드(`working_dir`, `path`)에서만 의미가 있습니다. 훅과 스크립트 도구의 `env` 값에서 "리터럴"은 단순한 `$X` / `${X}`가 변경 없이 프로세스에 전달된다는 뜻입니다. 여기서는 `${env.X}`만 치환되므로 `$`를 포함하는 값이 온전히 유지됩니다.

모든 곳에서 `${env.X}`를 우선 사용하세요. 단순한 `$X` / `${X}` 및 `~` 형식은 경로와 `env` 값 필드에서만 허용되며, 하위 호환성을 위해 계속 지원됩니다.

## 유효성 검사

Docker Agent는 시작할 때 구성의 유효성을 검사합니다.

- 로컬 `sub_agents`는 구성에 정의된 에이전트를 참조해야 합니다(`myorg/agent:tag` 같은 외부 OCI 참조는 레지스트리에서 자동으로 풀합니다. 실행할 때마다 레지스트리를 조회하지 않으려면 `@sha256:…`를 사용하여 다이제스트로 고정하세요).
- 이름 있는 모델 참조는 `models` 섹션에 있어야 합니다.
- 공급자 이름은 유효해야 합니다(`openai`, `anthropic`, `google`, `dmr` 등).
- 필수 환경 변수(API 키)가 설정되어 있어야 합니다.
- 도구별 필드의 유효성을 검사합니다(예: `path`는 `memory`에서만 유효함).

## JSON 스키마

YAML 편집기의 자동 완성과 유효성 검사에는 [Docker Agent JSON 스키마](https://github.com/docker/docker-agent/blob/main/agent-schema.json)를 사용합니다. YAML 파일 맨 위에 다음을 추가하세요.

```bash
# yaml-language-server: $schema=https://raw.githubusercontent.com/docker/docker-agent/main/agent-schema.json
```

## 구성 버전 관리

Docker Agent 구성에는 버전이 있습니다. 현재 버전은 `16`입니다. 구성 맨 위에 버전을 추가하세요.

```yaml
version: 16

agents:
  root:
    model: openai/gpt-5
    # ...
```

이전 버전의 구성을 로드하면 Docker Agent가 자동으로 최신 스키마로 마이그레이션합니다. 일관된 동작을 보장하려면 버전을 포함하는 것이 좋습니다.

더 새로운 스키마 버전이 필요한 구성 키나 값 구문을 사용하면 Docker Agent는 엄격한 파싱 오류로 실패하고 다음과 같은 힌트를 표시합니다.

```text
hint: this syntax is supported by config version 12; update the top-level 'version' field (currently 11)
```

새 구문을 활성화하려면 안내에 따라 `version` 필드의 값을 올리세요.

반대로 이전 스키마 버전에서는 유효했지만 이후 제거된 키(예: 버전 15에서 제거된 `safer` 셸 도구 세트 플래그. [Shell 도구 문서](../../tools/shell/index.md) 참고)의 경우, 힌트는 `version`을 낮추도록 제안하는 대신 해당 필드가 없어졌으니 삭제해야 한다고 알려 줍니다.

```text
hint: 'safer' was part of config version 14 but has since been removed; delete it from your config instead of lowering the top-level 'version' field
```

## 메타데이터 섹션

OCI 레지스트리를 통한 에이전트 배포를 위한 선택적 메타데이터입니다.

```yaml
metadata:
  author: my-org
  license: Apache-2.0
  description: A helpful coding assistant
  readme: | # Displayed in registries
    This agent helps with coding tasks.
  version: "1.0.0"
  tags: [coding, review]
```

| 필드         | 설명                                |
| ------------- | ------------------------------------------ |
| `author`      | 작성자 또는 조직 이름                |
| `license`     | 라이선스 식별자(예: Apache-2.0, MIT) |
| `description` | 에이전트에 대한 짧은 설명            |
| `readme`      | 더 긴 markdown 설명                |
| `version`     | 시맨틱 버전 문자열                    |
| `tags`        | 분류 및 검색을 위한 태그      |

에이전트를 레지스트리에 게시하는 방법은 [에이전트 배포](../../concepts/distribution/index.md)를 참고하세요.

## 재사용 가능한 MCP 서버(`mcps:`)

최상위 `mcps:` 섹션은 에이전트가 `toolsets: [{type: mcp, ref: <name>}]`으로 참조할 수 있는 이름 있는 MCP 서버 구성을 정의합니다. 이렇게 하면 에이전트마다 같은 명령/URL/헤더를 반복하지 않아도 되고 자격 증명을 한곳에 보관할 수 있습니다.

```yaml
mcps:
  github:
    remote:
      url: https://api.githubcopilot.com/mcp
      transport_type: sse
  playwright:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-playwright"]

agents:
  root:
    model: openai/gpt-5
    toolsets:
      - type: mcp
        ref: github        # reuse the definition above
      - type: mcp
        ref: playwright
```

`mcps` 항목은 일반 `type: mcp` 도구 세트가 허용하는 모든 필드(command/args/env, `url`/`transport_type`/`headers`/`oauth`를 포함하는 `remote`, `tools` 필터, `instruction`, `defer` 등)를 허용하며, `type: mcp`는 암시적으로 적용됩니다. 모든 옵션은 [도구 구성](../tools/index.md) 페이지를, 원격 설정은 [원격 MCP 서버](../../features/remote-mcp/index.md) 가이드를 참고하세요.

## 재사용 가능한 도구 세트(`toolsets:`)

최상위 `toolsets:` 맵은 에이전트가 `use_toolsets:`를 통해 이름으로 참조할 수 있는 이름 있는 도구 세트 구성을 정의합니다. 이렇게 하면 여러 에이전트에서 같은 도구 세트 정의를 반복하지 않아도 됩니다. MCP 서버의 `mcps:`, 재사용 가능한 프롬프트 그룹의 `commands:` / `skills:`와 같은 패턴입니다.

MCP나 RAG 정의를 참조하는 도구 세트를 포함하여 모든 도구 세트 타입이 지원됩니다. 공유 도구 세트는 MCP/RAG 처리 단계 전에 확인되므로 `{type: mcp, ref: <name>}` 참조를 포함할 수 있습니다.

```yaml
toolsets:
  fs:               # a named shared toolset
    type: filesystem
  docs:
    type: fetch
    allowed_domains:
      - docker.com

agents:
  root:
    model: openai/gpt-5
    # Pull in shared toolsets by name; inline toolsets come first.
    use_toolsets: [fs, docs]
    toolsets:
      - type: think

  reviewer:
    model: openai/gpt-5
    # Reuse the same filesystem toolset without copying its definition.
    use_toolsets: [fs]
```

에이전트에 직접 나열된 인라인 `toolsets:` 항목은 순서에서 우선하며(먼저 나옴), 참조된 항목과 함께 항상 포함됩니다.

전체 예제는 [`examples/shared-toolsets.yaml`](https://github.com/docker/docker-agent/blob/main/examples/shared-toolsets.yaml)을 참고하세요.

## 재사용 가능한 명령 및 스킬(`commands:` / `skills:`)

최상위 `commands:` 및 `skills:` 섹션은 에이전트가 `use_commands:` / `use_skills:`를 통해 이름으로 가져오는 재사용 가능한 이름 있는 그룹을 정의합니다. 이렇게 하면 에이전트마다 같은 명령 집합이나 스킬 구성을 반복하지 않아도 됩니다. 각 그룹 값은 에이전트 자체의 `commands` / `skills` 필드와 정확히 같은 형식을 사용합니다.

참조된 그룹은 구성을 로드하는 동안 에이전트에 병합됩니다. 이름이 충돌하면 에이전트 자체의 인라인 `commands` / `skills` 항목이 우선합니다.

```yaml
commands:
  ci:                       # a named command group
    deploy: "Deploy the application"
    test: "Run the test suite"
skills:
  base: [local, git]        # a named skill group

agents:
  root:
    model: openai/gpt-5
    use_commands: [ci]        # reuse the "ci" command group
    use_skills: [base]        # reuse the "base" skill group
    commands:
      lint: "Run the linter"  # inline command, merged in (wins on conflict)
  reviewer:
    model: openai/gpt-5
    use_commands: [ci]        # same group, reused without duplication
```

전체 예제는 [`examples/shared-commands-skills.yaml`](https://github.com/docker/docker-agent/blob/main/examples/shared-commands-skills.yaml)을 참고하세요.

## 사용자 지정 공급자 섹션

공유 기본값을 갖춘 재사용 가능한 공급자 구성을 정의합니다. 공급자는 OpenAI 호환 엔드포인트뿐만 아니라 모든 공급자 타입을 감쌀 수 있습니다.

```yaml
providers:
  # OpenAI-compatible custom endpoint
  azure:
    api_type: openai_chatcompletions
    base_url: https://my-resource.openai.azure.com/openai/deployments/gpt-4o
    token_key: AZURE_OPENAI_API_KEY

  # Anthropic with shared model defaults
  team_anthropic:
    provider: anthropic
    token_key: TEAM_ANTHROPIC_KEY
    max_tokens: 32768
    thinking_budget: 16384

models:
  azure_gpt:
    provider: azure
    model: gpt-4o

  claude:
    provider: team_anthropic
    model: claude-sonnet-4-5
    # Inherits max_tokens, thinking_budget from provider

agents:
  root:
    model: claude
```

| 필드                 | 설명                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `provider`            | 기반 공급자 타입: `openai`(기본값), `anthropic`, `google`, `amazon-bedrock` 등 |
| `api_type`            | API 스키마: `openai_chatcompletions`(기본값) 또는 `openai_responses`. OpenAI 전용입니다.        |
| `base_url`            | API 엔드포인트의 기본 URL. OpenAI 호환 공급자에는 필수입니다.                  |
| `token_key`           | API 토큰의 환경 변수 이름                                              |
| `temperature`         | 기본 샘플링 temperature                                                             |
| `max_tokens`          | 기본 최대 응답 토큰 수                                                          |
| `thinking_budget`     | 기본 추론 노력/예산                                                          |
| `task_budget`         | 에이전트 작업의 기본 총 토큰 예산(Anthropic, 현재 Claude Opus 4.7에서 적용됨)  |
| `top_p`               | 기본 top-p 샘플링 매개변수                                                         |
| `frequency_penalty`   | 기본 빈도 페널티                                                                |
| `presence_penalty`    | 기본 존재 페널티                                                                 |
| `parallel_tool_calls` | 병렬 도구 호출을 기본적으로 활성화하거나 비활성화합니다. 생략하면 공급자/API의 기본값이 사용됩니다.              |
| `track_usage`         | 기본적으로 토큰 사용량 추적                                                             |
| `provider_opts`       | 공급자별 옵션                                                                |

자세한 내용은 [공급자 정의](../../providers/custom/index.md)를 참고하세요.

## 재사용 가능한 YAML(앵커 및 별칭)

YAML 앵커(`&name`), 별칭(`*name`), 병합 키(`<<`)는 YAML 사양의 일부이며 Docker Agent의 구성 파서가 지원합니다. 에이전트마다 같은 블록을 복사해서 붙여 넣는 대신, 값을 한 번 선언하고 같은 파일의 다른 곳에서 재사용할 수 있습니다.

이 기능은 위의 이름 기반 재사용 섹션(`mcps:`, `commands:` / `skills:`, `providers:`)을 보완합니다. 지침 문자열이나 에이전트 설정 블록처럼 이러한 섹션이 다루지 않는 항목을 공유하려면 앵커를 사용하세요.

앵커와 별칭을 사용하여 값을 그대로 재사용합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Coordinator.
    instruction: &house_rules |
      You are part of the Acme engineering team.
      Cite the files you looked at and keep changes minimal.
  reviewer:
    model: anthropic/claude-sonnet-4-5
    description: Reviews code changes.
    instruction: *house_rules        # the same instruction, declared once
```

병합 키(`<<`)로 블록을 구성한 다음 개별 필드를 재정의합니다.

```yaml
agents:
  reviewer: &specialist
    model: anthropic/claude-sonnet-4-5
    description: Reviews code changes.
    instruction: |
      You are a meticulous software professional.
    toolsets:
      - type: filesystem
  documenter:
    <<: *specialist                   # inherit model, instruction, toolsets
    description: Writes documentation. # then override one field
```

!!! warning "Warning"

    **앵커를 둘 수 있는 위치**

    앵커는 알려진 섹션 안의 실제 값(예: 위와 같은 실제 에이전트, 모델 또는 MCP 항목)에 있어야 합니다. 파서가 알 수 없는 최상위 키를 거부하므로 `defaults:`나 `prompts:` 같은 별도의 최상위 블록에 앵커를 두면 실패합니다.

!!! warning "Warning"

    **병합된 키 재정의하기**

    `<<` 병합으로 이미 설정된 키를 재정의하는 것은 위에서 보았듯이 `agents:` 섹션에서만 동작합니다. 다른 모든 섹션(`models:`, `mcps:`, `providers:`, `rag:`)은 엄격하게 파싱되며 재정의를 중복 키로 보고합니다. 이러한 섹션에서는 새 필드를 추가하는 용도로만 `<<`를 사용하고, 항목별 재정의가 필요하면 위의 이름 기반 재사용 섹션을 사용하세요.

앵커는 동적 값이나 파일 간 구성이 아니라 단일 파일 안에서의 정적 재사용을 위한 것입니다. 환경별 설정은 로드 시 `${env.VAR}`를 치환하는 [구성 필드의 변수 확장](#variable-expansion-in-config-fields)을 참고하세요. `!include` 같은 템플릿 태그는 처리되지 않습니다. 태그는 무시되고 인수는 일반 문자열로 유지되므로 다른 파일이 로드되지 않습니다. 순환 별칭은 감지되지 않으므로 참조가 순환하지 않도록 하세요.

전체 예제는 [`examples/yaml-anchors.yaml`](https://github.com/docker/docker-agent/blob/main/examples/yaml-anchors.yaml)을 참고하세요.
