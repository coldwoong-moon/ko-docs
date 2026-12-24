<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/compaction/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트 관리와 압축

_오래 실행되는 세션이 모델의 컨텍스트 윈도를 가득 채우지 않게 하는 방법입니다._

## 긴 세션이 컨텍스트 윈도를 채우는 이유

모든 모델에는 고정된 컨텍스트 윈도(context window), 즉 요청 하나에서 읽을 수 있는 최대 토큰 수가 있습니다. 세션이 커지면 시스템 프롬프트, 도구 정의, 프롬프트 파일, 전체 메시지 기록(모든 도구 호출과 그 결과 포함)이 모두 이 한도에 포함됩니다. 많은 파일을 읽거나, 많은 명령을 실행하거나, 단순히 오랫동안 대화를 이어 가는 장기 실행 에이전트는 결국 한도에 가까워집니다. 요청이 더 이상 들어가지 않으면 모델 제공자가 요청을 거부하고 세션이 멈춥니다.

Docker Agent는 이 문제를 **압축(compaction)**으로 해결합니다. 대화의 오래된 부분을 AI가 생성한 간결한 요약으로 바꿔 세션이 계속될 수 있도록 공간을 확보하는 방식입니다. 이 가이드에서는 사용할 수 있는 수단인 자동 압축, 필요할 때 실행하는 압축, 개별 도구 결과 잘라내기를 다루고, 세션이 어떤 상태인지 알 수 있도록 컨텍스트 게이지를 읽는 방법을 설명합니다.

## Docker Agent가 자동으로 압축하게 하기

기본적으로 모든 에이전트는 추정 토큰 사용량이 모델 컨텍스트 윈도의 **90%**를 넘으면 자신의 세션을 선제적으로 압축합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: A long-running research assistant
    instruction: You are a helpful assistant.
```

이 동작에는 별도의 구성이 필요 없으며 기본으로 켜져 있습니다. 다음 세 필드로 조정할 수 있습니다.

| 필드 | 위치 | 설명 |
| --- | --- | --- |
| `session_compaction` | 에이전트 | `false`로 설정하면 이 에이전트의 자동 압축을 완전히 비활성화합니다(선제적 임계값 트리거와 한도 초과 후 자동 복구 모두). 수동 `/compact` 명령은 계속 동작합니다. 기본값: `true`. |
| `compaction_threshold` | 에이전트 또는 모델 | 선제적 압축이 실행되는 컨텍스트 윈도의 비율(`0`보다 크고 `1` 이하)입니다. 모델에 설정한 값이 에이전트 수준 값보다 우선합니다. 기본값: `0.9`. |
| `compaction_model` | 에이전트, 모델 또는 제공자 | 압축(요약 생성) 호출을 보통 더 저렴하고 빠른 다른 모델에 위임합니다. 에이전트 수준 값이 가장 우선하고, 그다음이 모델 수준 값, 그다음이 제공자 수준 기본값입니다. |

임계값을 낮추면 더 일찍 압축되어 개별 요청이 더 작고 저렴하게 유지됩니다. 높이면 첫 요약이 이루어지기 전까지 더 많은 원문 기록이 컨텍스트에 유지됩니다.

```yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-4-5
    # Compact at 80% of the window instead of the default 90%.
    compaction_threshold: 0.8
```

압축 자체도 전체 대화를 모델에 전달하고 요약을 요청하는 모델 호출이며, 컨텍스트가 가장 클 때 실행되기 때문에 세션에서 가장 비싼 호출입니다. 여기에 주력 추론 모델을 쓸 이유는 거의 없습니다. 대신 `compaction_model`이 더 작은 모델을 가리키게 하세요. 다른 모든 호출은 계속 주 모델에서 실행됩니다.

```yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-4-5
    compaction_model: fast
  fast:
    provider: anthropic
    model: claude-haiku-4-5
```

!!! important "Important"

    **컨텍스트 윈도 불일치**

    `compaction_model`의 컨텍스트 윈도가 주 모델보다 **작으면** Docker Agent는 요약 호출이 항상 전체 대화를 받아들일 수 있도록 더 작은 윈도를 기준으로 압축을 실행합니다. 선제적 트리거가 주 모델의 윈도와 맞게 유지되도록 하려면 윈도가 주 모델 이상인 압축 모델을 함께 사용하세요.

    이 상한이 적용되면 `/context` 헤더와 사이드바의 컨텍스트 게이지에 표시됩니다. `/context` 헤더에는 "compaction cap: `<model>` • `<N>` tokens"라는 두 번째 줄이 표시되고, 사이드바에는 짧은 "⚠ capped" 표시가 나타납니다. Live sessions 행에는 상한 관련 문구가 표시되지 않습니다. 사이드바 표시에는 의도적으로 모델 이름이나 수치를 반복하지 않으며, 보고된 한도가 주 모델 자체의 윈도보다 작은 이유를 알려 주는 유일한 기준은 `/context` 헤더입니다.

세션이 축약되지 않은 전체 기록을 유지하기를 특별히 원하고 컨텍스트 한도에 도달할 위험을 감수할 수 있을 때만 압축을 비활성화하세요.

```yaml
agents:
  archivist:
    model: anthropic/claude-sonnet-4-5
    description: An assistant that never auto-compacts its sessions.
    instruction: You keep full conversation history and never lose context.
    session_compaction: false
```

전체 구성은 [`examples/compaction_model.yaml`](https://github.com/docker/docker-agent/blob/main/examples/compaction_model.yaml)과 [`examples/compaction_threshold.yaml`](https://github.com/docker/docker-agent/blob/main/examples/compaction_threshold.yaml)을 참고하고, 필드 수준의 자세한 내용은 모델 구성 레퍼런스의 [세션 압축 위임](../../configuration/models/index.md#delegating-session-compaction)을 참고하세요.

## 필요할 때 압축하기

자동 임계값에 도달할 때까지 기다릴 필요는 없습니다. 두 가지 TUI 명령으로 직접 제어할 수 있습니다.

- **`/compact`**: 컨텍스트 윈도가 얼마나 찼는지와 관계없이 현재 세션의 기록을 즉시 요약하고 압축합니다. 이전 세부 내용이 필요 없는 새 작업 단계를 시작하기 전에 유용합니다.
- **`/context`**: 컨텍스트 윈도 분석 화면을 엽니다. 범주별 추정 토큰 수(시스템 프롬프트, 도구 정의, 프롬프트 파일, 메시지, 도구 결과, 압축 요약), 현재 세션과 실행 중인 모든 하위 에이전트 세션을 각각의 컨텍스트 한도와 함께 나열하는 **Live sessions** 보기, 첨부 파일과 프롬프트 파일의 파일별 목록을 보여 줍니다. 압축이 실행된 적이 있으면 대화 상자에 가장 최근 압축 요약의 원문도 표시되며, 강제 줄바꿈은 유지하고 긴 줄은 대화 상자 너비에 맞춰 자동으로 줄을 바꿉니다.

`/context`에서 화살표 키로 실행 중인 세션을 선택하고 <kbd>Enter</kbd>를 누르면 해당 세션을 명시적으로 압축합니다. 주 세션뿐 아니라 하위 에이전트의 세션도 가능합니다. 에이전트 간 압축은 이 방법으로만 이루어집니다. 유휴 상태를 계기로 하위 에이전트 세션을 자동 압축하는 기능은 없으므로, 오래 실행되는 백그라운드 에이전트는 사용자가 계속 제어할 수 있습니다. 요청은 대상 세션 자체의 실행 루프에 대기열로 추가되고 모델 턴 사이의 다음 안전한 지점에서 적용되므로, 진행 중인 턴을 손상시키지 않습니다.

```bash
$ docker agent run agent.yaml
# ... work for a while ...
# Type /context to see the current breakdown, or /compact to summarize now
```

## 도구 결과를 잘라내 공간 절약하기

압축은 대화 전체를 한 번에 다룹니다. 전체 빌드 로그나 큰 파일 덤프처럼 지나치게 큰 도구 결과 몇 개가 대부분을 차지하는 세션에서는, 다음 세 가지 에이전트 수준 필드를 사용해 압축에 이르기 전에 영향을 제한할 수 있습니다.

| 필드 | 제한 대상 | 동작 |
| --- | --- | --- |
| `max_tool_result_tokens` | 세션에 추가되는 시점의 각 도구 결과 | 너무 큰 결과는 **가운데부터** 잘립니다. 보통 가장 유용한 정보가 담긴 앞부분과 끝부분은 유지되고, 제거된 가운데는 잘림 표시로 대체됩니다. |
| `max_old_tool_call_tokens` | **오래된** 도구 호출 인수와 결과의 총 한도 | 오래된 도구 호출이 한도를 초과하면 내용 전체가 자리 표시자로 대체됩니다. 아직 관련 있는 최근 호출은 건드리지 않고 컨텍스트 공간을 확보합니다. |
| `num_history_items` | 기록에 유지되는 시스템 메시지 이외의 대화 메시지 수 | 토큰 한도가 아니라 메시지 **개수** 제한입니다. 개수를 초과하면 보호되지 않는 가장 오래된 메시지부터 삭제됩니다. **시스템 메시지와 사용자 메시지는 항상 보호**되며 이 제한에 포함되거나 이 제한으로 제거되지 않습니다. 따라서 구성된 기록이 `num_history_items`를 초과할 수 있고, 긴 단일 턴 에이전트 루프에서도 모든 사용자 메시지가 남습니다. |

`max_tool_result_tokens`와 `max_old_tool_call_tokens`는 `len/4` 토큰으로 근사합니다(토큰당 약 4자라는 업계의 경험칙). `num_history_items`는 토큰이 아니라 메시지 수를 셉니다. 세 가지 모두 기본적으로 비활성화되어 있습니다(`0`). 활성화하려면 양수 값을 설정하세요.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: An assistant whose tool results are capped at ~2000 tokens each.
    instruction: |
      You are a helpful assistant with shell access. Very large command
      outputs are truncated in the middle — the beginning and end are
      always preserved, and a marker shows where content was removed.
    max_tool_result_tokens: 2000
    toolsets:
      - type: shell
```

!!! tip "Tip"

    **둘 다 함께 사용하기**

    `max_tool_result_tokens`는 각 결과가 기록되는 순간 크기를 제한하고, `max_old_tool_call_tokens`는 더 이상 최신이 아닌 호출에서 공간을 회수합니다. 도구를 많이 사용하는 에이전트(셸, 파일 시스템)에서 둘을 함께 사용하면 압축 임계값에 가까워지기 훨씬 전부터 세션을 가볍게 유지할 수 있습니다.

전체 예시는 [`examples/max_tool_result_tokens.yaml`](https://github.com/docker/docker-agent/blob/main/examples/max_tool_result_tokens.yaml)을, 전체 필드 레퍼런스는 [에이전트 구성](../../configuration/agents/index.md#properties-reference)을 참고하세요.

## 컨텍스트 게이지 읽기

TUI 사이드바의 토큰 사용량 영역(그리고 [lean TUI](../../features/tui/index.md#lean-tui) 상태 줄의 채움 막대)은 세션이 압축 임계값에 가까워질수록 색이 단계적으로 바뀌므로, 요청이 실패하기 전에 문제를 미리 알아볼 수 있습니다.

| 상태 | 색 | 조건 |
| --- | --- | --- |
| 정상 | (기본값) | 사용량이 압축 임계값의 75% 미만 |
| 경고 | 주황색 | 사용량이 압축 임계값의 75% 이상 |
| 위험 | 빨간색 | 사용량이 압축 임계값의 95% 이상 |

압축이 실행되는 동안에는 백분율 대신 **"compacting…"** 표시가 나타납니다. 토큰 수는 lean TUI 상태 줄에 계속 표시됩니다. 이 기준은 에이전트에 구성된 `compaction_threshold`(기본값 `0.9`)에 비례하므로, 값을 사용자 지정해도 예측 가능한 시각적 여유가 유지됩니다. 예를 들어 `compaction_threshold: 0.8`인 세션은 67.5%가 아니라 사용량 60%(0.8의 75%)에서 주황색으로 바뀝니다.

이 백분율을 이루는 전체 범주별 분석은 언제든지 `/context`를 열어 확인할 수 있습니다.

## 압축 전후의 비용

압축은 기록을 요약하지만, 세션에서 실제로 발생한 비용을 초기화하지는 않습니다. 세션 비용 추적은 **압축 전후로 단조 증가**합니다. 요약된 대화 자체는 더 작아지더라도 누적 합계는 계속 올라가기만 합니다. 압축 실행 전이든 후든 언제든지 `/cost`로 현재 내역을 확인하세요.

## 관련 항목: 지연된 도구 로딩

압축과 결과 잘라내기는 이미 세션에 있는 컨텍스트를 관리합니다. 반면 많은 MCP 서버나 수백 개의 도구처럼 큰 도구 세트가 **시작** 컨텍스트를 부풀리고 있다면 [지연된 도구 로딩](../../configuration/tools/index.md#deferred-tool-loading)을 살펴보세요. 도구 세트의 도구를 시작할 때 바로 등록하지 않고 필요할 때 등록합니다.
