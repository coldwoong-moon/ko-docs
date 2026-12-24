<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/budget/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 예산

_한 번의 실행이 사용할 수 있는 비용, 토큰, 작업 시간을 제한합니다._

## 개요

예산은 실행에 상한을 설정합니다. 상한을 넘으면 정확히 어떤 제한에 걸렸는지 알려 주는 메시지와 함께 실행이 중지되며, TUI는 실행이 진행되는 동안 소비량을 실시간으로 추적합니다.

모든 제한은 선택 사항이고 설정하지 않은 제한은 무제한이므로 비용, 토큰, 시간 또는 이들의 어떤 조합이든 제한할 수 있습니다. 예산을 전혀 선언하지 않으면 실행에 예산이 적용되지 않으며, 이것이 기본값입니다.

예산을 선언하는 방법은 두 가지이며, 함께 사용할 수 있습니다.

| 블록 | 범위 |
| --- | --- |
| `budget` | 실행 전체에 적용되는 하나의 상한으로, 모든 에이전트의 사용량이 청구됩니다. |
| `budgets` | 에이전트가 이름으로 선택해 참여하는 이름 있는 예산입니다. |

### 실행 전체 예산

```yaml
agents:
  root:
    model: openai/gpt-4o-mini
    description: An agent on a short leash.
    instruction: You are a helpful assistant.

budget:
  max_cost: 0.50
  max_tokens: 100000
  max_time: 10m
```

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `max_cost` | number | 최대 지출(USD). |
| `max_tokens` | integer | 최대 누적 토큰 수: 새 입력, 캐시 읽기, 캐시 쓰기, 출력. |
| `max_time` | string | 에이전트가 작업하는 데 쓰는 최대 시간. Go duration 형식(`10m`, `30s`, `1h30m`)입니다. |

### 이름 있는 예산

최상위 `budgets` 키 아래에 이름별로 예산을 정의한 다음, 각 에이전트가 자신의 `budgets` 필드에 이름을 나열해 참여하도록 합니다. 필드는 동일한 세 가지입니다.

```yaml
budgets:
  shell-work:
    max_cost: 0.03
    max_tokens: 8000
  research:
    max_time: 1m

agents:
  root:
    model: openai/gpt-4o-mini
    description: Does shell work.
    instruction: You are a helpful assistant.
    budgets: [shell-work]
  researcher:
    model: openai/gpt-4o-mini
    description: Answers questions.
    instruction: You answer questions concisely.
    budgets: [shell-work, research]
```

에이전트는 여러 예산을 나열할 수 있습니다. 모두 적용되며, 가장 먼저 소진되는 예산이 실행을 중지합니다. 실행 전체 `budget`은 이름 있는 예산에 더해 적용되므로, 먼저 바닥나는 쪽이 실제 상한이 됩니다.

정의되지 않은 예산 이름을 참조하면 구성 오류가 되며, 에이전트를 조용히 무제한으로 두지 않고 파싱 시점에 잡아냅니다.

## 이름 하나는 공유하는 하나의 예산

여러 에이전트가 같은 예산 이름을 참조하면 각자 사본을 갖는 것이 아니라 **같은** 상한에서 꺼내 씁니다. 위 예에서 `root`와 `researcher`는 `shell-work`를 공유하므로 둘이 합쳐 `$0.03`을 넘게 쓸 수 없습니다.

이는 의도된 동작이며, 예산을 둘 가치가 있는 이유 그 자체입니다. 에이전트마다 자체 한도를 받는다면 N개의 하위 에이전트로 분산하는 것만으로 `max_cost` × N을 쓸 수 있고, 상한이 가장 필요한 워크로드에서 상한이 아무 의미도 없게 됩니다.

서로 독립적인 예산이 필요하면 에이전트에 **서로 다른 예산 이름**을 지정하세요.

실행 전체 `budget`에도 같은 원리가 적용됩니다. 실행 안의 모든 하위 세션(전달된 작업, 하위 에이전트, 스킬)은 그 하나의 지갑에서 지출합니다.

압축(compaction) 모델 호출도 실행 전체 예산과 압축되는 에이전트의 이름 있는 예산에 포함되며, 전용 압축 모델을 구성한 경우에도 마찬가지입니다. 예산이 소진되면 LLM 기반 압축을 건너뜁니다. 훅이 제공한 요약은 토큰을 쓰지 않고 여전히 적용할 수 있습니다.

## 범위: 예산은 세션 전체에 걸침

지출은 보내는 모든 메시지에 걸쳐 **세션**이 유지되는 동안 누적되며, Enter를 누를 때마다 재설정되지 않습니다. 메시지마다 다시 쓸 수 있는 `max_cost: 0.50`은 전혀 상한이라고 할 수 없습니다.

새 세션을 시작하면 새 예산이 시작됩니다. 예산은 세션별 상한이며, 여러 세션에 걸친 평생 할당량이 아닙니다.

`docker agent serve api`의 네이티브 런타임은 해당 세션의 런타임이 로드되어 있는 동안 여러 요청에 걸쳐 실행 전체 예산과 이름 있는 예산을 모두 적용합니다. 에이전트 전환과 위임된 하위 세션은 구성된 지갑을 공유하고, 관련 없는 세션은 독립적인 한도를 갖습니다.

예산 카운터는 메모리에만 있으며 영구적인 할당량이 아닙니다. API 서버를 다시 시작하거나 다른 방식으로 런타임을 재구성하면, 저장된 대화 기록과 비용 합계를 재개하는 경우에도 카운터가 새로 시작됩니다. 외부 `harness:` 실행은 네이티브 예산 적용 루프를 사용하지 않습니다.

!!! note "Note"

    `max_time`은 세션을 연 이후의 실제 경과 시간이 아니라 에이전트가 실제로 **작업**하는 데 쓴 시간, 즉 턴 소요 시간의 합을 측정합니다. 예산은 세션 전체에 걸치고 사용자가 읽고 입력하는 동안 세션은 유휴 상태이므로, 실제 경과 시간을 쓰면 커피를 마시는 사이에 예산이 만료될 수 있습니다. TUI를 10분 동안 열어 두기만 해도 에이전트가 아무 일도 하지 않았는데 다음 메시지가 `2m`인 `max_time`에 즉시 걸리게 됩니다.

## 실행을 중지하는 조건

실행 전체 제한이든 이름 있는 제한이든 하나라도 넘으면 실행이 중지되고 다음이 생성됩니다.

- 트랜스크립트에 제한과 수치를 알려 주는 어시스턴트 메시지
- `budget`, `limit`, `used`, `max`, `config_path`와, `stop_message` 아래에 어시스턴트 중지 메시지 자체(에이전트 이름, 역할, 내용, 타임스탬프만)를 담은 `budget_exceeded` 이벤트
- `warning` 수준의 `notification` 훅
- 스트림 종료 사유 `budget_exceeded`. 덕분에 텔레메트리에서 중지된 실행과 완료된 실행을 구분할 수 있습니다.

메시지에는 값을 올려야 할 정확한 YAML 경로가 표시되므로, 여러 예산 중 어느 것에 걸렸는지 모호하지 않습니다.

```text
Execution stopped after reaching the configured budgets.shell-work.max_cost
limit (used $0.0312 of $0.0300).
```

[`max_iterations`](../agents/index.md)와 달리 예산에 의한 중지는 **최종적**이며, 계속할지 묻는 프롬프트가 없습니다. 예산은 의도적으로 설정한 상한이므로, 올리려면 대화 상자에 답하는 것이 아니라 구성을 편집해야 합니다.

## 평가 출력의 예산 중지

예산이 있는 에이전트를 `docker agent eval`로 실행하면 예산 중지는 구조화된 종료로 기록됩니다. 이는 오류가 아니며 일반적인 스트림 중지와도 구분됩니다. 실행 출력 JSON은 이를 해당 세션의 선택적 `eval_result.termination` 객체로 노출합니다.

```json
"eval_result": {
  "passed": true,
  "termination": {
    "reason": "budget_exceeded",
    "budget": "run",
    "limit": "max_cost",
    "used": "$0.0312",
    "max": "$0.0300",
    "config_path": "budget.max_cost",
    "message": "Execution stopped after reaching the configured budget.max_cost limit (used $0.0312 of $0.0300)."
  }
}
```

- `reason`은 항상 `budget_exceeded`입니다. 다른 필드는 선택 사항이며 허용 목록을 거쳐 런타임의 `budget_exceeded` 이벤트에서 복사됩니다. `budget`, `limit`, `used`, `max`, `config_path`, `message`만 가져오며, 각각 정제되고(잘못된 UTF-8과 제어 문자 제거, 길이 제한) 없거나 쓸 수 없으면 생략됩니다.
- 저장된 세션(SQLite 데이터베이스와 세션 JSON)은 중지 표시를 시간순 위치에 유지하며, 그 뒤에 이벤트에 포함된 `stop_message`로 다시 만든 어시스턴트 중지 메시지가 정확히 한 번 이어집니다(여기서도 에이전트 이름, 역할, 내용, 타임스탬프만 가져오며 같은 방식으로 정제합니다). 이벤트에 쓸 수 있는 `stop_message`가 없으면 표시만 단독으로 남으며, `termination.message`로부터 아무것도 만들어 내지 않습니다.
- 종료 정보는 참고용이며 `passed`, `failures`, `error`를 변경하지 않습니다. 정상적으로 완료되었거나 오류로 실패한 실행에는 `termination` 필드가 없을 뿐이며, 이 필드가 생기기 전에 작성된 이전 출력도 변경 없이 로드됩니다.

## TUI에서 지출 추적하기

사이드바의 Token Usage 패널은 활성화된 모든 예산을 이름별로 나열하고, 선언된 각 상한 대비 소비량을 보여 줍니다.

```text
run        $0.12/$0.50 · 12.3K/100.0K · 2m14s/10m
shell-work $0.09/$0.10 · 4.3K/20.0K
```

구성한 상한만 표시됩니다. 각 수치는 사이드바가 공유하는 게이지 색 구간에 따라 색이 지정됩니다. 컨텍스트 게이지가 압축에 가까워질 때 쓰는 것과 같은 구간입니다. 따라서 예산은 상한에 이르기 훨씬 전에 호박색으로, 상한 직전에 빨간색으로 바뀌며, 곧 중지될 실행을 중지되기 전에 알아볼 수 있습니다.

누가 무엇을 썼는지 에이전트별로 보려면 `/settings` → Appearance에서 **Sidebar info mode**를 `Detailed`로 설정하세요. 그러면 Agents 섹션이 각 에이전트의 비용을 effort, 컨텍스트와 함께 보여 줍니다. 예산 줄은 의도적으로 이 내역을 반복하지 않습니다. 같은 숫자를 두 번 표시하면 사이드바의 가장 좁은 열이 복잡해지기 때문입니다. 에이전트별 내역은 프로그램에서 사용할 수 있도록 `budget_usage` 이벤트에 여전히 담기며, `/cost`에는 **By Agent** 섹션이 있습니다.

## 제한 사항과 주의점

### 가격이 없는 모델은 `max_cost`에 포함되지 않음

런타임이 가격을 매길 수 있는 응답만 `max_cost`에 포함됩니다. 가격 데이터가 없는 모델, 즉 알 수 없는 모델 ID나 로컬 또는 비공개 배포 같은 사용자 지정 엔드포인트는 더할 만한 정확한 숫자가 없으므로 아무것도 더하지 않습니다.

이러한 실행에서는 지출이 보이지 않는다는 이유로 조용히 낮은 값을 표시하는 대신, 경고를 내보내고 TUI가 수치에 `(unpriced spend)`를 표시합니다. 사용자 지정 엔드포인트를 포함하려면 모델 수준의 [`cost`](../models/index.md#custom-token-pricing) 블록으로 가격을 명시적으로 지정하세요.

```yaml
models:
  local:
    provider: openai
    model: my-model
    base_url: http://localhost:8000/v1
    cost:
      input: 0.15
      output: 0.60

agents:
  root:
    model: local
    description: A locally-served agent with real cost accounting.
    instruction: You are a helpful assistant.

budget:
  max_cost: 0.50
```

### 제한은 턴 경계에서 확인됨

실행은 턴 사이에 확인되므로, 최대로 이미 진행 중인 턴만큼 초과할 수 있습니다. 특히 `max_time`은 이미 시작된 모델 호출이나 도구를 중단하지 않으며, 제한에 도달한 뒤 첫 번째 경계에서 실행이 중지됩니다.

이는 [`max_iterations`](../agents/index.md)와 같은 세분성이며, 상한 검사를 스트리밍 핫 패스 밖에 둡니다. 제한은 절대 넘어서는 안 되는 정확한 숫자가 아니라 약간 여유를 두고 설정하세요.

### 여기의 `max_tokens`는 모델의 `max_tokens`가 아님

예산의 `max_tokens`는 실행 전체의 **누적** 토큰 수입니다. 새 입력, 캐시 읽기 입력, 캐시 쓰기 입력, 출력이 모두 포함됩니다. 단일 응답의 출력을 제한하는 공급자 또는 모델 수준의 [`max_tokens`](../models/index.md)와는 관련이 없습니다.

세션의 컨텍스트 길이와도 다릅니다. 컨텍스트 길이는 압축하면 재설정되지만 예산은 계속 집계됩니다.

## 예제

비용만 제한하고 실행 시간은 필요한 만큼 허용합니다.

```yaml
agents:
  root:
    model: openai/gpt-4o
    description: A cost-capped agent.
    instruction: You are a helpful assistant.

budget:
  max_cost: 5.00
```

무인 작업의 작업 시간을 제한합니다.

```yaml
agents:
  root:
    model: openai/gpt-4o-mini
    description: A time-boxed agent.
    instruction: You are a helpful assistant.
    toolsets:
      - type: shell

budget:
  max_time: 15m
```

실행 가능한 구성은 [`examples/budget.yaml`](https://github.com/docker/docker-agent/blob/main/examples/budget.yaml)을 참고하세요.
