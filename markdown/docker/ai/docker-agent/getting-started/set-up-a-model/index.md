<!-- 원문: https://docs.docker.com/ai/docker-agent/getting-started/set-up-a-model/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 설정하기

*대부분의 에이전트에는 사고에 사용할 모델이 필요합니다. 내장 클라우드 공급자에 연결하거나, Docker Model Runner로 모델을 로컬에서 실행하거나, 사용자 지정 OpenAI 호환 엔드포인트를 등록할 수 있습니다. 이 페이지에서는 각 경로를 처음부터 끝까지 안내합니다. 또한 예외도 다룹니다. Claude 구독으로 Claude Code CLI에 작업을 위임하는 에이전트에는 모델이 전혀 필요하지 않습니다.*

## 경로 선택하기

|               | 내장 클라우드 공급자(경로 A)                 | 로컬 모델(경로 B)                     |
| ------------- | ------------------------------------------------ | ---------------------------------------- |
| 필요한 것      | 계정과 자격 증명(보통 API 키) | Model Runner가 활성화된 Docker Desktop |
| 비용          | 토큰당 지불                                    | 모델을 다운로드한 후에는 무료        |
| 데이터     | 공급자에게 전송됨                             | 머신을 벗어나지 않음                |
| 모델 품질 | 프런티어 모델(Claude, GPT-5, Gemini)          | 하드웨어에 맞는 크기의 오픈 모델       |

둘 다 설정할 수 있습니다. 모델 이름을 지정하지 않으면 Docker Agent의 `auto` 선택이 자격 증명이 구성된 첫 번째 클라우드 공급자를 고르고, 없으면 로컬에 풀한 Docker Model Runner 모델로 대체합니다.

나머지 경우는 다른 두 경로로 처리합니다. 모델이 자체 OpenAI 호환 엔드포인트(vLLM, LiteLLM, 기업 게이트웨이) 뒤에 있다면 기본 URL을 사용하여 [사용자 지정 엔드포인트](#path-c-custom-openai-compatible-endpoint)로 등록합니다(경로 C). **Claude 구독**이 있다면 [Claude Code 하네스](#path-d-claude-code-harness-claude-subscription)(경로 D)가 공식 `claude` CLI를 에이전트로 실행하며, API 키나 로컬 모델이 필요하지 않습니다.

!!! tip "Tip"

    **마법사를 선호하나요?**

    `docker agent setup`은 같은 선택 과정을 대화형으로 안내합니다. 내장 공급자를 골라 자격 증명을 저장하거나, Docker Model Runner를 확인하고 로컬 모델을 풀하거나, 사용자 지정 OpenAI 호환 엔드포인트를 등록하거나, Claude Code 하네스를 설정할 수 있습니다. 이 페이지는 수동으로 설정하는 방법입니다. [CLI 레퍼런스](../../features/cli/index.md#docker-agent-setup)를 참고하세요.

## 경로 A: 내장 클라우드 공급자

Docker Agent는 Anthropic, OpenAI, Google Gemini, Groq, Hugging Face, AWS Bedrock, GitHub Copilot 등 많은 클라우드 공급자를 기본으로 지원합니다. 사용자 지정 공급자를 등록하는 대신 이름으로 선택하면 됩니다. `docker agent setup`이 나열하는 공급자(Groq와 Hugging Face 포함)에는 엔드포인트가 미리 정의되어 있으므로 공급자의 자격 증명만 설정하면 충분합니다. 다른 일부 내장 별칭에는 수동 구성이 필요합니다. 예를 들어 Azure OpenAI는 리소스 엔드포인트를 `base_url`로 지정해야 합니다. 자격 증명은 보통 API 키이지만 항상 그런 것은 아닙니다. Hugging Face는 `HF_TOKEN` 토큰을, GitHub Copilot은 `GITHUB_TOKEN`을, AWS Bedrock은 AWS 자격 증명을 사용하며, `chatgpt`는 `docker agent setup`을 통해 브라우저에서 ChatGPT 계정으로 로그인하므로 붙여 넣을 키가 없습니다. 아래 단계는 대부분의 공급자가 따르는 API 키 흐름을 보여 줍니다.

### 1. API 키 받기

공급자의 콘솔에서 키를 만듭니다.

| 공급자      | 환경 변수 | 키를 받는 곳                                                        |
| ------------- | -------------------- | ------------------------------------------------------------------- |
| Anthropic     | `ANTHROPIC_API_KEY`  | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| OpenAI        | `OPENAI_API_KEY`     | [platform.openai.com](https://platform.openai.com/api-keys)          |
| Google Gemini | `GOOGLE_API_KEY`     | [aistudio.google.com](https://aistudio.google.com/apikey)            |

API 키를 사용하는 다른 모든 공급자도 같은 방식으로 동작합니다. 전체 목록, 각 공급자의 자격 증명 변수, 위에서 언급한 예외는 [모델 공급자](../../providers/overview/index.md)를 참고하세요.

### 2. 키 저장하기

가장 빠른 방법은 셸에서 환경 변수를 사용하는 것입니다.

```bash
$ export ANTHROPIC_API_KEY=sk-ant-...
```

이 설정은 현재 셸 세션 동안만 유지됩니다. 키를 한 번만 설정하려면 다른 내장 시크릿 소스를 사용합니다.

```bash
# Env file, passed at run time
$ echo 'ANTHROPIC_API_KEY=sk-ant-...' > .env
$ docker agent run --env-from-file .env

# Docker Agent env file, read automatically on every run
# (`docker agent setup` writes it for you with owner-only permissions)
$ echo 'ANTHROPIC_API_KEY=sk-ant-...' >> ~/.config/cagent/.env
$ chmod 600 ~/.config/cagent/.env
```

항목 이름은 공급자가 요구하는 환경 변수와 일치해야 합니다. [시크릿 관리하기](../../guides/secrets/index.md)에서 모든 소스(Docker Compose 시크릿, 자격 증명 도우미, 1Password 참조)와 확인 순서를 다룹니다.

!!! important "Important"

    키를 `agent.yaml`에 넣지 마세요. env 파일을 사용하는 경우 `.gitignore`에 추가하세요.

### 3. 확인하기

`docker agent doctor`는 키가 인식되는지와 키의 출처를 보여 줍니다.

```bash
$ docker agent doctor
```

```text
User configuration
  ~/.config/cagent/config.yaml: ok

Model provider credentials
  PROVIDER    STATUS    CREDENTIAL          SOURCE
  anthropic   found     ANTHROPIC_API_KEY   environment
  openai      not set   OPENAI_API_KEY      -
  ...

Docker Model Runner
  Status: not installed (https://docs.docker.com/ai/model-runner/get-started/)

Model auto-selection
  auto -> anthropic/claude-sonnet-5

No issues found.
```

### 4. 실행하기

```bash
$ docker agent run
```

구성 파일이 없으면 기본 에이전트가 구성된 공급자를 선택합니다. 모델 이름을 명시적으로 지정하려면 `--model` 또는 구성의 `model` 필드를 사용합니다.

```bash
$ docker agent run --model anthropic/claude-sonnet-4-5
```

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: A helpful coding assistant
    instruction: You are an expert software developer.
```

## 경로 B: 로컬 모델(Docker Model Runner)

Docker Model Runner(DMR)는 자신의 머신에서 오픈 모델을 실행합니다. API 키가 필요 없고, 토큰당 비용이 없으며, 프롬프트가 컴퓨터를 벗어나지 않습니다.

### 1. Docker Model Runner 설치하기

Model Runner는 [Docker Desktop](https://www.docker.com/products/docker-desktop/)에 포함되어 있으며(**Settings > AI**에서 활성화), Docker Engine에서도 사용할 수 있습니다. 응답하는지 확인합니다.

```bash
$ docker model status
```

명령이 없거나 실패하면 [Model Runner 시작 가이드](../../../model-runner/get-started.md)를 따르세요.

### 2. 모델 풀하기

```bash
$ docker model pull ai/qwen3
```

`ai/qwen3`은 Docker Agent가 기본으로 사용하는 모델이지만, [Docker Hub `ai` 카탈로그](https://hub.docker.com/u/ai)의 어떤 모델이든 사용할 수 있습니다. 머신의 메모리에 맞는 크기의 모델을 고르세요. 로컬에 있는 모델을 나열합니다.

```bash
$ docker model ls
```

### 3. 확인하기

```bash
$ docker agent doctor
```

```text
User configuration
  ~/.config/cagent/config.yaml: ok

Model provider credentials
  PROVIDER    STATUS    CREDENTIAL          SOURCE
  anthropic   not set   ANTHROPIC_API_KEY   -
  ...

Docker Model Runner
  Status: reachable, 1 model(s) pulled:
    - ai/qwen3:latest

Model auto-selection
  auto -> dmr/ai/qwen3:latest

No issues found.
```

### 4. 실행하기

```bash
$ docker agent run --model dmr/ai/qwen3
```

또는 구성에서 지정합니다.

```yaml
agents:
  root:
    model: dmr/ai/qwen3
    description: A local assistant
    instruction: You are a helpful assistant.
```

클라우드 키가 구성되어 있지 않으면 인수 없는 `docker agent run`이 풀한 로컬 모델을 자동으로 선택하므로, `docker model pull` 이후에는 플래그 없이 실행할 수 있습니다. 컨텍스트 크기, 런타임 플래그, 기타 조정 옵션은 [Docker Model Runner 공급자 페이지](../../providers/dmr/index.md)에서 다룹니다.

## 경로 C: 사용자 지정 OpenAI 호환 엔드포인트

모델을 자체 엔드포인트(vLLM, LiteLLM, 기업 게이트웨이, API 프록시)에서 제공한다면 사용자 지정 공급자로 등록합니다. 기본 URL, API 형식, 그리고 API 키가 필요한 경우 이를 담은 환경 변수를 지정합니다. Groq나 Hugging Face 같은 내장 공급자에는 이 과정이 필요하지 않습니다. 대신 [경로 A](#path-a-built-in-cloud-provider)를 사용하여 자격 증명을 설정하세요.

대화형 마법사를 사용하는 것이 가장 빠릅니다.

```bash
$ docker agent setup   # pick "Custom OpenAI-compatible endpoint"
```

또는 사용자 구성(`~/.config/cagent/config.yaml`)에 공급자를 한 번 정의합니다.

```yaml
providers:
  myprovider:
    base_url: https://llm.corp.example.com/v1
    api_type: openai_chatcompletions
    token_key: MYPROVIDER_API_KEY
```

그러면 해당 공급자의 모델을 모든 명령에서 사용할 수 있습니다.

```bash
$ docker agent models --provider myprovider
$ docker agent run --model myprovider/<model>
```

에이전트 파일별 공급자와 게이트웨이 동작을 포함한 전체 레퍼런스는 [공급자 정의](../../providers/custom/index.md#global-providers-user-configuration)를 참고하세요.

## 경로 D: Claude Code 하네스(Claude 구독)

이미 Claude 구독료를 내고 있다면 에이전트가 모델 API를 호출하는 대신 공식 Claude Code CLI에 작업을 위임할 수 있습니다. 이 방식은 **공급자 API 액세스가 아니라 외부 CLI**입니다. Docker Agent가 실행한 `claude`는 자체 구독 로그인으로 인증합니다. `ANTHROPIC_API_KEY`도 Docker Model Runner도 필요 없으며, 토큰이 Docker Agent를 거치지 않습니다.

### 1. 설치 및 로그인

[Claude Code](https://docs.anthropic.com/en/docs/claude-code)를 설치한 다음 **`docker agent`를 실행하는 것과 같은 OS 사용자 및 환경에서** 로그인합니다.

```bash
$ claude auth login --claudeai   # interactive, opens a browser
$ claude auth status --text      # verify
```

### 2. 하네스 에이전트 만들기

`docker agent setup`("Claude Code harness" 선택)이 이 파일을 생성해 주며, 직접 작성할 수도 있습니다.

```yaml
# claude-code-agent.yaml
agents:
  root:
    description: Claude Code running on your Claude subscription
    harness:
      type: claude-code
      effort: medium # low | medium | high | xhigh | max; omit for the Claude Code default
```

### 3. 확인 및 실행

```bash
$ docker agent doctor claude-code-agent.yaml   # checks the CLI is installed and logged in
$ docker agent run claude-code-agent.yaml
```

하네스는 CLI를 비대화형으로 실행하고 Claude Code의 권한 프롬프트를 우회하므로 신뢰하는 저장소에서 사용하세요. 보안 참고 사항과 전체 필드 레퍼런스는 [코딩 하네스](../../features/harnesses/index.md)를 참고하세요.

## 언제든지 설정 점검하기

`docker agent doctor`는 어떤 공급자에 자격 증명이 있는지(그리고 어느 소스에서 왔는지), Docker Model Runner에 연결할 수 있는지와 어떤 모델을 풀했는지, `auto`가 어떤 모델을 선택할지 보고합니다. 시크릿 값은 절대 출력하지 않습니다.

```bash
$ docker agent doctor                     # credential, DMR, and auto-selection state
$ docker agent doctor ./agent.yaml        # also check that file's requirements
```

실행을 막을 만한 문제가 있으면 0이 아닌 코드로 종료되므로 CI 사전 점검으로 사용할 수 있습니다. [CLI 레퍼런스](../../features/cli/index.md#docker-agent-doctor)를 참고하세요.

## 다음 단계는 무엇인가요?

- [**빠른 시작**](../quickstart/index.md): 이제 모델을 사용할 수 있으니 첫 번째 에이전트를 실행합니다.
- [**모델**](../../concepts/models/index.md): 인라인 모델과 이름 있는 모델, 폴백, `auto` 선택을 설명합니다.
- [**시크릿 관리하기**](../../guides/secrets/index.md): 자격 증명을 저장하는 모든 방법을 비교합니다.
- [**문제 해결**](../../guides/troubleshooting/index.md#missing-credentials-or-model-errors): "no model available" 및 자격 증명 오류를 해석합니다.
