<!-- 원문: https://docs.docker.com/ai/docker-agent/concepts/agents/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트

*에이전트는 Docker Agent의 핵심 구성 요소입니다. 각 에이전트는 모델, 지침, 도구, 선택적인 하위 에이전트를 갖춘 AI 기반 개체입니다.*

## 에이전트란?

Docker Agent의 에이전트는 다음으로 정의됩니다.

- **모델**: 에이전트를 구동하는 AI 모델(예: Claude, GPT-5, Gemini). [모델](../models/index.md)을 참고하세요.
- **설명**: 에이전트가 하는 일에 대한 간단한 요약(다른 에이전트가 위임할 때 사용)
- **지침**: 에이전트의 동작과 성격을 정의하는 시스템 프롬프트
- **도구**: 파일 시스템 액세스, 셸 명령, 외부 API 같은 기능
- **하위 에이전트**: 작업을 위임할 수 있는 다른 에이전트

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Expert software developer
    instruction: |
      You are an expert developer. Write clean, efficient code
      and explain your reasoning step by step.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```

## 루트 에이전트

모든 Docker Agent 구성에는 사용자 메시지를 받는 진입점인 **루트 에이전트**가 있습니다. 단일 에이전트 구성에서는 루트 에이전트가 유일한 에이전트입니다. 멀티 에이전트 구성에서는 루트 에이전트가 코디네이터 역할을 하며 전문화된 하위 에이전트에 작업을 위임합니다.

!!! note "Note"

    **이름 지정**

    YAML에 정의된 첫 번째 에이전트(또는 이름이 `root`인 에이전트)가 기본적으로 루트 에이전트입니다. `docker agent run config.yaml -a agent_name`을 사용하여 시작할 에이전트를 지정할 수도 있습니다.

## 에이전트 속성

| 속성               | 타입    | 필수 | 설명                                                    |
| ---------------------- | ------- | -------- | -------------------------------------------------------------- |
| `model`                | string  | `harness`를 설정하지 않은 경우        | 모델 참조(`openai/gpt-5` 같은 인라인 모델 또는 이름 있는 모델) |
| `description`          | string  | ✗        | 에이전트가 하는 일(다른 에이전트가 위임할 때 사용)      |
| `instruction`          | string  | ✗        | 동작을 정의하는 시스템 프롬프트                                |
| `toolsets`             | array   | ✗        | 도구 구성 목록                                    |
| `sub_agents`           | array   | ✗        | 이 에이전트가 위임할 수 있는 에이전트의 이름                     |
| `fallback`             | object  | ✗        | 복원력을 위한 폴백 모델 구성                    |
| `add_date`             | boolean | ✗        | 컨텍스트에 현재 날짜 포함                                |
| `add_environment_info` | boolean | ✗        | 컨텍스트에 OS, 작업 디렉터리, git 정보 포함             |
| `max_iterations`       | int     | ✗        | 최대 도구 호출 루프 수(기본값: 무제한)                    |
| `commands`             | object  | ✗        | `/command`로 호출할 수 있는 이름 있는 프롬프트                          |
| `skills`               | boolean \| list | ✗    | 스킬 검색 및 로드 활성화. `true` = `["local"]`이며, 목록 값에는 `"local"`과 원격 스킬 서버 URL을 함께 쓸 수 있습니다. |

## 모델 폴백

기본 모델을 사용할 수 없으면 에이전트가 자동으로 대체 모델로 전환할 수 있습니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    fallback:
      models:
        - openai/gpt-5
        - google/gemini-3.5-flash
      retries: 2 # retries per model for 5xx errors
      cooldown: 1m # stick with fallback after 429
```

## 이름 있는 명령

명령으로 호출할 수 있는 재사용 가능한 프롬프트를 정의합니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    instruction: You are a helpful assistant.
    commands:
      df: "Check how much free space I have on my disk"
      greet: "Say hello to ${env.USER}"
```

```bash
# Run a named command
$ docker agent run agent.yaml /df
$ docker agent run agent.yaml /greet
```

명령은 JavaScript 템플릿 리터럴 구문을 사용한 환경 변수 보간을 지원합니다. 정의되지 않은 변수는 빈 문자열로 확장됩니다.

## 기본 에이전트

구성 인수 없이 `docker agent run`을 실행하면 현재 디렉터리에 있는 `docker-agent.yaml`, `docker-agent.yml` 또는 `docker-agent.hcl`을 사용합니다. 이러한 파일이 없으면 구성 없이도 간단한 작업을 처리할 수 있는 유능한 내장 기본 에이전트를 사용합니다.

```bash
# Use the project config or built-in default agent
$ docker agent run

# Override the default with an alias
$ docker agent alias add default /path/to/my-agent.yaml
$ docker agent run  # now runs your custom agent
```

!!! tip "Tip"

    **함께 보기**

    재사용 가능한 작업별 지침은 [스킬](../../features/skills/index.md)을 참고하세요. 멀티 에이전트 패턴은 [멀티 에이전트](../multi-agent/index.md)를 참고하세요. 전체 구성 레퍼런스는 [에이전트 구성](../../configuration/agents/index.md)을 참고하세요.
