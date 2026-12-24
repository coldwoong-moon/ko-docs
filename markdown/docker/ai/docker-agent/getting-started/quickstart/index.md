<!-- 원문: https://docs.docker.com/ai/docker-agent/getting-started/quickstart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빠른 시작

*5분 안에 Docker Agent를 시작할 수 있습니다. 가장 잘 맞는 경로를 선택하세요.*

## 옵션 A: 기본 에이전트 실행하기

Docker Agent를 사용해 보는 가장 빠른 방법이며, 구성 파일이 필요 없습니다.

```bash
# Launch the default agent with the interactive TUI
$ docker agent run
```

합리적인 기본값을 갖춘 범용 어시스턴트가 시작됩니다. 바로 채팅을 시작하면 됩니다.

!!! note "Note"

    이 방법에는 모델이 필요합니다. 클라우드 공급자 API 키 또는 Docker Model Runner로 풀한 로컬 모델을 사용할 수 있습니다. [모델 설정하기](../set-up-a-model/index.md)에서 두 경로를 모두 안내합니다.

## 옵션 B: 레지스트리에서 에이전트 실행하기

OCI 호환 레지스트리를 통해 공유된 에이전트를 실행합니다. 로컬 YAML이 필요 없습니다.

```bash
$ docker agent run myorg/agent:tag
```

## 옵션 C: 대화형으로 구성 생성하기

`docker agent new` 명령을 사용하면 프롬프트를 통해 구성 파일의 뼈대를 만들 수 있습니다.

```bash
# Interactive wizard
$ docker agent new

# Or specify options directly
$ docker agent new --model openai/gpt-5

# Override iteration limits
$ docker agent new --model dmr/ai/gemma3-qat:12B --max-iterations 15
```

빌더는 에이전트의 용도에 따라 파일 이름을 선택합니다. 생성된 파일을 실행합니다. 예를 들어 `agent.yaml`이 생성된 경우 다음과 같습니다.

```bash
$ docker agent run agent.yaml
```

## 옵션 D: 직접 구성 작성하기

완전히 제어하려면 `agent.yaml`을 직접 만듭니다. 다음은 최소한의 예입니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: A helpful coding assistant
    instruction: |
      You are an expert software developer. Help users write
      clean, efficient code. Explain your reasoning.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```

이 구성은 에이전트에 다음을 제공합니다.

- 기반 모델인 **Claude Sonnet 4.5**
- 파일을 읽고 쓰는 **파일 시스템 액세스**
- 명령을 실행하는 **셸 액세스**
- 단계별 추론을 위한 **Think 도구**

이 구성에는 `ANTHROPIC_API_KEY`를 설정해야 합니다. 키를 넣을 위치는 [모델 설정하기](../set-up-a-model/index.md)를 참고하거나, 키가 필요 없는 로컬 `dmr/...` 모델을 사용하세요.

```bash
# Launch the interactive terminal UI
$ docker agent run agent.yaml
```

!!! tip "Tip"

    **HCL을 선호하나요?**

    레이블이 지정된 블록과 heredoc을 사용하여 같은 구성을 `agent.hcl`로 작성할 수 있습니다. [HCL 구성](../../configuration/hcl/index.md)을 참고하세요.

## 사용해 보기

에이전트가 실행되면 다음과 같이 요청해 보세요.

- *"현재 디렉터리의 파일을 나열해 줘"*
- *"날씨 데이터를 가져오는 Python 스크립트를 만들어 줘"*
- *"main.go의 코드가 무엇을 하는지 설명해 줘"*

!!! tip "Tip"

    모든 도구 호출을 자동으로 승인하려면 `--yolo`를 추가합니다. `docker agent run agent.yaml --yolo`

## 대화형 둘러보기

직접 해 보면서 배우고 싶다면 다음을 실행합니다.

```bash
$ docker agent getting-started
```

이 명령은 채팅 UI 안에서 메시지 보내기, 도구 호출 승인, 명령 팔레트, 슬래시 명령을 다루는 짧은 스크립트 방식의 둘러보기를 시작합니다. <kbd>Esc</kbd>를 누르면 언제든지 건너뛸 수 있고, 나중에 같은 명령이나 `/getting-started` 슬래시 명령으로 다시 볼 수 있습니다.

## 비대화형 모드

일회성 작업에는 `docker agent run --exec`를 사용합니다.

```bash
# Ask a single question
$ docker agent run --exec agent.yaml "Create a Dockerfile for a Node.js app"

# Pipe input
$ cat error.log | docker agent run --exec agent.yaml "What's wrong in this log?"
```

## 기능 더하기

에이전트에 지속적인 메모리와 웹 검색을 제공합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Research assistant with memory
    instruction: |
      You are a research assistant. Search the web for information,
      remember important findings, and provide thorough analysis.
    toolsets:
      - type: think
      - type: memory
        path: ./research.db
      - type: mcp
        ref: docker:duckduckgo
```

!!! note "Note"

    **Docker MCP 도구**

    `ref: docker:duckduckgo` 구문은 DuckDuckGo MCP 서버를 Docker 컨테이너에서 실행합니다. 안전하고 격리되어 있으며 구성하기 쉬워 MCP 도구를 사용하는 권장 방법입니다. Docker Desktop이 필요합니다.

## 다음 단계는 무엇인가요?

- [**에이전트 이해하기**](../../concepts/agents/index.md): 에이전트의 동작 방식과 구성할 수 있는 항목을 알아봅니다.
- [**멀티 에이전트 시스템**](../../concepts/multi-agent/index.md): 협력하는 에이전트 팀을 구축합니다.
- [**구성 레퍼런스**](../../configuration/overview/index.md): 모든 YAML 및 HCL 옵션의 전체 레퍼런스입니다.
- [**문제 해결**](../../guides/troubleshooting/index.md): 무언가 동작하지 않나요? 디버그 팁과 일반적인 해결 방법을 설명합니다.
