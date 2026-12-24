<!-- 원문: https://docs.docker.com/ai/docker-agent/getting-started/introduction/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 소개

*Docker Agent는 YAML 또는 HCL 구성으로 AI 에이전트를 구축, 실행, 공유할 수 있는 멀티 에이전트 런타임이며, 글루 코드가 필요하지 않습니다.*

## Docker Agent란?

Docker Agent는 전문화된 기능과 도구를 갖춘 AI 에이전트를 오케스트레이션하는 Docker의 오픈 소스 도구입니다. LLM, 도구, 워크플로를 연결하는 코드를 작성하는 대신, 모델, 성격, 도구, 협업 방식 등 에이전트를 YAML 또는 HCL로 **선언**하면 나머지는 Docker Agent가 처리합니다.

- **멀티 에이전트 아키텍처**: 서로 다른 작업을 전문으로 하고 서로 작업을 위임하는 계층적 에이전트 팀을 구축합니다.
- **풍부한 도구 생태계**: 파일, 셸, 메모리, 할 일을 위한 내장 도구를 제공합니다. [Docker의 MCP 카탈로그](https://hub.docker.com/u/mcp)에 있는 모든 MCP 서버로 확장할 수 있습니다.
- **멀티 모델 지원**: OpenAI, Anthropic, Google Gemini, AWS Bedrock, Docker Model Runner와 공유 기본값을 갖춘 재사용 가능한 공급자 정의를 지원합니다.
- **패키징 및 공유**: Docker 이미지처럼 에이전트를 OCI 레지스트리에 푸시하고 어디서나 풀합니다.
- **다양한 인터페이스**: 대화형 TUI, 헤드리스 CLI, HTTP API 서버, MCP 모드, A2A 프로토콜을 지원합니다.
- **보안 우선 설계**: 도구 확인 프롬프트, Docker를 통해 컨테이너화된 MCP 도구, 클라이언트 격리, 리소스 범위 지정을 제공합니다.

## Docker Agent를 사용하는 이유

다양한 프레임워크로 AI 에이전트를 만들며 여러 해를 보낸 Docker 팀은 같은 질문을 계속 던졌습니다.

- **어떻게 하면 에이전트를 덜 번거롭게 구축할 수 있을까?**: 대부분의 에이전트는 같은 구성 요소를 사용합니다. Docker Agent는 이러한 구성 요소를 기본으로 제공합니다.
- **이러한 구성 요소를 재사용할 수 있을까?**: 선언적인 YAML 또는 HCL 구성을 사용하므로 코드를 다시 작성하지 않고도 에이전트, 모델, 도구를 자유롭게 조합할 수 있습니다.
- **어떻게 하면 에이전트를 쉽게 공유할 수 있을까?**: 명령 하나로 에이전트를 OCI 레지스트리에 푸시하고 어디서나 실행합니다.

Docker Agent는 커뮤니티가 이 작업을 활용하고 앞으로의 발전에 기여할 수 있도록 공개적으로 개발됩니다.

## 동작 방식

Docker Agent의 핵심은 단순한 루프입니다.

1. **에이전트를 정의합니다.** YAML 또는 HCL로 모델, 지침, 도구, 하위 에이전트를 정의합니다.
2. **에이전트를 실행합니다.** TUI, CLI 또는 API를 통해 실행합니다.
3. **에이전트가 요청을 처리합니다.** 도구를 호출하고, 하위 에이전트에 위임하고, 단계별로 추론합니다.
4. **결과가 실시간으로 스트리밍됩니다.** 이벤트 기반 아키텍처를 통해 전달됩니다.

```yaml
# A minimal agent definition
agents:
  root:
    model: openai/gpt-5
    description: A helpful assistant
    instruction: You are a helpful assistant.
    toolsets:
      - type: think
```

```bash
# Run it
$ docker agent run agent.yaml
```

!!! tip "Tip"

    첫 번째 에이전트를 바로 구축하려면 [빠른 시작](../quickstart/index.md)으로 이동하세요.

## 다음 단계

- [**설치**](../installation/index.md): macOS, Linux 또는 Windows에 Docker Agent를 설치합니다.
- [**빠른 시작**](../quickstart/index.md): 5분 안에 첫 번째 에이전트를 구축합니다.
