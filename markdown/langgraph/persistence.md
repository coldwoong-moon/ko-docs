<!-- 원문: https://docs.langchain.com/oss/python/langgraph/persistence | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 지속성

LangGraph의 지속성(persistence) 계층은 체크포인터를 통한 단기 메모리와 스토어를 통한 장기 메모리를 에이전트에 제공합니다.

<a id="checkpoints"></a>
<a id="threads"></a>
<a id="memory-store"></a>
<a id="checkpointer-libraries"></a>
<a id="pending-writes"></a>
<a id="durability-modes"></a>

지속성을 사용하면 LangGraph 애플리케이션이 그래프 실행 한 번을 넘어서까지 유용한 정보를 보관할 수 있습니다. 에이전트가 대화를 이어 가거나, 중단된 뒤 재개하거나, 실패에서 복구하거나, 여러 상호작용에 걸쳐 정보를 기억해야 할 때 중요합니다.

LangGraph는 서로 보완하는 두 가지 지속성 시스템을 제공합니다.

- **[체크포인터(checkpointer)](checkpointers.md)**는 스레드의 그래프 상태를 체크포인트로 저장합니다. 대화 연속성, 휴먼 인 더 루프 워크플로, 타임 트래블, 내결함성 등 스레드 범위의 단기 메모리에 사용합니다.
- **[스토어(store)](stores.md)**는 애플리케이션이 정의한 데이터를 그래프 상태 바깥에 저장합니다. 사용자 선호, 사실, 공유 지식 등 스레드를 넘나드는 장기 메모리에 사용합니다.

대부분의 애플리케이션은 둘을 함께 쓸 수 있습니다. [체크포인터](checkpointers.md)는 현재 스레드를 추적하고, [스토어](stores.md)는 스레드 전반에 걸친 지속 정보를 추적합니다.

## 빠른 시작

체크포인터나 스토어, 또는 둘 다를 지정해 그래프를 컴파일합니다.

```python
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.store.memory import InMemoryStore

checkpointer = InMemorySaver()
store = InMemoryStore()

graph = builder.compile(checkpointer=checkpointer, store=store)

result = graph.invoke(
    {"messages": [{"role": "user", "content": "Hi, my name is Bob."}]},
    {"configurable": {"thread_id": "thread-1"}},
)
```

!!! info

    **Agent Server는 지속성을 자동으로 처리합니다**
    [Agent Server](https://docs.langchain.com/langsmith/agent-server)를 사용할 때는 체크포인터나 스토어를 직접 구현하거나 설정할 필요가 없습니다. 서버가 지속성 인프라를 내부에서 처리합니다.

## 체크포인터와 스토어 비교

| | 체크포인터 | 스토어 |
| ---- | ---- | ---- |
| 저장 대상 | 그래프 상태 스냅숏 | 애플리케이션이 정의한 키-값 데이터 |
| 범위 | 단일 스레드 | 여러 스레드 |
| 메모리 유형 | 스레드 범위의 단기 메모리 | 스레드를 넘나드는 장기 메모리 |
| 용도 | 대화 연속성, 휴먼 인 더 루프, 타임 트래블, 내결함성 | 사용자 선호, 사실, 공유 지식 |
| 접근 방식 | 그래프 설정에 `thread_id` 전달 | 노드나 애플리케이션 코드에서 항목 읽기와 쓰기 |
| 전체 안내서 | [체크포인터](checkpointers.md) | [스토어](stores.md) |

## 흔한 문제 해결

### PostgresSaver: `thread_id`가 너무 긴 경우

`PostgresSaver`(또는 `AsyncPostgresSaver`)를 사용할 때 `thread_id`는 길이가 제한된 열에 저장됩니다. `thread_id`가 열 크기를 넘으면 데이터베이스 오류가 발생합니다.

**해결:** `thread_id` 값을 255자 미만으로 유지합니다. 결정적 ID가 필요하면 UUID나 해시를 사용합니다.

```python
from langchain_core.utils.uuid import uuid7
config = {"configurable": {"thread_id": str(uuid7())[:255]}}
```

### `MemorySaver`가 재시작 뒤에 유지되지 않는 경우

`MemorySaver`와 `InMemorySaver`는 체크포인트를 RAM에 저장합니다. 프로세스가 재시작되면 모든 체크포인트가 사라집니다.

**해결:** 프로덕션에서는 영속 체크포인터를 사용합니다.

- `PostgresSaver`: 비동기를 지원하는 PostgreSQL
- `SqliteSaver`: 개발용 로컬 파일 기반 저장소

### 체크포인트가 끝없이 늘어나는 경우

대화가 길어지면 체크포인트가 쌓입니다. 그러면 지연 시간과 저장 비용이 늘어날 수 있습니다.

**해결:** 오래된 체크포인트를 주기적으로 정리하거나 보존 정책을 설정합니다.

```python
from langgraph.checkpoint.postgres import PostgresSaver

checkpointer = PostgresSaver.from_conn_string("postgresql://...")
checkpointer.setup()  # Creates tables with indexes
# Consider adding a cron job to delete checkpoints older than N days
```

### 부모 그래프와 서브그래프 사이의 상태 접근

서브그래프가 상태를 업데이트해도 부모 그래프가 변경 사항을 바로 보지 못할 수 있습니다. 서브그래프마다 자체 체크포인트 네임스페이스를 관리하기 때문입니다.

**해결:** 그래프 경계를 넘어야 하는 데이터에는 [Store를 통한 공유 상태](stores.md)를 사용하거나, 서브그래프가 부모 체크포인트에 쓰도록 설정합니다.

## 다음 단계

- [체크포인터를 사용](checkpointers.md)해 스레드 상태를 저장하고 살펴봅니다.
- [스토어를 사용](stores.md)해 여러 스레드에 걸쳐 지속 데이터를 저장합니다.
