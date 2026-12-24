<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/handoff/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Handoff 도구

_활성 대화를 같은 구성에 정의된 다른 로컬 에이전트에 넘깁니다._

## 개요

`handoff` 도구를 사용하면 에이전트가 **현재 대화**의 제어권을 **같은 구성 파일**에 있는 다른 에이전트로 넘길 수 있습니다. 하위 작업을 위임하고 결과를 수집하는 [`transfer_task`](../transfer-task/index.md)와 달리, `handoff`는 세션의 연결을 바꿔 넘겨받은 에이전트가 사용자와 직접 대화를 이어 가도록 합니다.

이는 **핸드오프 라우팅**의 핵심 메커니즘입니다. 핸드오프 라우팅은 라우터 에이전트가 사용자의 요청을 분류해 전문 에이전트에 넘기고, 이후 세션의 나머지를 그 에이전트가 맡는 패턴입니다.

!!! note "Note"

    **로컬 전용**

    `handoff` 도구는 **같은** 구성 파일에 선언된 에이전트만 로컬 이름으로 대상 지정합니다. 네트워크 연결을 열지 **않습니다**. 네트워크를 통해 원격 에이전트에 위임하려면 대신 [A2A 도구 세트](../a2a/index.md)를 사용하세요.

## 구성

에이전트가 비어 있지 않은 `handoffs:` 목록을 선언하면 이 도구가 암시적으로 활성화됩니다. `toolsets:` 아래에 `- type: handoff`를 추가하지 **않습니다**. 이는 도구 세트 유형이 아닙니다.

```yaml
agents:
  router:
    model: openai/gpt-4o
    description: Routes questions to the right specialist
    instruction: |
      Classify the user's question and hand off to the most appropriate
      specialist. If unsure, ask a clarifying question first.
    handoffs: [billing, support]

  billing:
    model: openai/gpt-4o
    description: Billing specialist
    instruction: Answer billing questions.

  support:
    model: openai/gpt-4o
    description: Technical support specialist
    instruction: Help with technical issues.
```

라우터 에이전트는 대화를 `billing`이나 `support`로 전환하기 위해 호출할 수 있는 `handoff` 도구를 자동으로 갖게 됩니다.

## 도구 인터페이스

`handoff` 도구는 매개변수 하나를 받습니다.

| 매개변수  | 타입   | 필수     | 설명                                                              |
| --------- | ------ | -------- | ----------------------------------------------------------------- |
| `agent`   | string | ✓        | 대화를 넘길 에이전트의 로컬 이름입니다.                          |

현재 에이전트의 `handoffs:` 필드에 나열된 이름만 유효한 대상입니다.

!!! tip "Tip"

    **함께 보기**

    하위 작업 위임(호출자가 제어권을 유지하고 결과를 기다림)은 [Transfer Task](../transfer-task/index.md)를 참고하세요. 네트워크를 통한 원격 에이전트 연결은 [A2A 도구 세트](../a2a/index.md)를 참고하세요. 더 넓은 패턴은 [핸드오프 라우팅](../../concepts/multi-agent/index.md#handoffs-routing)을 참고하세요.
