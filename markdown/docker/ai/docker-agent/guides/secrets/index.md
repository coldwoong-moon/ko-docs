<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시크릿 관리하기

_Docker Agent에 API 키와 자격 증명을 안전하게 제공하는 방법입니다._

## 개요

Docker Agent가 모델 제공자(OpenAI, Anthropic 등) 및 MCP 도구 서버(GitHub, Slack 등)와 통신하려면 API 키가 필요합니다. `env`, 헤더, URL 같은 에이전트 구성 필드에 시크릿 값을 그대로 넣지 마세요. Docker Agent는 순서대로 확인하는 시크릿 제공자 체인을 통해 런타임에 시크릿을 해석할 수 있습니다(`pkg/environment/default.go` 참고).

| 우선순위 | 제공자 | 설명 |
| --- | --- | --- |
| 1 | [환경 변수](#environment-variables) | `export OPENAI_API_KEY=sk-...` |
| 2 | [Docker Compose 시크릿](#docker-compose-secrets) | `/run/secrets/`의 파일 |
| 3 | [Docker Agent env 파일](#docker-agent-env-file) | `docker agent setup`이 작성하는 `~/.config/cagent/.env` |
| 4 | [ChatGPT 로그인](../../providers/chatgpt/index.md) | `docker agent setup`으로 만든 계정 로그인의 `CHATGPT_OAUTH_TOKEN` |
| 5 | [자격 증명 헬퍼](#credential-helper) | `~/.config/cagent/config.yaml`의 `credential_helper:` 아래에 선언된 사용자 지정 명령 |
| 6 | [Docker Desktop](#docker-desktop) | Docker Desktop 백엔드가 저장한 시크릿(Desktop이 설치되어 있으면 설정 불필요) |

값을 가진 첫 번째 제공자가 우선합니다. 여러 방법을 섞어 사용할 수 있습니다. 예를 들어 한 키에는 환경 변수를, 다른 키에는 Docker Agent env 파일을 사용할 수 있습니다.

!!! note "Note"

    이전 Docker Agent 버전은 macOS Keychain과 `pass` 비밀번호 관리자에서도 시크릿을 읽을 수 있었습니다. 이제 이러한 소스는 조회하지 않으므로, 예를 들어 `docker agent setup`을 다시 실행하여 그곳에 저장된 키를 위의 소스 중 하나로 마이그레이션하세요.

어느 제공자가 값을 반환하든 그 값이 [1Password 시크릿 참조](#1password-references)처럼 보이면(`op://`로 시작) Docker Agent는 모델 제공자나 도구에 넘기기 전에 `op` CLI를 통해 이를 해석합니다.

Docker Agent가 `--sandbox`로 에이전트를 실행하고 Docker AI 게이트웨이가 구성되어 있으면, 샌드박스 프록시가 게이트웨이 요청을 직접 인증합니다. 프록시는 게이트웨이 호스트(docker.com 도메인만 해당)로 가는 HTTPS 요청에 Docker 로그인 토큰을 주입합니다. 토큰은 샌드박스에 들어가지 않으며, 샌드박스 안에서 `DOCKER_TOKEN`은 프록시가 관리하는 자리표시자입니다.

## 환경 변수

가장 간단한 방법입니다. Docker Agent를 실행하기 전에 셸에서 변수를 설정합니다.

```bash
export OPENAI_API_KEY=sk-...
export ANTHROPIC_API_KEY=sk-ant-...
docker agent run agent.yaml
```

제공자별 환경 변수와 인증 방법의 전체 목록은 [제공자 자격 증명](../../providers/overview/index.md#provider-credentials)을 참고하세요.

MCP 도구에는 추가 변수가 필요할 수 있습니다. 예를 들어 GitHub MCP 서버에는 `GITHUB_PERSONAL_ACCESS_TOKEN`이 필요합니다. 이러한 변수는 구성의 `env` 필드를 통해 도구에 전달됩니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: $GITHUB_PERSONAL_ACCESS_TOKEN
```

## Env 파일

편의를 위해 시크릿을 `.env` 파일에 저장하고 `--env-from-file`로 Docker Agent에 전달할 수 있습니다.

```bash
# .env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GITHUB_PERSONAL_ACCESS_TOKEN=ghp_...
```

```bash
docker agent run agent.yaml --env-from-file .env
```

파일 형식은 다음을 지원합니다.

- 한 줄에 하나씩 작성한 `KEY=VALUE` 쌍
- `#`으로 시작하는 주석
- 따옴표로 묶은 값: `KEY="value with spaces"`
- 빈 줄은 무시됨

!!! important "Important"

    시크릿이 버전 관리에 커밋되지 않도록 `.env`를 `.gitignore`에 추가하세요.

## Docker Agent env 파일

`~/.config/cagent/.env`에 있는 `.env` 파일(위와 같은 형식)은 실행할 때마다 자동으로 읽히므로 `--env-from-file` 플래그가 필요 없습니다. env 파일 위치를 선택하면 [`docker agent setup`](../../features/cli/index.md#docker-agent-setup)이 API 키를 이곳에 저장하며, 직접 편집할 수도 있습니다.

```bash
# ~/.config/cagent/.env
OPENAI_API_KEY=sk-...
```

이 파일은 소유자 전용 권한(`0600`)으로 생성되지만, 값은 일반 텍스트로 저장됩니다.

## Docker Compose 시크릿

Docker Compose로 컨테이너에서 Docker Agent를 실행할 때 [Compose 시크릿](../../../../compose/how-tos/use-secrets.md)을 사용하여 자격 증명을 안전하게 주입할 수 있습니다. Compose는 시크릿을 `/run/secrets/` 아래의 파일로 마운트하며, Docker Agent는 이 위치를 자동으로 읽습니다.

### 파일에서 가져오기

각 시크릿을 별도의 파일에 저장한 다음 `compose.yaml`에서 참조합니다.

```bash
echo -n "sk-ant-your-key-here" > .anthropic_api_key
```

```yaml
# compose.yaml
services:
  agent:
    image: docker/docker-agent
    command: run --exec /app/agent.yaml "Hello!"
    secrets:
      - ANTHROPIC_API_KEY
    volumes:
      - ./agent.yaml:/app/agent.yaml:ro

secrets:
  ANTHROPIC_API_KEY:
    file: ./.anthropic_api_key
```

Docker Compose는 이 파일을 `/run/secrets/ANTHROPIC_API_KEY`로 마운트합니다. Docker Agent는 추가 구성 없이 이를 인식합니다.

### 호스트 환경 변수에서 가져오기

CI/CD 파이프라인에서는 시크릿이 환경 변수로 주입되는 경우가 많습니다. Compose는 이를 `/run/secrets/`로 전달할 수 있습니다.

```yaml
secrets:
  ANTHROPIC_API_KEY:
    environment: "ANTHROPIC_API_KEY"
```

### 여러 시크릿

```yaml
services:
  agent:
    image: docker/docker-agent
    command: run --exec /app/agent.yaml "Summarize my GitHub issues"
    secrets:
      - ANTHROPIC_API_KEY
      - GITHUB_PERSONAL_ACCESS_TOKEN
    volumes:
      - ./agent.yaml:/app/agent.yaml:ro

secrets:
  ANTHROPIC_API_KEY:
    file: ./.anthropic_api_key
  GITHUB_PERSONAL_ACCESS_TOKEN:
    file: ./.github_token
```

### 환경 변수 대신 Compose 시크릿을 사용하는 이유

| 항목 | 환경 변수 | Compose 시크릿 |
| --- | --- | --- |
| 저장 | 메모리에 저장, `docker inspect`로 볼 수 있음 | `/run/secrets/` 아래에 tmpfs 파일로 마운트됨 |
| 노출 | 프로세스 목록과 inspect 출력에 표시됨 | `docker inspect`에 노출되지 않음 |
| 적합한 용도 | 개발 | 프로덕션 및 CI/CD |

## 자격 증명 헬퍼

Docker Agent는 사용자 구성에 정의한 외부 자격 증명 헬퍼를 셸 명령으로 실행할 수 있습니다. 조직에 재사용하려는 시크릿 데몬(HashiCorp Vault, 1Password CLI, `bitwarden-cli` 등)이 이미 있을 때 유용합니다.

`~/.config/cagent/config.yaml`에 헬퍼를 선언합니다.

```yaml
# ~/.config/cagent/config.yaml
credential_helper:
  command: op
  args: ["read", "op://Personal/docker-agent"]
```

명령은 변수 이름이 마지막 인수로 추가되어 호출되며, 시크릿 값을 표준 출력으로 출력해야 합니다.

## Docker Desktop

Docker Desktop이 설치된 컴퓨터에서 Docker Agent는 로그인한 Docker 계정에 저장된 시크릿을 Docker Desktop 백엔드에 조회합니다. 이 과정은 추가 구성 없이 투명하게 이루어지며, 로그인한 Docker 사용자가 환경 변수를 설정하지 않고도 제공자 API 키를 얻는 방식입니다.

## Docker 인증

[Docker 모델 게이트웨이](../../configuration/models/index.md)를 통해 모델 트래픽을 라우팅하려면 Docker 토큰이 필요합니다. Docker Desktop은 15분 동안 유효하고 Docker Agent가 갱신할 수 없는 토큰을 제공합니다. 따라서 Desktop이 로그아웃되었거나, 실행 중이 아니거나, 자체 갱신이 멈춰 쓸 수 있는 토큰을 제공하지 못하면, Docker Agent는 `docker login`이 자격 증명 저장소에 남긴 장기 액세스 토큰을 새 Docker 토큰으로 교환합니다. 이는 `docker login` 자체가 수행하는 것과 같은 교환입니다. 그러므로 `docker login`으로 로그인하는 것만으로 충분하며 Docker Desktop은 필요하지 않습니다.

`docker login`이 저장하는 `dckr_…` 시크릿인 Docker 액세스 토큰만 교환하고 계정 비밀번호는 교환하지 않으며, 교환은 HTTPS를 통해 Docker Hub와 이루어집니다. 결과로 받은 Bearer 토큰은 Docker Agent의 캐시 디렉터리 아래 비공개 파일에 캐시되므로, 형제 프로세스가 직접 발급받지 않고 이를 재사용합니다. `docker logout`을 실행하거나 계정을 전환하면 몇 초 안에 이 토큰의 사용이 중단됩니다. 어떤 토큰이 사용 중이고 어디서 왔는지 확인하려면 `docker agent debug auth`를 실행하세요.

이 기능을 끄려면 `DOCKER_AGENT_NO_TOKEN_EXCHANGE=1`을 설정하세요. 그러면 Docker Agent는 Docker Desktop에만 의존합니다.

## 1Password 참조

위의 체인을 통해 해석되는 모든 시크릿 값은 시크릿 값 자체가 아니라 **1Password 시크릿 참조**일 수 있습니다. 값이 `op://`로 시작하면 Docker Agent는 [1Password CLI](https://developer.1password.com/docs/cli/)를 호출하여(`op read <reference>`) 이를 해석하고 그 결과를 사용합니다.

이 방법은 모든 제공자에서 작동하며, 환경 변수나 env 파일에서 가장 흔히 사용합니다.

```bash
export OPENAI_API_KEY="op://Personal/OpenAI/api-key"
docker agent run agent.yaml
```

참조는 `op://<vault>/<item>/<field>` 형식을 따릅니다. 비대화형 읽기가 성공하도록 `op` CLI가 설치되어 있고 로그인되어 있는지(`op signin`) 확인하세요.

!!! warning "Warning"

    **해석에 실패했을 때의 동작**

    값이 `op://`로 시작하지만 `op` CLI가 설치되어 있지 않거나 참조를 읽을 수 없으면(로그인하지 않음, 잘못된 경로, 잠긴 볼트) Docker Agent는 경고를 로그에 기록하고 **빈 값**을 사용합니다. 원시 `op://` 참조를 모델 제공자나 도구에 전달하는 일은 없습니다. 해석된 참조(및 결정적인 실패)는 실행이 끝날 때까지 캐시됩니다. 취소된 조회 같은 일시적인 실패는 캐시되지 않으므로 나중에 다시 시도할 수 있습니다.

## 방법 선택하기

| 방법 | 적합한 용도 | 설정 난이도 |
| --- | --- | --- |
| 환경 변수 | 빠른 로컬 개발, 스크립트 | 낮음 |
| Env 파일 | 팀 프로젝트, 여러 키 | 낮음 |
| Docker Agent env 파일 | 모든 프로젝트에서 사용하는 키, `docker agent setup`이 작성 | 낮음 |
| Docker Compose 시크릿 | 컨테이너화된 배포, CI/CD | 중간 |
| 자격 증명 헬퍼 | 기존 시크릿 데몬(Vault, 1Password CLI 등) 재사용 | 중간 |
| 1Password 참조(`op://`) | 이미 1Password를 사용하는 팀 | 낮음 |

여러 방법을 결합할 수 있습니다. 예를 들어 장기 제공자 키는 Docker Agent env 파일에 저장하고, 프로젝트별 MCP 토큰은 env 파일로 전달할 수 있습니다.

## 시크릿 유출 방지하기

제공자 키는 시크릿 저장소에 있으며 위의 체인을 통해 Docker Agent에 전달됩니다. 에이전트 자체가 키를 입력으로 받는 일은 없습니다. 하지만 사용자가 토큰을 붙여 넣거나, 도구가 키가 포함된 구성 파일을 반환하거나, 대화 기록이 프롬프트에 그대로 들어가는 등 **대화 내용**을 통해 여전히 자격 증명이 유출될 수 있습니다.

시크릿 가리기는 심층 방어 수단으로 기본적으로 활성화됩니다. 끄려면 에이전트에 `redact_secrets: false`를 설정하세요. 아래에 명시된 `true`는 필드를 생략한 것과 같습니다. 이 기능은 다음 항목에서 감지된 시크릿을 제거합니다.

- 나가는 모든 도구 호출의 인수(도구가 보기 전)
- 나가는 모든 채팅 메시지(모델 제공자가 보기 전)
- 모든 도구의 출력(이벤트 소비자, 저장된 세션 파일, `post_tool_use` 훅 입력 또는 다음 LLM 호출에 도달하기 전)

```yaml
agents:
  root:
    model: openai/gpt-5
    description: A helpful assistant
    instruction: You are a helpful assistant.
    redact_secrets: true
    toolsets:
      - type: shell
```

규칙 세트는 GitHub PAT, AWS / GCP / Azure 자격 증명, Stripe / Slack / GitLab / Hugging Face 토큰, JWT, PEM으로 인코딩된 개인 키, Docker Hub PAT 등 많은 항목을 다룹니다. 감지된 각 구간은 리터럴 `[REDACTED]`로 대체됩니다. 전체 내용과 거짓 음성에 관한 중요한 주의 사항은 에이전트 구성 레퍼런스의 [시크릿 가리기](../../configuration/agents/index.md#redacting-secrets) 섹션을 참고하세요.
