<!-- 원문: https://docs.langchain.com/langsmith/run-priority | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실행 우선순위 지정하기

긴급한 실행이 먼저 시작되도록 각 스레드에 우선순위를 설정합니다.

실행 우선순위는 대기 중인 실행 가운데 어떤 것이 먼저 시작될지 결정하므로, 대화형 채팅 같은 긴급한 작업이 예약된 작업 같은 백그라운드 작업보다 먼저 시작됩니다.

!!! note

    실행 우선순위는 베타 단계이며 Python 그래프에서만 사용할 수 있습니다.

## 실행 우선순위를 사용하는 이유

Agent Server 배포는 여러 그래프를 제공할 수 있으며, 모든 실행은 하나의 큐와 하나의 워커 슬롯 풀을 공유합니다. 실행 우선순위가 없으면 큐는 선착순으로 동작하므로, 백그라운드 실행이 몰리면 대화형 채팅이 그 뒤에서 기다리게 됩니다.

실행 우선순위를 사용하면 서버에서 실행되는 Python 함수에서 각 스레드의 우선순위를 설정합니다. 모든 워커 슬롯이 사용 중이면 가장 긴급한 우선순위의 대기 실행이 다음에 시작됩니다. 이미 슬롯을 차지한 실행은 슬롯을 유지합니다.

![모든 워커 슬롯이 사용 중일 때 두 규칙에 따른 같은 대기열. 선착순에서는 우선순위 -5인 채팅 실행이 줄 맨 뒤에서 우선순위 5인 배치 실행 아홉 개 뒤에 기다립니다. 실행 우선순위를 사용하면 채팅 실행이 줄 맨 앞으로 이동해 다음에 비는 슬롯을 차지합니다.](../../langsmith/img/run-priority-waiting-line.png.webp)

## 실행 우선순위 구성하기

### 0단계. 실행 우선순위를 지원하도록 의존성 구성하기

실행 우선순위에는 Agent Server 0.18.0 이상(`langgraph-api>=0.18.0`)과 새 빌드의 기본값인 `langgraph-sdk>=0.4.12`가 필요합니다. 이미지를 직접 빌드한다면 `langgraph-cli>=0.4.38`을 사용하세요. 이전 버전은 오류 없이 `priority` 섹션을 무시합니다.

### 1단계. 우선순위 함수 작성하기

`langgraph.json` 옆에 `priority.py`를 만들고, [Priority](https://reference.langchain.com/python/langgraph-sdk/priority/Priority) 인스턴스의 `@priority.assign`으로 비동기 함수를 데코레이트합니다.

```python
from langgraph_sdk import Priority

priority = Priority()

@priority.assign
async def assign(ctx: Priority.types.PriorityContext):
    if ctx.cron_id is not None:
        return {"priority": 3}  # Scheduled jobs wait behind other runs
    if ctx.assistant_metadata.get("workload") == "chat":
        return {"priority": -3}  # Interactive chat starts first
    return None  # Every other run uses the default priority, 0
```

함수는 다음 필드가 있는 [PriorityContext](https://reference.langchain.com/python/langgraph-sdk/priority/types/PriorityContext)를 받습니다.

- **`user`와 `permissions`**: 인증된 사용자와 그 권한입니다. 크론이 시작한 실행의 경우 크론의 소유자입니다.
- **`thread_id`와 `thread_metadata`**: 스레드와 그 메타데이터로, 실행이 추가하는 메타데이터를 포함합니다. 스레드가 없는 실행에서는 `thread_id`가 `None`입니다.
- **`assistant_id`, `graph_id`, `assistant_metadata`**: 어시스턴트, 그 그래프, 어시스턴트의 메타데이터입니다.
- **`run_metadata`**: 실행의 메타데이터입니다.
- **`cron_id`**: 실행을 시작한 크론의 ID 또는 `None`입니다.

함수는 [PrioritySettings](https://reference.langchain.com/python/langgraph-sdk/priority/types/PrioritySettings) 딕셔너리를 반환하거나, 기본값을 사용하려면 `None`을 반환합니다.

- **`priority`**: -5에서 5까지의 정수입니다. 기본값은 0입니다.
- **`fairness_group`**: 최대 256자의 문자열입니다. 기본값은 `"default"`입니다. 사용자 지정 암호화를 사용하더라도 서버는 이를 스레드에 암호화하지 않고 저장하므로, 개인 데이터 대신 불투명한 ID를 사용하세요. 향후 공정성을 지원하기 위해 계획된 필드이며 현재는 실행 순서에 영향을 주지 않습니다.

### 2단계. `langgraph.json`에 함수 추가하기

`path`가 `Priority` 인스턴스를 가리키는 `priority` 섹션을 추가합니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./agent.py:graph"
  },
  "priority": {
    "path": "./priority.py:priority"
  }
}
```

### 3단계. 다시 빌드하고 배포하기

[호스팅 환경](deploy-overview.md)에서 평소 하던 대로 다시 빌드하고 배포합니다.

!!! note

    LangSmith Cloud에서는 GCP US 리전의 배포가 `priority` 섹션을 적용합니다. 다른 Cloud 리전의 배포는 아직 적용하지 않습니다.

## 모범 사례

- **우선순위 사이에 여유 두기**: 대화형 작업에는 -3, 기본값에는 0, 백그라운드 작업에는 3처럼 간격을 둔 몇 개의 값으로 시작하세요. 그러면 필요가 바뀔 때 위아래로 우선순위를 추가할 수 있습니다.
- **함수를 가볍게 유지하기**: 함수는 비동기여야 하며, 스레드의 첫 실행이 만들어지기 전에 API 서버에서 실행됩니다. 네트워크 요청 같은 느린 호출을 피하세요. 동기 HTTP 요청 같은 블로킹 호출은 그 서버의 모든 요청을 멈추게 합니다.
- **직접 제어하는 값을 기준으로 우선순위 정하기**: 실행의 우선순위를 설정하는 API 필드는 없습니다. 함수가 호출자가 보내는 메타데이터를 읽으면 호출자가 결과에 영향을 줄 수 있으므로, 직접 제어하는 인증된 사용자나 어시스턴트 메타데이터를 사용하는 편이 좋습니다.

## 자주 묻는 질문

### 실행 우선순위는 어떻게 동작하나요?

우선순위는 -5에서 5까지의 정수입니다. -5가 가장 먼저, 5가 가장 나중에 시작되며 0이 기본값입니다. 워커 슬롯이 비면 가장 긴급한 우선순위의 대기 실행이 시작되고, 우선순위가 같은 실행은 실행 예정 시점이 된 순서대로 시작됩니다. 우선순위는 모든 워커 슬롯이 사용 중일 때만 의미가 있습니다. 슬롯이 비어 있으면 우선순위와 관계없이 실행이 바로 시작됩니다.

우선순위 함수는 스레드의 첫 실행 시점에 스레드의 우선순위를 한 번 설정하며, 그 스레드의 이후 모든 실행이 이 값을 사용합니다. 이미 있는 스레드는 함수를 배포한 뒤 다음 실행에서 우선순위를 받으며, 함수의 새 버전은 아직 실행되지 않은 스레드에만 적용됩니다. 우선순위는 스레드에서 실행이 처리되는 방식을 바꾸지 않습니다. 스레드는 여전히 오래된 것부터 한 번에 하나씩 실행하며, 진행 중인 실행이 중지되는 일은 없습니다.

나중으로 예약된 실행은 예정 시각부터 자신의 우선순위로 경쟁합니다. 우선순위는 시간이 지나도 높아지지 않으므로, 더 긴급한 우선순위의 부하가 계속되면 덜 긴급한 우선순위의 실행이 무기한 기다릴 수 있습니다. 우선순위 함수가 없으면 모든 실행의 우선순위는 0이며 이전과 같은 순서로 시작됩니다.

### 우선순위 함수가 실패하면 어떻게 되나요?

함수가 예외를 발생시키거나, 알 수 없는 키 또는 -5에서 5를 벗어난 우선순위처럼 유효하지 않은 결과를 반환하면 서버는 실행을 만들지 않고 500 오류를 반환합니다. 직접 정한 상태 코드로 실행을 거부하려면 [HTTPException](https://reference.langchain.com/python/langgraph-sdk/auth/exceptions/HTTPException)을 발생시키세요. 어느 경우든 아무것도 저장되지 않으므로 스레드의 다음 실행에서 함수가 다시 호출됩니다.

### 실행 우선순위가 켜져 있는지 어떻게 확인하나요?

- **서버 로그**: 시작할 때 서버가 `Loaded priority callback from path ...`를 기록합니다. 함수를 불러올 수 없으면 서버가 시작되지 않으므로, 잘못된 경로는 매 실행이 아니라 배포 시점에 드러납니다.
- **스레드**: 스레드의 첫 실행 이후 스레드를 읽으면 `run_priority`와 `fairness_group`이 반환됩니다.

`langgraph dev`는 우선순위 함수를 호출하고 결과를 저장하지만, 도착한 순서대로 실행을 시작합니다. 우선순위 순서대로 실행이 시작되는 것을 보려면 배포에서 테스트하세요.

### 실행 우선순위를 어떻게 모니터링하나요?

우선순위 함수가 구성되어 있는 동안 서버는 -5에서 5까지의 `priority` 레이블과 함께 다음 큐 지표를 보고합니다.

- `lg_api_num_startable_runs`: 지금 시작할 수 있는 실행으로, 진행 중인 실행이 없는 스레드에서 각 스레드의 가장 오래된 실행 예정 실행입니다.
- `lg_api_startable_runs_wait_time_max`와 `lg_api_startable_runs_wait_time_med`: 그 실행들이 실행 예정 시점부터 기다린 시간의 최댓값과 중앙값(초)입니다.
- `lg_api_num_running_runs_by_priority`: 진행 중인 실행입니다.

덜 긴급한 우선순위에서 대기 시간이 늘어나면, 더 긴급한 우선순위의 지속적인 부하 뒤에서 기다리는 실행이 있다는 뜻입니다.

### 실행 우선순위를 어떻게 끄나요?

`langgraph.json`에서 `priority` 섹션을 제거한 다음 다시 빌드하고 배포합니다. 그러면 모든 새 실행의 우선순위가 0이 됩니다. 이미 기다리고 있던 실행은 만들어질 때의 우선순위를 유지합니다. 스레드는 저장된 우선순위를 유지하며, 함수를 다시 추가하면 다시 적용됩니다.

## 함께 보기

- [설정 파일 레퍼런스](cli.md#configuration-file)
- [`Priority` 레퍼런스](https://reference.langchain.com/python/langgraph-sdk/priority/Priority)
- [스레드 사용하기](use-threads.md)
