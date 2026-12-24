<!-- 원문: https://docs.langchain.com/oss/python/langgraph/backward-compatibility | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 하위 호환성

진행 중인 실행을 깨뜨리지 않고 프로덕션의 LangGraph 그래프 코드를 업데이트합니다.

프로덕션 소프트웨어는 변경되기 마련입니다. 새로운 요구 사항, 버그 수정, 리팩터링은 결국 모두 그래프 코드에 반영됩니다. LangGraph는 기존 스레드에 대해 [저장된](persistence.md) 상태를 가지고 최신 배포 그래프를 실행하므로, 내보내는 모든 변경은 사실상 기존 체크포인트에 대해 하위 호환성을 지켜야 하는 API 변경과 같습니다.

실행을 시작할 때의 코드 버전에 고정하는 워크플로 엔진과 달리, LangGraph는 새 스레드와 체크포인트에서 재개하는 스레드를 가리지 않고 *모든* 스레드에 최신 그래프를 즉시 적용합니다. 별도의 절차 없이 버그 수정이 진행 중인 대화와 에이전트에 반영되므로 편리합니다. 하지만 각 변경이 이전 버전의 코드로 시작한 실행과 어떻게 상호작용하는지 따져 봐야 한다는 뜻이기도 합니다.

주의해야 할 호환성 문제는 세 가지 범주이며, 대략 마주치게 되는 순서는 다음과 같습니다.

1. [기술적 호환성](#technical-compatibility): 가장 흔합니다. 새 코드가 기존 상태에 대해 여전히 로드되고 실행되어야 합니다.
2. [비즈니스 호환성](#business-compatibility): 덜 흔합니다. 코드가 바뀌었더라도 기존 실행은 이전 비즈니스 로직을 계속 따라야 합니다.
3. [비결정성](#non-determinism): [Functional API](functional-api.md)에만 해당합니다.

!!! tip

    런타임이 기본으로 지원하는 그래프 토폴로지와 상태 변경의 간단한 요약은 [그래프 마이그레이션](graph-api.md#graph-migrations)을 참고하세요. 이 페이지의 나머지 부분에서는 변경이 그 지원 범위를 벗어날 때 적용할 수 있는 패턴을 다룹니다.

## 기술적 호환성

기술적 호환성은 마이크로서비스에서 호환성을 깨는 API 변경에 해당합니다. 여기서 "API"는 그래프 코드와, 기존 스레드에 대해 [체크포인터](checkpointers.md#checkpointer-libraries)가 이미 저장한 데이터 사이의 계약입니다. 스레드가 재개되면 LangGraph는 저장된 상태를 역직렬화하고, 이름으로 노드에 전달하며, 노드가 상태 스키마에 맞는 값을 반환할 것으로 기대합니다.

흔한 기술적 비호환 변경은 다음과 같습니다.

- **노드 이름 변경이나 제거**. 스레드가 그 노드에서 멈춰 있거나 그 노드에 막 들어가려는 상태일 때 문제가 됩니다. 예를 들어 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)에서 멈춰 있거나, 체크포인트에 저장된 조건부 에지가 여전히 이전 이름으로 라우팅하는 경우입니다. 재개할 때 LangGraph가 저장된 이름의 노드를 찾을 수 없어 실행이 실패합니다. 실행 재개의 시작 지점은 실행이 멈춘 노드의 처음이므로, 노드가 없으면 재개할 곳이 없습니다.
- **상태 키 이름 변경이나 제거**. 이전 체크포인트에 그 키가 여전히 들어 있거나 이후 노드가 여전히 그 키를 읽는 경우입니다.
- **상태 필드 제약 강화**. `Optional` 필드를 필수로 만들거나, 타입을 좁히거나, 기본값 없이 새 필수 필드를 추가하는 경우입니다. 기존 체크포인트는 새 스키마를 만족하지 못합니다.

에지 토폴로지 자체는 체크포인트에 저장되지 *않습니다*. 계속 존재하는 노드 사이의 에지를 추가, 제거, 변경하는 것은 진행 중인 스레드에 안전합니다. [그래프 마이그레이션](graph-api.md#graph-migrations) 요약에 따르면, 중단된 스레드를 깨뜨릴 수 있는 토폴로지 변경은 노드 이름 변경이나 제거뿐입니다.

### 권장 패턴

- 새 상태 필드는 `NotRequired`(또는 `Optional[...] = None`)로 추가해 이전 체크포인트가 계속 검증을 통과하도록 합니다.

    ```python hl_lines="6"
    from typing import NotRequired
    from typing_extensions import TypedDict

    class State(TypedDict):
        messages: list
        summary: NotRequired[str]
    ```

- 제거는 사용 중단으로 취급합니다. 어떤 노드도 읽지 않더라도 최소 한 번의 드레인 주기 동안은 상태에 필드 정의를 남겨 두어 기존 체크포인트가 계속 로드되게 합니다.
- 이름 변경은 *추가한 뒤 제거*하는 방식으로 합니다. 이전 필드나 노드 옆에 새 것을 추가하고, 사용 중단 기간 동안 양쪽에 모두 쓰거나 라우팅한 다음, 진행 중인 스레드가 이전 것에 의존하지 않음을 확인하고 제거합니다.
- 노드 함수가 알 수 없는 키를 허용하도록 유지합니다. `TypedDict`는 런타임에 추가 키를 무시하므로, 노드가 없는 키를 명시적으로 읽지 않는 한 이전 코드 버전에서 남은 상태 때문에 예외가 발생하지 않습니다.
- 배포하기 전에 스테이징 배포에서 [타임 트래블](use-time-travel.md)과 [`graph.get_state`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state)를 사용해 기존 스레드를 새 코드로 표본 점검합니다.

### 진행 중인 스레드 찾기

노드를 제거하거나, 상태 키 이름을 바꾸거나, 이전 스레드가 감당할 수 없는 변경을 하기 전에, 곧 없앨 코드 버전에 머물러 있는 스레드가 있는지 알아야 합니다. LangGraph 자체는 스레드 상태에 대한 검색 인덱스를 유지하지 않으므로, 답은 그래프가 실행되는 곳에 따라 다릅니다.

**[LangSmith에 배포](https://docs.langchain.com/langsmith/deploy-overview)하는 경우.** Agent Server의 스레드 검색을 사용해 상태(status)로 필터링합니다. `status` 필드는 `idle`, `busy`, `interrupted`, `error`를 받으므로 `interrupted`나 `busy` 스레드를 한꺼번에 조회할 수 있으며, 필요하면 메타데이터 필터로 좁힐 수 있습니다. [스레드 상태로 필터링](https://docs.langchain.com/langsmith/use-threads#filter-by-thread-status)과 [스레드 목록 조회](https://docs.langchain.com/langsmith/use-threads#list-threads)를 참고하세요.

**LangGraph가 실행되는 모든 곳.** [LangSmith 추적](observability.md)으로 프로덕션에서 어떤 노드에 진입하고 빠져나오는지 모니터링합니다. 노드나 상태 필드에 활성 코드 경로가 더 이상 도달하지 않는다는 것을 보여 주는 가장 믿을 만한 신호입니다.

**이미 `thread_id`가 있는 경우.** 그 스레드 하나를 직접 살펴봅니다.

- [`graph.get_state(config)`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state)는 스레드가 멈춰 있는 노드와 대기 중인 인터럽트를 포함해 최신 체크포인트를 반환합니다.
- [`graph.get_state_history(config)`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state_history)는 스레드의 전체 체크포인트 목록을 시간순으로 반환합니다.

확신이 서지 않으면 Agent Server 스레드 목록과 추적 양쪽에서 활동이 더 이상 보이지 않을 때까지 사용 중단된 노드나 필드를 그대로 두세요.

## 비즈니스 호환성

변경이 기술적으로는 유효하지만(기존 체크포인트가 모두 로드되고 모든 노드가 여전히 해석됨) 새 그래프의 *의미*가 이전과 다른 경우가 있습니다. 새 동작은 새 스레드에 올바르며, 이전 로직으로 시작한 스레드에 소급 적용하고 싶지는 않은 경우입니다.

예를 들어 그래프가 `intake → triage → respond`를 실행하는데, `triage`와 `respond` 사이에 새 `policy_check` 단계를 넣기로 했다고 가정해 보겠습니다.

- 이미 `triage`를 지난 스레드는 곧바로 `respond`로 이어져야 합니다(이전 흐름).
- 새 스레드는 새로운 전체 흐름을 실행해야 합니다.

권장 패턴은 스레드를 시작할 때 해당하는 *동작 버전*을 상태에 기록한 다음, [조건부 에지](graph-api.md#conditional-edges)로 그 값에 따라 분기하는 것입니다.

```python
from typing import NotRequired
from typing_extensions import TypedDict

from langgraph.graph import END, START, StateGraph

class State(TypedDict):
    request: str
    flow_version: NotRequired[int]
    response: NotRequired[str]

def intake(state: State) -> dict:
    # Stamp new threads with the current flow version. Existing threads
    # that resume past `intake` keep whatever value was already saved.
    return {"flow_version": state.get("flow_version", 2)}

def triage(state: State) -> dict: ...
def policy_check(state: State) -> dict: ...
def respond(state: State) -> dict: ...

def after_triage(state: State) -> str:
    if state.get("flow_version", 1) >= 2:
        return "policy_check"
    return "respond"

builder = StateGraph(State)
builder.add_node("intake", intake)
builder.add_node("triage", triage)
builder.add_node("policy_check", policy_check)
builder.add_node("respond", respond)
builder.add_edge(START, "intake")
builder.add_edge("intake", "triage")
builder.add_conditional_edges("triage", after_triage, ["policy_check", "respond"])
builder.add_edge("policy_check", "respond")
builder.add_edge("respond", END)

graph = builder.compile()
```

`triage` 뒤에서 재개하는 이전 스레드는 저장된 상태에서 `flow_version`을 읽거나 v1 기본값으로 처리되어 `policy_check`를 건너뜁니다. 새 스레드는 `intake`에서 시작해 `flow_version=2`로 표시되고 새 경로를 실행합니다. 모든 v1 스레드가 완료되면 버전 플래그와 조건부 에지를 제거할 수 있습니다.

이 패턴은 버전이 필요한 모든 분기보다 앞서, *스레드를 시작할 때* 버전을 설정해야만 작동합니다. 나중에 설정하면 기존 스레드는 필요할 때 버전이 설정되어 있지 않습니다.

## 비결정성

이 범주는 [Functional API](functional-api.md)와, [Graph API](graph-api.md) **노드** 안의 [**태스크**](functional-api.md#task)나 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출에만 해당합니다. 일반 Graph API **노드**는 재개할 때 [노드 함수의 처음부터 다시 실행](graph-api.md#re-execution-and-idempotency)됩니다. 부수 효과는 멱등하게 설계해야 하지만, 그 **노드** 안에서 **태스크**나 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 사용하지 않는 한 태스크 호출 순서를 보존할 필요는 없습니다.

Functional API의 **엔트리포인트**는 하나의 **노드**로 컴파일됩니다. 실행이 재개되면 이 노드는 캐시된 [`@task`](https://reference.langchain.com/python/langgraph/func/task) 결과로 이미 끝난 작업을 건너뛰면서 엔트리포인트 본문을 처음부터 재생합니다. 이 모델을 깨뜨리는 변경은 두 가지입니다.

- 재개 지점보다 *앞에* 있는 **`@task` 호출이나 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출의 추가, 제거, 순서 변경**. LangGraph는 재생 중의 위치를 기준으로 캐시된 결과와 재개 값을 호출에 대응시키므로, 위치가 밀리면 잘못된 캐시 값이 다른 호출에 재생될 수 있습니다.
- **`@task` 바깥에 비결정적 연산 도입**. `time.time()`, `random.random()`, 엔트리포인트 본문에 직접 넣은 네트워크 호출 등이 해당합니다. 재생할 때 첫 실행과 다른 값이 나와 제어 흐름이 바뀔 수 있습니다.

예제를 곁들인 자세한 설명은 Functional API 안내서의 [결정성](functional-api.md#determinism)과 [흔한 함정](functional-api.md#common-pitfalls)을 참고하세요.

진행 중인 실행이 있는 `@entrypoint`에 간단하지 않은 코드 변경을 해야 한다면, 가장 안전한 방법은 다음과 같습니다.

- 변경을 배포하기 전에 진행 중인 실행이 모두 끝나도록 합니다.
- 새 로직을 새 `@task`로 감싸 결과가 독립적으로 체크포인트에 저장되게 합니다.
- 새 동작용으로 `langgraph.json`에 새 그래프 이름으로 새 엔트리포인트를 등록하고, 새 스레드를 그쪽으로 라우팅합니다.
