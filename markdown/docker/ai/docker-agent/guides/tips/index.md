<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/tips/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 팁 및 모범 사례

_효과적이고 효율적이며 안전한 에이전트를 빌드하기 위한 전문가 지침입니다._

## 구성 팁

### 빠르게 시작하기 위한 자동 모드

구성 파일이 없나요? Docker Agent는 사용할 수 있는 API 키를 자동으로 감지하고 적절한 모델을 사용할 수 있습니다.

```bash
# Automatically uses the best available provider
$ docker agent run

```

`docker agent doctor`를 사용하면 사용할 수 있는 자격 증명과 로컬 모델 중에서 `auto`가 어떤 제공자를 선택하는지 확인할 수 있습니다.

특수한 `auto` 모델 값은 구성에서도 작동합니다.

```yaml
agents:
  root:
    model: auto # Uses best available provider
    description: Adaptive assistant
    instruction: You are a helpful assistant.
```

### 환경 변수 보간

명령은 환경 변수에 JavaScript 템플릿 리터럴 구문을 지원합니다.

```yaml
agents:
  root:
    model: openai/gpt-4o
    description: Deployment assistant
    instruction: You help with deployments.
    commands:
      # Simple variable
      greet: "Hello ${env.USER}!"

      # With default value
      deploy: "Deploy to ${env.ENV || 'staging'}"

      # Multiple variables
      release: "Release ${env.PROJECT} v${env.VERSION || '1.0.0'}"
```

### 모델 별칭 자동 고정

Docker Agent는 모델 별칭을 고정된 최신 버전으로 자동 해석합니다. 이를 통해 재현 가능한 동작이 보장됩니다.

```yaml
# You write:
model: anthropic/claude-sonnet-4-5

# docker-agent resolves to:
# anthropic/claude-sonnet-4-5-20250929 (or latest available)
```

특정 버전을 사용하려면 구성에 명시적으로 지정하세요.

## 성능 팁

### 더 빠른 시작을 위해 도구 지연하기

큰 MCP 도구 세트는 에이전트 시작을 느리게 할 수 있습니다. `defer`를 사용하여 필요할 때 도구를 불러오세요.

```yaml
agents:
  root:
    model: openai/gpt-4o
    description: Multi-tool assistant
    instruction: You have many tools available.
    toolsets:
      - type: mcp
        ref: docker:github-official
        defer: true
      - type: mcp
        ref: docker:slack
        defer: true
      - type: mcp
        ref: docker:linear
        defer: true
```

또는 도구 세트 안의 특정 도구만 지연 로드할 수도 있습니다.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    defer:
      - "list_issues"
      - "search_repos"
  - type: mcp
    ref: docker:slack
    defer:
      - "list_channels"
```

### MCP 도구 필터링하기

많은 MCP 서버가 수십 개의 도구를 노출합니다. 필요한 것만 필터링하세요.

```yaml
toolsets:
  - type: mcp
    ref: docker:github-official
    # Only expose these specific tools
    tools:
      - list_issues
      - create_issue
      - get_pull_request
      - create_pull_request
```

도구가 적을수록 도구 선택이 빨라지고 모델이 덜 혼동합니다.

### max_iterations 설정하기

강력한 도구를 가진 에이전트에는 무한 루프를 방지하기 위해 항상 `max_iterations`를 설정하세요.

```yaml
agents:
  developer:
    model: anthropic/claude-sonnet-4-5
    description: Development assistant
    instruction: You are a developer.
    max_iterations: 30 # Reasonable limit for development tasks
    toolsets:
      - type: filesystem
      - type: shell
```

일반적인 값은 개발 에이전트의 경우 20~30, 단순한 작업의 경우 10~15입니다.

## 안정성 팁

### 폴백 모델 사용하기

제공자 장애나 속도 제한에 대비한 복원력을 위해 폴백 모델을 구성하세요.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Reliable assistant
    instruction: You are a helpful assistant.
    fallback:
      models:
        # Different provider for resilience
        - openai/gpt-4o
        # Cheaper model as last resort
        - openai/gpt-4o-mini
      retries: 2 # Retry 5xx errors twice
      cooldown: 1m # Stick with fallback for 1 min after rate limit
```

**폴백 체인 모범 사례:**

- 진정한 이중화를 위해 서로 다른 제공자를 사용합니다.
- 선호도 순으로 정렬합니다(가장 좋은 것부터).
- 마지막 수단으로 더 저렴하거나 빠른 모델을 포함합니다.

### 추론 모델이 아닌 경우 think 도구 사용하기

`think` 도구는 내장 thinking 기능이 없는 모델에 추론용 스크래치패드를 제공합니다.

```yaml
toolsets:
  - type: think # Useful for models without native reasoning
```

에이전트는 이를 계획과 의사 결정을 위한 스크래치패드로 사용합니다. 모델이 이미 [thinking 예산](../../configuration/models/index.md#thinking-budget)을 지원한다면(예: 확장 thinking을 사용하는 Claude, OpenAI o 시리즈, thinking이 활성화된 Gemini) 모델이 내부적으로 추론할 수 있으므로 이 도구가 필요하지 않습니다.

## 보안 팁

### --yolo 모드를 신중하게 사용하기

`--yolo` 플래그는 모든 도구 호출을 확인 없이 자동 승인합니다.

```bash
# Auto-approve everything (use with caution!)
$ docker agent run agent.yaml --yolo
```

**적절한 경우:**

- 입력이 통제되는 CI/CD 파이프라인
- 자동화된 테스트
- 안전한 읽기 전용 도구만 있는 에이전트

**피해야 하는 경우:**

- 테스트하지 않은 프롬프트를 사용하는 대화형 세션
- 셸 또는 파일 시스템 쓰기 액세스 권한이 있는 에이전트
- 검토하지 않은 작업이 피해를 줄 수 있는 모든 상황

### 권한과 샌드박스 결합하기

심층 방어를 위해 권한과 [샌드박스 모드](../../configuration/sandbox/index.md)를 함께 사용하세요.

```yaml
agents:
  secure_dev:
    model: anthropic/claude-sonnet-4-5
    description: Secure development assistant
    instruction: You are a secure coding assistant.
    toolsets:
      - type: filesystem
      - type: shell

permissions:
  allow:
    - "read_*"
    - "shell:cmd=go*"
    - "shell:cmd=npm*"
  deny:
    - "shell:cmd=sudo*"
    - "shell:cmd=rm*-rf*"
```

```bash
# Run with sandbox enabled
docker-agent run --sandbox agent.yaml
```

### 전역 권한 가드레일 설정하기

사용자 구성에서 [전역 권한](../../configuration/permissions/index.md#global-permissions)을 사용하여 모든 에이전트에 안전 규칙을 강제하세요.

```yaml
# ~/.config/cagent/config.yaml
settings:
  permissions:
    deny:
      - "shell:cmd=sudo*"
      - "shell:cmd=rm*-rf*"
      - "shell:cmd=git push --force*"
    allow:
      - "read_*"
      - "shell:cmd=ls*"
      - "shell:cmd=cat*"
```

이 규칙은 에이전트 수준의 권한과 병합됩니다. 전역 구성의 거부 패턴은 에이전트 구성으로 재정의할 수 없으므로, 어떤 에이전트를 실행하든 위험한 명령이 계속 차단된다고 신뢰할 수 있습니다.

### 감사 로깅에 훅 사용하기

규정 준수나 디버깅을 위해 모든 도구 호출을 로그에 기록하세요.

```yaml
agents:
  audited:
    model: openai/gpt-4o
    description: Audited assistant
    instruction: You are a helpful assistant.
    hooks:
      post_tool_use:
        - matcher: "*"
          hooks:
            - type: command
              command: "./scripts/audit-log.sh"
```

## 다중 에이전트 팁

### 핸드오프와 하위 에이전트 비교

`sub_agents`와 `handoffs`의 차이를 이해하세요.

- **`sub_agents`(transfer_task)**: 하위 세션의 자식에게 작업을 위임하고 결과를 기다린 다음 계속합니다. 계층적이며 부모가 제어권을 유지합니다.

    ```yaml
    sub_agents: [researcher, writer]
    ```

- **`handoffs`(피어 투 피어)**: 같은 세션의 다른 에이전트에게 대화 전체를 넘깁니다. 활성 에이전트가 전환되며 전체 기록을 볼 수 있습니다. 에이전트가 순환을 이룰 수 있습니다.

    ```yaml
    handoffs:
      - specialist
      - summarizer
    ```

자세한 비교는 [다중 에이전트 시스템](../../concepts/multi-agent/index.md)을 참고하세요.

### 하위 에이전트에 명확한 설명 제공하기

루트 에이전트는 설명을 사용하여 어느 하위 에이전트에 위임할지 결정합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Technical lead
    instruction: Delegate to specialists based on the task.
    sub_agents: [frontend, backend, devops]

  frontend:
    model: openai/gpt-4o
    # Good: specific and actionable
    description: |
      Frontend specialist. Handles React, TypeScript, CSS, 
      UI components, and browser-related issues.

  backend:
    model: openai/gpt-4o
    # Good: clear domain boundaries
    description: |
      Backend specialist. Handles APIs, databases, 
      server logic, and Go/Python code.

  devops:
    model: openai/gpt-4o
    description: |
      DevOps specialist. Handles CI/CD, Docker, Kubernetes,
      infrastructure, and deployment pipelines.
```

## 디버깅 팁

### 디버그 로깅 활성화하기

자세한 실행 로그를 보려면 `--debug` 플래그를 사용하세요.

```bash
# Default log location: ~/.cagent/cagent.debug.log
$ docker agent run agent.yaml --debug

# Custom log location
$ docker agent run agent.yaml --debug --log-file ./debug.log
```

### 토큰 사용량 확인하기

세션 중에 `/cost` 명령을 사용하여 토큰 소비량을 확인하세요.

```text
/cost

Token Usage:
  Input:  12,456 tokens
  Output:  3,789 tokens
  Total:  16,245 tokens
```

### 긴 세션 압축하기

세션이 너무 길어지면 `/compact`를 사용하여 요약하고 컨텍스트를 줄이세요.

```text
/compact

Session compacted. Summary generated and history trimmed.
```

## 추가 팁

### 사용자 정의 기본 모델

`~/.config/cagent/config.yaml`에서 선호하는 기본 모델을 설정하세요.

```yaml
settings:
  default_model: anthropic/claude-sonnet-4-5
```

구성 인수 없이 `docker agent run`을 실행했을 때 프로젝트 수준의 `docker-agent.yaml`, `docker-agent.yml`, `docker-agent.hcl`이 없으면 내장 기본 에이전트가 이 모델을 사용합니다.

### 훅으로 데스크톱 알림 받기

오래 실행되는 에이전트 때문에 터미널을 계속 지켜볼 필요는 없습니다. 사용자 구성에 [전역 훅](../../configuration/hooks/index.md#global-user-level-hooks)을 추가하면 주의가 필요하거나 작업이 끝났을 때 모든 에이전트가 알려 줍니다.

```yaml
# ~/.config/cagent/config.yaml
settings:
  hooks:
    # Agent is waiting for your input (question, approval prompt, ...)
    on_user_input:
      - type: command
        command: osascript -e 'display notification "Agent needs your input" with title "docker-agent"'

    # Agent finished responding
    stop:
      - type: command
        command: osascript -e 'display notification "Task finished" with title "docker-agent"'
```

Linux에서는 `osascript`를 `notify-send`로 바꾸세요.

```yaml
command: notify-send "docker-agent" "Agent needs your input"
```

훅은 Docker Agent의 환경을 상속하므로 데스크톱 터미널에서는 이대로 작동합니다. 분리된 컨텍스트(SSH, 데스크톱 세션 밖에서 시작한 tmux, 컨테이너)에서는 `notify-send`가 알림 데몬에 도달하기 위해 세션의 `DISPLAY`와 `DBUS_SESSION_BUS_ADDRESS`가 필요하며, 이 값이 없으면 조용히 실패합니다. 훅별 `env` 옵션으로 전달하세요.

```yaml
on_user_input:
  - type: command
    command: notify-send "docker-agent" "Agent needs your input"
    env:
      DISPLAY: ":0"
      DBUS_SESSION_BUS_ADDRESS: "unix:path=/run/user/1000/bus"
```

오류와 경고에 대한 알림도 받으려면 `notification` 이벤트에 훅을 걸고 표준 입력의 JSON 페이로드에서 메시지를 읽으세요.

```yaml
settings:
  hooks:
    notification:
      - type: command
        timeout: 10
        command: |
          MESSAGE=$(cat | jq -r '.notification_message // "Agent error"')
          osascript -e "display notification \"$MESSAGE\" with title \"docker-agent\""
```

소리만으로 충분하다면 대신 `settings: { sound: true }`를 설정하세요. Docker Agent는 작업에서 오류가 발생하면 실패음을, `sound_threshold`초(기본값 10)보다 오래 실행된 작업이 완료되면 성공음을 재생합니다.

이벤트의 전체 목록, 각 이벤트의 페이로드, 훅별 옵션(`env`, `working_dir`, `timeout`)은 [훅 문서](../../configuration/hooks/index.md)를 참고하세요.

### 훅으로 현재 세션 ID 주입하기

`session_start`에서 `add_context` [내장 훅](../../configuration/hooks/index.md#template-context-with-add_context)을 사용하면 모델이 현재 세션 ID를 이용할 수 있습니다. 이 훅은 셸, `jq` 또는 다른 외부 의존성 없이 훅 입력에 대해 Go 템플릿을 렌더링하고 그 결과를 모델의 컨텍스트에 추가합니다.

```yaml
agents:
  root:
    model: openai/gpt-4o
    description: Session-aware assistant
    instruction: You are a helpful assistant.
    hooks:
      session_start:
        - type: builtin
          command: add_context
          args:
            - "Current session ID: {{ .SessionID }}"
```

템플릿은 명령 훅에서 사용하는 JSON 이름이 아니라 `.SessionID`, `.AgentName`, `.Cwd` 같은 Go 필드 이름을 사용합니다.

모델은 `Current session ID: 550e8400-e29b-41d4-a716-446655440000` 같은 컨텍스트를 받으며, 이는 화면에 보이는 채팅 메시지가 아닙니다. 모든 모델 호출 전에 컨텍스트를 새로 고치려면 `session_start` 대신 `turn_start`를 사용하세요.

### GitHub PR 리뷰어 예시

Docker Agent를 GitHub Actions PR 리뷰어로 사용합니다.

```yaml
# .github/workflows/pr-review.yml
name: PR Review
on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run docker-agent review
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          # Install docker-agent
          curl -fL "https://github.com/docker/docker-agent/releases/latest/download/docker-agent-linux-amd64" -o docker-agent
          chmod +x docker-agent
          mkdir -p ~/.docker/cli-plugins
          mv docker-agent ~/.docker/cli-plugins/

          # Run the review
          docker agent run --exec reviewer.yaml --yolo \
            "Review PR #${{ github.event.pull_request.number }}"
```

간단한 리뷰어 에이전트는 다음과 같습니다.

```yaml
# reviewer.yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: PR reviewer
    instruction: |
      Review pull requests for code quality, bugs, and security issues.
      Be constructive and specific in your feedback.
    toolsets:
      - type: mcp
        ref: docker:github-official
      - type: think
```
