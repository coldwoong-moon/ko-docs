<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/scheduler/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Scheduler 도구

_지정한 시각에 또는 반복 간격에 따라 지침이 실행되도록 예약합니다._

## 개요

scheduler 도구 세트를 사용하면 에이전트가 세션 중 선택한 시각에 또는 반복 주기에 따라 작업이 일어나게 할 수 있습니다. 지침과 일정을 지정하면, 일정이 되었을 때 지침이 에이전트에 다시 전달되고 에이전트는 일반 도구(`shell`, `api`, `fetch` 등)로 작업을 수행합니다.

스케줄러는 셸이나 API 호출을 직접 실행하지 않습니다. 일정이 실행되면 런타임의 recall 메커니즘을 통해 지침을 에이전트 루프에 주입하고, 어떻게 행동할지는 에이전트가 결정합니다. 이 메커니즘은 [`background_jobs`](../background-jobs/index.md)가 완료된 작업을 보고할 때 사용하는 것과 동일한 기본 요소입니다. 덕분에 무인으로 동작하는 두 번째 명령 실행기를 추가하지 않고 모든 작업이 에이전트의 일반 도구와 권한 아래에 유지됩니다.

!!! note "Note"

    일정은 세션이 실행되는 동안(대화형 TUI 또는 서버 모드)에만 실행되며 재시작하면 유지되지 않습니다. 예약에는 recall을 지원하는 호스트가 필요하며, 지원하지 않으면 `create_schedule`이 오류를 반환합니다.

## 구성

```yaml
toolsets:
  - type: scheduler
```

구성 옵션이 없습니다.

## 도구

| 도구 | 설명 |
| --- | --- |
| `create_schedule` | 특정 시각이나 간격에 실행할 지침을 등록합니다. |
| `list_schedules` | 활성 일정을 id, 사양, 다음 실행 시각과 함께 나열합니다. |
| `cancel_schedule` | id로 일정을 제거합니다. |

### `create_schedule`

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| `prompt` | 예 | 일정이 실행될 때 에이전트에 전달할 지침입니다. |
| `when` | 예 | 실행 시점입니다([일정 사양](#schedule-specs) 참고). |
| `name` | 아니요 | 사람이 읽기 쉬운 선택적 레이블입니다. |

새 일정의 id와 다음 실행 시각을 반환합니다.

### `cancel_schedule`

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| `id` | 예 | 취소할 일정의 id입니다(`create_schedule` 또는 `list_schedules`에서 얻음). |

## 일정 사양

`when` 인수는 다음 형식을 받습니다.

| 형식 | 의미 | 예시 |
| --- | --- | --- |
| `in:<duration>` | 지연 후 한 번 실행 | `in:10m` |
| `at:<RFC3339>` | 미래의 절대 시각에 한 번 실행 | `at:2026-07-14T09:00:00Z` |
| `every:<duration>` | 고정 간격으로 반복 실행 | `every:1h` |
| `minutely` / `hourly` / `daily` / `weekly` | 사전 설정된 반복 간격 | `hourly` |

기간에는 Go의 기간 구문(`30s`, `15m`, `2h`)을 사용합니다. 사전 설정 간격과 `every:` 간격은 시계의 정각에 맞추지 않고 일정을 만든 시각부터 측정합니다(예: `hourly`는 만들어진 뒤 매시간 실행됩니다).

!!! important "Important"

    **반복 일정의 최소 간격은 1분입니다.** 실행될 때마다 에이전트 루프에 메시지가 주입되고 보통 LLM 턴이 하나 소모되므로, `1m` 미만의 `every:` 값은 거부됩니다. 그렇지 않으면 `every:1h`를 `every:1s`로 잘못 입력하는 것만으로 토큰이 걷잡을 수 없이 소모될 수 있습니다. 일회성 일정(`in:` / `at:`)은 한 번만 실행되므로 제한이 없습니다.

## 예

```yaml
agents:
  root:
    model: openai/gpt-5-mini
    description: A monitoring assistant
    instruction: |
      Every 15 minutes, run `git fetch` and tell me if origin/main moved.
    toolsets:
      - type: scheduler
      - type: shell
```

에이전트는 다음과 같이 호출합니다.

```text
create_schedule(prompt="Run git fetch and report if origin/main moved", when="every:15m")
```

에이전트는 15분마다 알림을 받아 `shell` 도구로 명령을 실행하고 결과를 보고합니다.

!!! tip "Tip"

    **사용 시기**

    장시간 실행되는 세션에서 반복 모니터링, 시간이 정해진 일회성 작업, 무인 정리 루프에 스케줄러를 사용하세요. 즉시 실행하고 완료를 기다려야 하는 작업에는 대신 [`background_jobs`](../background-jobs/index.md)를 사용하세요.
