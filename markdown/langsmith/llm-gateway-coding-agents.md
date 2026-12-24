<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-coding-agents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 코딩 에이전트 설정하기

LLM 호출을 LLM Gateway를 통해 라우팅하도록 Claude Code, Codex, Gemini CLI, Deep Agents Code를 구성합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

중앙 집중식 비용 제어, 관측 가능성, 감사 기록을 위해 표준 LLM Gateway 엔드포인트를 사용하도록 코딩 에이전트를 구성하세요. 게이트웨이는 각 호출자를 인증하고, 모델 ID에 따라 라우팅하고, 정책을 적용하고, 각 호출을 추적합니다.

## 사전 요구 사항

- 관리자가 필요한 [게이트웨이 설정](llm-gateway-admin-setup.md)을 완료했습니다.
- 워크스페이스 범위의 LangSmith API 키가 있습니다. 키 유형, 권한, 각 클라이언트가 보내는 헤더는 [LLM Gateway에 인증하기](llm-gateway-authentication.md)를 참고하세요.
- 자체 키를 사용하는 모델의 경우 워크스페이스에 해당 제공자 시크릿이 있습니다. [Gateway Credits 모델](llm-gateway-credits.md)에는 제공자 시크릿이 필요하지 않습니다.

클라이언트를 구성하기 전에 LangSmith API 키를 설정하세요.

```bash
export LANGSMITH_API_KEY="lsv2_..._....cbed3e"
```

그런 다음 에이전트를 구성하세요.

- [Claude Code](#claude-code-cli)는 표준 Anthropic Messages 형식을 사용합니다.
- [Codex](#codex-cli)와 [Deep Agents Code](#deep-agents-code)는 표준 OpenAI 호환 형식을 사용합니다.
- [Gemini CLI](#gemini-cli)는 Google의 네이티브 API를 사용하며 [직접 모델 접근](llm-gateway-direct-model-access.md)이 필요합니다.

## Claude Code CLI

Claude Code는 항상 LangSmith API 키로 게이트웨이에 인증합니다. 게이트웨이가 Anthropic에 인증하는 방법은 두 가지를 지원하며, 방법마다 청구 주체가 다릅니다. 구성하기 전에 하나를 선택하세요.

- **워크스페이스 제공자 시크릿**: 조직이 워크스페이스 시크릿에 저장된 제공자 키를 통해 청구와 정책을 관리합니다. 조직에서 관리하는 사용량에는 이 방법을 사용하세요.
- **Claude 구독 OAuth**: Anthropic이 LLM 호출을 워크스페이스 제공자 시크릿 대신 사용자의 개인 Claude Pro 또는 Max 구독에 청구합니다. LangSmith는 여전히 게이트웨이 권한, 속도 제한, 모델 접근, 데이터 정책을 적용하고 각 호출을 추적합니다. 지출 한도는 [기본적으로](llm-gateway-spend-policies.md#count-anthropic-oauth-spend) 적용되지 않습니다. 개발자가 각자 구독을 보유한 경우 이 방법을 사용하세요.

### 워크스페이스 제공자 시크릿 사용하기

`ANTHROPIC_API_KEY`를 LangSmith API 키로 설정하세요. Claude Code는 이 변수를 셸 환경에서 읽거나, `--settings`로 전달한 설정 파일의 `env` 블록에서 읽습니다.

LangSmith 배포가 리전 인스턴스에 있다면 아래 예시의 게이트웨이 호스트 이름을 [리전 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway) 호스트 이름으로 바꾸세요. [셀프 호스팅 설치 환경](llm-gateway-how-it-works.md#use-a-self-hosted-installation)에서는 `https://gateway.smith.langchain.com`을 `https://<your-hostname>/gateway`로 바꾸세요.

#### Anthropic 모델만 사용하기

`ANTHROPIC_BASE_URL`을 Anthropic 형식의 게이트웨이 엔드포인트로 설정하세요. 게이트웨이는 엔드포인트에서 `anthropic/` 제공자 접두사를 추론합니다.

=== "설정 파일(권장)"

    `--settings` 파일에 선언한 변수는 셸에 이미 내보낸 값보다 우선합니다. 따라서 게이트웨이 URL과 API 키는 환경에 이미 설정되어 있을 수 있는(예를 들어 전역 셸 프로필이나 다른 도구에서 설정한) 모든 `ANTHROPIC_*` 값을 확실히 재정의합니다.

    ```bash
    touch ~/.claude/langsmith_gateway.settings.json
    echo '{"env": {"ANTHROPIC_BASE_URL": "https://gateway.smith.langchain.com/anthropic/","ANTHROPIC_API_KEY": "YOUR_LANGSMITH_KEY_HERE"}}' > ~/.claude/langsmith_gateway.settings.json
    claude --settings ~/.claude/langsmith_gateway.settings.json
    ```

    `YOUR_LANGSMITH_KEY_HERE`를 LangSmith API 키로 바꾸세요.

=== "환경 변수"

    ```bash
    export ANTHROPIC_BASE_URL="https://gateway.smith.langchain.com/anthropic/"
    export ANTHROPIC_API_KEY="$LANGSMITH_API_KEY"

    claude
    ```

#### 모델 등급을 여러 제공자로 라우팅하기

`ANTHROPIC_BASE_URL`을 게이트웨이 루트로 설정한 다음, 각 Claude 모델 등급을 제공자 접두사가 붙은 게이트웨이 모델 ID에 매핑하세요.

=== "설정 파일(권장)"

    `--settings` 파일에 선언한 변수는 셸에 이미 내보낸 값보다 우선합니다. 따라서 게이트웨이 URL, API 키, 모델 매핑은 환경에 있는 모든 `ANTHROPIC_*` 값을 확실히 재정의합니다.

    ```bash
    touch ~/.claude/langsmith_gateway.settings.json
    echo '{"env": {"ANTHROPIC_BASE_URL": "https://gateway.smith.langchain.com","ANTHROPIC_API_KEY": "YOUR_LANGSMITH_KEY_HERE","ANTHROPIC_DEFAULT_OPUS_MODEL": "anthropic/claude-opus-5","ANTHROPIC_DEFAULT_SONNET_MODEL": "openai/gpt-5.6-terra","ANTHROPIC_DEFAULT_HAIKU_MODEL": "fireworks/accounts/fireworks/models/glm-5p2"}}' > ~/.claude/langsmith_gateway.settings.json
    claude --settings ~/.claude/langsmith_gateway.settings.json
    ```

    `YOUR_LANGSMITH_KEY_HERE`를 LangSmith API 키로 바꾸세요.

=== "환경 변수"

    ```bash
    export ANTHROPIC_BASE_URL="https://gateway.smith.langchain.com"
    export ANTHROPIC_API_KEY="$LANGSMITH_API_KEY"
    export ANTHROPIC_DEFAULT_OPUS_MODEL="anthropic/claude-opus-5"
    export ANTHROPIC_DEFAULT_SONNET_MODEL="openai/gpt-5.6-terra"
    export ANTHROPIC_DEFAULT_HAIKU_MODEL="fireworks/accounts/fireworks/models/glm-5p2"

    claude
    ```

모델 ID는 예시입니다. 각 등급을 워크스페이스 시크릿에 구성되어 있거나 [Gateway Credits](llm-gateway-credits.md)로 사용할 수 있는 아무 모델에나 매핑하세요. 제공자 간 요청 변환은 게이트웨이가 처리합니다. 자세한 내용은 [API 형식](llm-gateway-api-formats.md#understand-translation-behavior)을 참고하세요.

!!! warning

    Claude Code는 기본적으로 [도구 검색](https://code.claude.com/docs/en/agent-sdk/tool-search)을 사용하는데, 게이트웨이는 도구 검색을 Chat Completions 형식으로 변환할 수 없습니다. Google Gemini 모델이나 OpenAI 호환 [사용자 지정 구성](llm-gateway-model-configurations.md)처럼 게이트웨이가 Chat Completions로만 도달하는 모델에 매핑된 등급은, 게이트웨이가 제공자를 호출하기 전에 `deferred tools, tool search`를 언급하는 `400` 오류로 실패합니다.

    오류를 피하려면 다음 중 하나를 수행하세요.

    - 게이트웨이가 Messages 또는 Responses 형식으로 도달하는 Anthropic, OpenAI, Fireworks의 모델에 등급을 매핑합니다.
    - Anthropic 호환 구성을 사용하거나, Responses API로 설정된 OpenAI 호환 구성을 사용합니다.
    - 설정 파일이나 환경에 `ENABLE_TOOL_SEARCH=false`를 설정합니다. 그러면 Claude Code가 매 턴 모든 도구 정의를 컨텍스트에 불러오므로 입력 토큰을 더 많이 사용합니다.

<a id="use-claude-subscription-oauth"></a>

### Claude 구독 OAuth 사용하기

!!! note

    Claude 구독 OAuth에는 활성 상태의 Claude Pro 또는 Max 구독이 필요합니다. 워크스페이스 Anthropic API 키를 사용한다면 대신 [워크스페이스 제공자 시크릿](#use-a-workspace-provider-secret) 방법을 사용하세요.

Claude Pro 및 Max 사용자는 저장된 Anthropic OAuth 자격 증명을 게이트웨이를 통해 보낼 수 있습니다. 이 모드에서는 워크스페이스 제공자 시크릿에 `ANTHROPIC_API_KEY`가 필요하지 않습니다.

구독으로 Claude Code에 로그인한 다음 게이트웨이를 구성하세요.

=== "설정 파일(권장)"

    `--settings` 파일에 선언한 변수는 셸에 이미 내보낸 값보다 우선합니다. 따라서 게이트웨이 URL과 사용자 지정 헤더는 환경에 있는 모든 `ANTHROPIC_*` 값을 확실히 재정의합니다. 설정 파일을 사용하면 LangSmith API 키가 셸 기록과 닷파일에 남지도 않습니다.

    ```bash
    touch ~/.claude/langsmith_gateway.settings.json
    echo '{"env": {"ANTHROPIC_BASE_URL": "https://gateway.smith.langchain.com/anthropic","ANTHROPIC_CUSTOM_HEADERS": "X-Api-Key: YOUR_LANGSMITH_KEY_HERE"}}' > ~/.claude/langsmith_gateway.settings.json
    claude --settings ~/.claude/langsmith_gateway.settings.json
    ```

    `YOUR_LANGSMITH_KEY_HERE`를 LangSmith API 키로 바꾸세요.

=== "환경 변수"

    ```bash
    export ANTHROPIC_BASE_URL="https://gateway.smith.langchain.com/anthropic"
    export ANTHROPIC_CUSTOM_HEADERS="X-Api-Key: $LANGSMITH_API_KEY"

    claude
    ```

    `ANTHROPIC_CUSTOM_HEADERS` 값은 시크릿으로 취급하세요. 이 값에는 LangSmith API 키가 포함되어 있으므로 셸 기록, 닷파일, 공유 구성에 남기지 마세요.

Claude Code는 저장된 로그인의 OAuth 자격 증명을 사용하고 갱신하며, 여기에는 `anthropic-beta` 헤더의 필수 OAuth 기능(capability)도 포함됩니다.

LangSmith API 키는 게이트웨이 요청을 인증하며, 게이트웨이 권한과 속도 제한, 모델 접근, 데이터 정책의 적용을 계속 받습니다. 게이트웨이는 OAuth 베어러를 Anthropic에 전달하므로, Anthropic은 호출을 워크스페이스 제공자 시크릿 대신 사용자의 Claude 구독에 청구합니다. 사용량 기반으로 청구되는 구독의 경우 관리자가 [Anthropic OAuth 지출 추적을 활성화](llm-gateway-spend-policies.md#count-anthropic-oauth-spend)할 수 있습니다. 호출이 게이트웨이를 통해 라우팅되는지 확인하려면 [설정 확인하기](#verify-the-setup)에 설명된 대로 `gateway` 추적 프로젝트에 트레이스가 나타나는지 확인하세요.

!!! warning

    이 모드에서는 `ANTHROPIC_AUTH_TOKEN`과 `ANTHROPIC_API_KEY`를 설정하지 않은 상태로 두세요. 두 변수 중 어느 것이든 저장된 구독 로그인보다 우선합니다.

!!! warning

    게이트웨이를 구성하면 Claude Desktop 플러그인이 동작하지 않습니다.

## Codex CLI

Codex는 Responses API를 사용합니다. 표준 엔드포인트를 통해 Gateway Credits로 호스팅 Kimi K3 모델을 호출하려면 `~/.codex/config.toml`에 다음을 추가하세요.

```toml
model = "moonshotai/kimi-k3"
model_provider = "langsmith-gateway"

[model_providers.langsmith-gateway]
name = "LangSmith Gateway"
base_url = "https://gateway.smith.langchain.com/v1"
env_key = "LANGSMITH_API_KEY"
wire_api = "responses"
supports_websockets = false
```

그런 다음 실행하세요.

```bash
codex
```

대신 자체 키를 사용하는 모델을 쓰려면 `model`을 `openai/gpt-5.4-mini`처럼 제공자 접두사가 붙은 ID로 바꾸세요.

!!! warning

    게이트웨이를 구성하면 Codex Desktop 플러그인이 동작하지 않습니다. TOML 구성이 인증을 강제로 게이트웨이를 거치게 하므로 OpenAI가 더 이상 플러그인 인증을 직접 처리하지 않습니다.

## Gemini CLI

Gemini CLI는 Google의 네이티브 Generate Content 요청을 보내는데, 표준 엔드포인트는 이 요청을 제공하지 않습니다. [직접 모델 접근](llm-gateway-direct-model-access.md#configure-provider-sdks)에 따라 `/gemini` 라우트를 구성한 다음 실행하세요.

```bash
gemini
```

## Deep Agents Code

표준 엔드포인트와 함께 OpenAI 호환 클라이언트를 사용한 다음, `openai` 통합을 통해 호스팅 모델 슬러그를 전달하세요.

```bash
export OPENAI_BASE_URL="https://gateway.smith.langchain.com/v1"
export OPENAI_API_KEY="$LANGSMITH_API_KEY"

dcode --model openai:moonshotai/kimi-k3
```

자체 키를 사용하는 모델을 쓰려면 표준 기본 URL을 유지하고 `openai:` 뒤에 제공자 접두사가 붙은 모델을 전달하세요(예: `openai:anthropic/claude-opus-5`). 제공자 네이티브 통합과 모델 ID는 [직접 모델 접근](llm-gateway-direct-model-access.md#configure-langchain-and-deep-agents)을 참고하세요.

## 전사 배포

모든 개발자에게 게이트웨이를 배포하는 조직은 모바일 기기 관리나 공유 셸 프로필을 통해 구성을 배포하세요. 다음을 배포합니다.

1. 각 클라이언트의 표준 게이트웨이 기본 URL.
1. 정책의 세분화 수준에 따라 사용자별 또는 비용 센터별 워크스페이스 범위 [LangSmith API 키](llm-gateway-authentication.md#choose-a-key-type).
1. 각 코딩 에이전트에 승인된 모델 ID.
1. 조직에서 Codex를 사용한다면 Codex `config.toml`.

제공자 API 키는 LangSmith 워크스페이스 시크릿에 중앙 집중식으로 유지됩니다.

## 호출을 대화 스레드로 그룹화하기

게이트웨이는 인식된 코딩 에이전트 세션 헤더를 LangSmith `thread_id` 메타데이터에 매핑합니다. ID가 같은 호출은 추적 프로젝트 안에서 같은 대화 스레드에 속합니다.

헤더 감지는 모든 제공자, 요청 경로, API 형식에서 동작합니다. 게이트웨이는 다음 헤더를 순서대로 확인합니다.

1. `X-Claude-Code-Session-Id`
1. `X-Deepseek-Harness-Session-Id`
1. `thread-id`
1. `thread_id`
1. `session-id`
1. `session_id`

게이트웨이는 공백을 잘라 내고, 빈 값을 건너뛰고, 비어 있지 않은 첫 번째 헤더 값을 사용합니다.

ID를 제공하는 헤더가 없으면 게이트웨이는 Chat Completions 또는 Responses 요청의 본문에서 ID를 읽을 수 있습니다. 문자열이거나 객체의 `id`인 `conversation` 필드를 사용하고, 없으면 `prompt_cache_key`를 사용합니다. 게이트웨이는 가드 정책 같은 다른 이유로 요청 본문을 이미 불러오는 경우에만 이 필드를 읽습니다. 스레드를 일관되게 구성하려면 헤더를 보내세요.

스레드 ID를 명시적으로 설정하려면 `X-Gateway-Thread-Id`를 보내거나 `X-Gateway-Metadata`의 JSON 객체에 `thread_id`를 설정하세요. 비어 있지 않은 명시적 값은 자동 감지를 재정의합니다. 두 메타데이터 헤더가 모두 스레드 ID를 지정하면 `X-Gateway-Metadata`가 우선합니다.

게이트웨이가 명시적 ID, 인식된 세션 헤더, 본문 필드를 모두 찾지 못하면 `thread_id` 메타데이터를 추가하지 않습니다.

## 설정 확인하기

코딩 에이전트를 구성한 후 테스트 호출을 하고 다음을 확인하세요.

1. 호출이 성공하고 에이전트가 응답을 받습니다.
1. LangSmith 워크스페이스의 `gateway` 추적 프로젝트에 트레이스가 나타납니다.

호출이 `401` 또는 `403`으로 실패하면 [인증 오류 해결하기](llm-gateway-authentication.md#fix-authentication-errors)를 참고하세요. 자체 키를 사용하는 호출이 제공자 키 누락을 언급하는 `424`로 실패하면 워크스페이스 관리자에게 제공자의 키를 워크스페이스 시크릿에 추가해 달라고 요청하세요. 자세한 내용은 [제공자 자격 증명 오류 해결하기](llm-gateway-provider-authentication.md#fix-provider-credential-errors)를 참고하세요.

## 함께 보기

- [Gateway Credits](llm-gateway-credits.md): 제공자 시크릿 없이 호스팅 모델을 호출합니다.
- [직접 모델 접근](llm-gateway-direct-model-access.md): 제공자 네이티브 라우트가 필요한 코딩 에이전트를 위해 해당 라우트를 구성합니다.
- [지출 정책](llm-gateway-spend-policies.md): 개발자의 LLM 사용량에 비용 한도를 설정합니다.
- [LLM Gateway 트레이스 보기](llm-gateway-traces.md): 게이트웨이 트레이스가 나타나는 위치를 알아봅니다.
