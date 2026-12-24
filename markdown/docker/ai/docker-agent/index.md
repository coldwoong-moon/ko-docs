<!-- 원문: https://docs.docker.com/ai/docker-agent/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Agent

[Docker Agent](https://github.com/docker/docker-agent)는 전문화된 AI 에이전트 팀을 구축하기 위한 오픈 소스 프레임워크입니다. 하나의 범용 모델에 프롬프트를 보내는 대신, 특정 역할과 지침을 가진 에이전트를 정의하여 서로 협력해 문제를 해결하게 합니다. 원하는 LLM 공급자를 사용하여 터미널에서 이러한 에이전트 팀을 실행할 수 있습니다.

!!! note "Note"

    Docker Agent는 사용자 지정 에이전트 팀을 구축하고 실행하기 위한 프레임워크입니다. Docker에 내장된 AI 어시스턴트는 [Gordon](../gordon/index.md)(`docker ai`)을 참고하세요.

## 에이전트 팀을 사용하는 이유

하나의 에이전트가 복잡한 작업을 처리하면 컨텍스트를 끊임없이 전환해야 합니다. 대신 특정 작업에 집중하는 여러 에이전트에 작업을 나누면 각 에이전트가 가장 잘하는 일을 처리합니다. 조율은 Docker Agent가 관리합니다.

다음은 문제를 디버깅하는 두 에이전트로 구성된 팀입니다.

```yaml
agents:
  root:
    model: openai/gpt-5-mini # Change to the model that you want to use
    description: Bug investigator
    instruction: |
      Analyze error messages, stack traces, and code to find bug root causes.
      Explain what's wrong and why it's happening.
      Delegate fix implementation to the fixer agent.
    sub_agents: [fixer]
    toolsets:
      - type: filesystem
      - type: mcp
        ref: docker:duckduckgo

  fixer:
    model: anthropic/claude-sonnet-4-5 # Change to the model that you want to use
    description: Fix implementer
    instruction: |
      Write fixes for bugs diagnosed by the investigator.
      Make minimal, targeted changes and add tests to prevent regression.
    toolsets:
      - type: filesystem
      - type: shell
```

루트 에이전트는 문제를 조사하고 설명합니다. 문제를 이해하면 구현을 위해 `fixer`에 핸드오프합니다. 각 에이전트는 자신의 전문 분야에 집중합니다.

## 설치

Docker Agent는 Docker Desktop 4.63 이상에 포함되어 있습니다. Docker Desktop 4.49부터 4.62까지의 버전에서는 이 기능을 cagent라고 불렀습니다.

Docker Engine 사용자이거나 사용자 지정 설치를 하는 경우 다음을 사용합니다.

- **Homebrew**: `brew install docker-agent`
- **Winget**: `winget install Docker.Agent`
- **미리 빌드된 바이너리**: [GitHub 릴리스](https://github.com/docker/docker-agent/releases)
- **소스에서 빌드**: [Docker Agent 저장소](https://github.com/docker/docker-agent?tab=readme-ov-file#build-from-source)를 참고하세요.

`docker-agent` 바이너리를 `~/.docker/cli-plugins`에 복사하면 `docker agent` 명령으로 사용할 수 있습니다. 또는 독립 실행형 바이너리로 사용할 수도 있습니다.

## 시작하기

버그 분석 팀을 사용해 봅니다.

1. 사용할 모델 공급자의 API 키를 설정합니다.

    ```console
    $ export ANTHROPIC_API_KEY=<your_key>  # For Claude models
    $ export OPENAI_API_KEY=<your_key>     # For OpenAI models
    $ export GOOGLE_API_KEY=<your_key>     # For Gemini models
    ```

2. [예제 구성](#why-agent-teams)을 `debugger.yaml`로 저장합니다.

3. 에이전트 팀을 실행합니다.

    ```console
    $ docker agent run debugger.yaml
    ```

버그를 설명하거나 오류 메시지를 붙여 넣을 수 있는 프롬프트가 표시됩니다. 조사 담당 에이전트가 문제를 분석한 다음 구현을 위해 수정 담당 에이전트에 핸드오프합니다.

## 동작 방식

사용자는 *루트 에이전트*와 상호작용하며, 루트 에이전트는 사용자가 정의한 하위 에이전트에 작업을 위임할 수 있습니다. 각 에이전트는 다음과 같습니다.

- 자체 모델과 매개변수를 사용합니다.
- 자체 컨텍스트를 가집니다(에이전트끼리 지식을 공유하지 않습니다).
- 할 일 목록, 메모리, 작업 위임 같은 내장 도구에 액세스할 수 있습니다.
- [MCP 서버](../../desktop/features/mcp-catalog-and-toolkit/mcp-gateway.md)를 통해 외부 도구를 사용할 수 있습니다.

루트 에이전트는 `sub_agents` 아래에 나열된 에이전트에 작업을 위임합니다. 하위 에이전트가 자체 하위 에이전트를 가질 수 있으므로 더 깊은 계층 구조도 만들 수 있습니다.

## 구성 옵션

에이전트 구성은 YAML 파일입니다. 기본 구조는 다음과 같습니다.

```yaml
agents:
  root:
    model: claude-sonnet-4-0
    description: Brief role summary
    instruction: |
      Detailed instructions for this agent...
    sub_agents: [helper]

  helper:
    model: gpt-5-mini
    description: Specialist agent role
    instruction: |
      Instructions for the helper agent...
```

모델 설정(예: 컨텍스트 한도), 도구(MCP 서버 포함) 등도 구성할 수 있습니다. 전체 내용은 [구성 레퍼런스](configuration/overview/index.md)를 참고하세요.

## 에이전트 팀 공유하기

에이전트 구성은 OCI 아티팩트로 패키징됩니다. 컨테이너 이미지처럼 푸시하고 풀할 수 있습니다.

```console
$ docker agent share push ./debugger.yaml myusername/debugger
$ docker agent share pull myusername/debugger
```

Docker Hub 또는 OCI 호환 레지스트리를 사용하세요. 저장소가 아직 없으면 푸시할 때 생성됩니다.

## 문서 둘러보기

- [빠른 시작](getting-started/quickstart/index.md): 첫 번째 에이전트 팀을 구축하고 실행합니다.
- [모범 사례](guides/tips/index.md): 효과적인 에이전트 팀을 구축합니다.
- [편집기 통합](features/acp/index.md): ACP를 통해 편집기에서 Docker Agent를 사용합니다.
- [MCP 클라이언트](tools/mcp/index.md): MCP 클라이언트에서 에이전트를 도구로 사용합니다.
- [MCP Gateway](../../desktop/features/mcp-catalog-and-toolkit/mcp-gateway.md): Docker MCP Gateway를 통해 에이전트를 외부 도구에 연결합니다.
- [구성 레퍼런스](configuration/overview/index.md): 에이전트, 모델 설정, 도구를 구성합니다.
- [CLI 레퍼런스](features/cli/index.md): 에이전트 팀을 실행하고 공유하는 Docker Agent 명령과 플래그를 찾아봅니다.

[Docker Agent 저장소](https://github.com/docker/docker-agent/tree/main/examples)에서 예제 에이전트 구성을 살펴보세요.
