<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/transfer-task/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Transfer Task 도구

_멀티 에이전트 구성에서 하위 에이전트에 작업을 위임합니다._

## 개요

`transfer_task` 도구를 사용하면 에이전트가 특화된 하위 에이전트에 작업을 위임하고 결과를 받을 수 있습니다. 이는 멀티 에이전트 오케스트레이션의 핵심 메커니즘입니다.

**직접 추가할 필요가 없습니다.** 에이전트에 `sub_agents`가 구성되어 있으면 자동으로 사용할 수 있습니다.

## 유휴 스트림 복구

위임된 모델 연결이 응답 페이로드를 생성하기 전에 유휴 상태가 되면, `transfer_task`는 해당 스트림을 한 번 다시 시도하고 경고를 내보냅니다. 재시도 허용량은 직접 위임된 자식 실행 전체에 속하므로, 그 자식의 모든 턴과 폴백 모델을 통틀어 한 번만 사용할 수 있습니다. 중첩된 네이티브 `transfer_task`는 호출자의 허용량을 상속하지 않고 새 허용량으로 자체 자식 실행을 시작하며, 백그라운드 위임에는 허용량이 없습니다. 취소나 실행 예산이 막으면 재시도를 건너뛰며, 부분적인 콘텐츠, 추론, 미디어, 도구 호출 데이터가 도착한 후에는 절대 시도하지 않으므로 출력이나 도구 실행이 중복되지 않습니다.

## 구성

`sub_agents`가 설정되면 이 도구가 암시적으로 활성화됩니다.

```yaml
agents:
  coordinator:
    model: openai/gpt-4o
    description: Coordinates work across specialists
    instruction: Analyze requests and delegate to the right specialist.
    sub_agents: [developer, researcher]

  developer:
    model: anthropic/claude-sonnet-4-5
    description: Expert software developer
    instruction: Write clean, production-ready code.
    toolsets:
      - type: filesystem
      - type: shell

  researcher:
    model: openai/gpt-4o
    description: Web researcher
    instruction: Search for information online.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
```

코디네이터 에이전트는 `developer`나 `researcher`에 위임할 수 있는 `transfer_task` 도구를 자동으로 갖게 됩니다.

## 도구 인터페이스

`transfer_task` 도구는 매개변수 세 개를 받습니다.

| 매개변수          | 타입   | 필수     | 설명                                                                                        |
| ----------------- | ------ | -------- | ------------------------------------------------------------------------------------------- |
| `agent`           | string | ✓        | 위임할 하위 에이전트의 이름입니다. 호출자의 `sub_agents`에 나열되어 있어야 합니다.          |
| `task`            | string | ✓        | 하위 에이전트가 달성해야 하는 작업에 대한 명확하고 간결한 설명입니다.                       |
| `expected_output` | string | ✓        | 호출자가 돌려받기를 기대하는 결과/형식에 대한 설명입니다.                                   |

이 호출은 하위 에이전트가 결과를 반환할 때까지 차단되며, 그 결과가 도구의 응답이 됩니다. 차단하지 않는 병렬 위임에는 [`background_agents`](../background-agents/index.md)를 대신 사용하세요.

## 위임 제한

하위 에이전트도 자체 `sub_agents`를 가질 수 있으므로 여러 단계의 위임 체인이 지원됩니다. 체인을 적정하게 유지하는 두 가지 런타임 가드가 `transfer_task`와 `run_background_agent` 모두에 적용됩니다.

- **순환은 거부됩니다.** 이미 활성 위임 체인에 속한 에이전트를 대상으로 하는 위임(예: `a -> b -> a`)은 순환을 알려 주는 오류와 함께 실패합니다.
- **깊이는 중첩된 위임 10개로 제한됩니다.** 루트 에이전트가 첫 번째 하위 에이전트에 위임하는 것이 깊이 1이며, 제한을 초과하는 호출은 시도한 깊이를 알려 주는 오류와 함께 실패합니다.

거부된 위임은 호출한 에이전트에 도구 오류를 반환하며 하위 에이전트를 시작하지 않습니다.

!!! tip "Tip"

    **함께 보기**

    병렬 작업 위임은 [백그라운드 에이전트](../background-agents/index.md)를 참고하세요. 멀티 에이전트 패턴은 [멀티 에이전트](../../concepts/multi-agent/index.md)를 참고하세요.
