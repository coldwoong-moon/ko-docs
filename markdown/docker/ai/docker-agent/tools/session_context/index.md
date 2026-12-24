<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/session_context/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Session Context 도구

_수동으로 내보내고 가져올 필요 없이 이전 세션을 컨텍스트로 참조합니다._

## 개요

`session_context` 도구 세트를 사용하면 에이전트가 이전 세션을 찾아 현재 세션의 컨텍스트로 가져올 수 있습니다. 대화를 HTML로 내보낸 뒤 `@` 멘션으로 다시 첨부하는 수동 우회 방법이 필요 없어집니다.

노출되는 도구는 읽기 전용 도구 두 가지입니다.

| 도구            | 설명                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `list_sessions` | 이전 세션을 id, 제목, 생성 시각, 메시지 수와 함께 나열합니다(최신순).                                        |
| `read_session`  | id 또는 `-1` 같은 상대 참조로 이전 세션의 대화 기록을 반환합니다.                                            |

에이전트가 현재 실행 중인 세션은 `list_sessions`에 절대 나열되지 않으며 `read_session`으로 읽을 수 없습니다(순환 참조는 오류를 반환합니다).

## 구성

```yaml
toolsets:
  - type: session_context
```

구성 옵션이 없습니다. 두 도구 모두 읽기 전용이며, 런타임이 이미 영속화에 사용하는 것과 같은 세션 저장소를 대상으로 작동합니다.

표준 방식으로 도구 세트를 일부 도구로 제한할 수 있습니다.

```yaml
# An agent that may browse but never pull a full transcript into context.
toolsets:
  - type: session_context
    tools:
      - list_sessions
```

## 세션 선택하기

`read_session`은 다음 두 형식을 모두 받습니다.

- `list_sessions`가 반환한 구체적인 id. 예: `read_session("a1b2c3...")`.
- 상대 참조. `-1`은 가장 최근 세션, `-2`는 두 번째로 최근 세션이며 이런 식으로 이어집니다. 상대 참조는 `list_sessions`가 사용하는 것과 같은 순서(최신순)로 해석되며 하위 세션은 제외됩니다.

## 대화 기록 크기

긴 세션은 현재 컨텍스트 윈도를 넘칠 수 있으므로 `read_session`은 렌더링된 대화 기록의 크기를 제한합니다. 대화 기록이 예산보다 크면 가장 오래된 메시지부터 제외되고(보통 작업을 이어 가는 데는 최신 메시지가 가장 유용합니다), 생략된 메시지 수가 참고 문구로 기록됩니다.

```text
[12 earlier message(s) omitted to fit the context budget; showing the most recent 8]
```

## 참고

- `list_sessions`의 기본값은 세션 20개이고 최대 100개로 제한됩니다. 더 적게 요청하려면 `limit`을 전달하세요.
- `read_session`은 세션을 찾을 수 없거나, 참조를 해석할 수 없거나, 참조가 현재 세션을 가리키면 오류를 반환합니다.
- 두 도구 모두 읽기 전용입니다. 세션을 수정하거나 분기하거나 삭제하지 않습니다.

## 예

작동하는 전체 예시는 [`examples/session_context.yaml`](https://github.com/docker/docker-agent/blob/main/examples/session_context.yaml)을 참고하세요.
