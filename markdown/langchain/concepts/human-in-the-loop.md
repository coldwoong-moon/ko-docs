<!-- 원문: https://docs.langchain.com/oss/python/concepts/human-in-the-loop | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 휴먼 인 더 루프 개요

에이전트가 사람의 검토를 위해 도구 호출을 일시 정지하는 방식과, 호출별 인터럽트와 일괄 인터럽트의 차이.

휴먼 인 더 루프(HITL)는 사람이 검토할 수 있도록 도구 호출이 실행되기 전에 에이전트를 일시 정지합니다. 검토자는 호출을 승인하거나, 인수를 편집하거나, 피드백과 함께 거부하거나, 도구 대신 답합니다. 레코드 삭제, 이메일 발송, 파일 쓰기처럼 되돌리기 어렵거나 승인이 필요한 동작에 사용하세요.

검토는 [LangChain](../human-in-the-loop.md)에서는 [`HumanInTheLoopMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HumanInTheLoopMiddleware)로, [Deep Agents](https://docs.langchain.com/oss/python/deepagents/human-in-the-loop)에서는 `interrupt_on` 매개변수로 추가합니다. 미들웨어는 두 가지 모드 중 하나로 일시 정지합니다.

- **호출별**: 검토가 필요한 도구 호출마다 한 번씩 일시 정지합니다.
- **일괄**: 모델 턴마다 한 번 일시 정지하며 그 턴의 모든 도구 호출을 포괄합니다. 일괄 모드가 현재 기본값입니다.

!!! note

    호출별 모드에는 `langchain>=1.4.6`이 필요합니다. Deep Agents는 일괄 모드를 사용합니다.

## 일시 정지부터 재개까지 승인 과정 따라가기

어느 모드에서든 모든 승인은 같은 단계를 따릅니다.

1. 모델이 하나 이상의 도구 호출을 제안합니다.
2. 미들웨어가 각 호출을 `interrupt_on` 정책과 대조합니다. 검토가 필요한 호출은 [인터럽트](https://reference.langchain.com/python/langgraph/types/interrupt)로 에이전트를 일시 정지합니다.
3. [체크포인터](https://docs.langchain.com/oss/python/langgraph/persistence)가 에이전트의 상태를 저장하므로, 실행을 멈추고 나중에 다른 프로세스에서도 재개할 수 있습니다.
4. 애플리케이션이 대기 중인 호출을 검토자에게 보여 주고 각각에 대한 결정을 수집합니다.
5. `Command(resume=...)`로 에이전트를 재개합니다. 미들웨어가 각 결정을 적용하고 에이전트가 계속합니다.

결정은 네 가지 타입 중 하나입니다.

| 결정 타입 | 설명                                                               | 사용 사례 예                                    |
|---------------|---------------------------------------------------------------------------|-----------------------------------------------------|
| ✅ `approve`   | 에이전트가 제안한 원래 인수로 도구를 실행합니다.    | 이메일 초안을 작성된 그대로 보내기              |
| ✏️ `edit`     | 실행 전에 도구 인수를 수정합니다.                               | 이메일을 보내기 전에 수신자 변경하기        |
| ❌ `reject`    | 이 도구 호출의 실행을 완전히 건너뛰고 거부 피드백을 에이전트에 반환합니다. | 파일 삭제를 거부하고 이유 설명하기         |
| 💬 `respond`  | "사용자에게 묻기" 방식의 도구에서 실행을 건너뛰고 사람의 메시지를 합성된 도구 결과로 직접 반환합니다. | `"ask_user"` 프롬프트에 직접 답하기 |

이 페이지의 예제는 도구가 세 개 있는 에이전트를 사용합니다. `write_file`은 모든 결정 타입을 허용합니다. `execute_sql`은 `approve`와 `reject`만 허용합니다. `read_data`는 검토 없이 실행됩니다. 모델은 한 턴에 세 도구를 모두 호출합니다.

## 각 도구 호출을 따로 검토하기

호출별 모드에서는 검토가 필요한 각 도구 호출이 시작될 때 개별적으로 일시 정지합니다.

```mermaid
sequenceDiagram
    participant App as Your app
    participant Agent
    participant Tools

    App->>Agent: invoke(user message)
    Agent->>Tools: write_file, execute_sql, read_data
    Tools-->>Agent: read_data result (not gated, runs right away)
    Tools-->>App: interrupt for write_file
    Tools-->>App: interrupt for execute_sql
    App->>Agent: resume {write_file ID: approve, execute_sql ID: reject}
    Note over Agent: Each answer is checked against its response_schema before it is saved
    Agent->>Tools: run write_file
    Agent-->>App: final result
```

각 인터럽트 값은 호출 하나를 설명하며 `type: "tool_approval"`이 있습니다. `execute_sql` 인터럽트는 다음과 같습니다.

```python
{
    "type": "tool_approval",
    "tool_call_id": "call_sql",
    "name": "execute_sql",
    "args": {"query": "DELETE FROM orders WHERE created_at < '2025-01-01'"},
    "description": "Tool execution requires approval\n\nTool: execute_sql\nArgs: {'query': \"DELETE FROM orders WHERE created_at < '2025-01-01'\"}",
}
```

각 인터럽트에는 그 호출이 받을 수 있는 답의 JSON 스키마인 [`response_schema`](https://docs.langchain.com/oss/python/langgraph/interrupts#define-an-interrupt-response-schema)도 담겨 있습니다. `execute_sql`의 스키마는 `approve`와 `reject`를 허용합니다. `write_file`의 스키마는 `respond`와 `edit`도 허용합니다. `edit` 분기에는 `write_file` 자체의 인수 스키마가 포함됩니다. 클라이언트는 결정 타입을 하드코딩하지 않고 스키마로 양식을 렌더링할 수 있습니다. [LangChain 안내서](../human-in-the-loop.md#read-the-response-schema)는 각 결정 타입의 스키마를 보여 줍니다.

각 인터럽트에 인터럽트의 ID를 키로 하는 결정 하나로 답합니다.

```python
Command(resume={
    write_file_interrupt.id: {"type": "approve"},
    execute_sql_interrupt.id: {"type": "reject", "message": "Archive the rows before deleting them."},
})
```

LangGraph는 유효하지 않은 답을 저장하기 전에 거부하므로, 검토자가 답을 수정해 다시 답할 수 있습니다. 답하지 않은 인터럽트는 대기 상태로 남으므로 검토자가 한 번에 하나씩 답할 수 있습니다.

## 턴 전체를 한꺼번에 검토하기

일괄 모드에서는 모델이 응답한 뒤, 도구가 실행되기 전에 미들웨어가 한 번 일시 정지합니다. `read_data`는 통제 대상이 아닌데도 검토를 함께 기다립니다. 하나의 인터럽트가 통제되는 모든 호출을 `action_requests`에 나열하고, 각 호출에 허용되는 결정을 별도의 `review_configs` 리스트에 나열합니다.

```python
{
    "action_requests": [
        {"name": "write_file", "args": {"path": "orders_archive.csv", "content": "id,total\n1,20\n"}, "description": "..."},
        {"name": "execute_sql", "args": {"query": "DELETE FROM orders WHERE created_at < '2025-01-01'"}, "description": "..."},
    ],
    "review_configs": [
        {"action_name": "write_file", "allowed_decisions": ["approve", "edit", "reject", "respond"]},
        {"action_name": "execute_sql", "allowed_decisions": ["approve", "reject"]},
    ],
}
```

`action_requests`와 같은 순서의 결정 리스트 하나로 답합니다.

```python
Command(resume={"decisions": [
    {"type": "approve"},
    {"type": "reject", "message": "Archive the rows before deleting them."},
]})
```

이 인터럽트에는 `response_schema`가 없습니다. 미들웨어는 LangGraph가 답을 저장한 뒤 각 결정을 적용할 때에만 확인합니다.

## 일괄 모드의 문제 비교하기

일괄 모드는 답을 위치로 호출과 짝짓고, 저장한 뒤에만 각 답을 확인합니다. 각 행은 예제 에이전트가 일괄 모드에서 겪는 문제와 호출별 모드가 이를 피하는 방법을 보여 줍니다.

| 일괄 모드에서 | 일어나는 일 | 호출별 모드에서 |
| --- | --- | --- |
| 결정을 위치로 호출과 짝지음 | 검토자가 `write_file`을 승인하고 `execute_sql`을 거부하려 했지만 `[reject, approve]`를 보냅니다. `DELETE`가 실행됩니다. | 각 결정은 해당 호출의 인터럽트 ID를 키로 합니다. |
| 허용되는 결정이 `review_configs`에 있음 | 클라이언트가 두 리스트를 위치로 짝짓고 결정 타입마다 버튼을 하드코딩합니다. | 각 인터럽트의 `response_schema`가 결정과 편집 인수를 나열합니다. |
| 확인하기 전에 답이 저장됨 | 호출 두 개에 결정 하나를 보내면 `ValueError: Number of human decisions (1) does not match number of hanging tool calls (2).`가 발생합니다. 그런 다음 수정한 답도 같은 오류로 실패하므로 스레드가 막힌 상태로 남습니다. | 답을 먼저 확인합니다. 수정해서 다시 답하면 됩니다. |
| 편집된 인수를 확인하지 않음 | `content` 없이 `write_file`을 편집해도 도구가 실행되고, 모델은 자신이 하지 않은 호출에 대한 오류를 받습니다. | 편집이 `edit.edited_action.args.content Field required`로 거부됩니다. |

## 인터럽트 모드 선택하기

| | 호출별 | 일괄(기본값) |
| --- | --- | --- |
| **일시 정지하는 시점** | 통제되는 각 도구 호출이 시작될 때 | 모델이 응답한 뒤, 도구가 실행되기 전 |
| **턴당 인터럽트** | 통제되는 도구 호출마다 하나 | 턴 전체에 하나 |
| **턴에서 통제되지 않는 호출** | 바로 실행 | 검토를 기다림 |
| **답** | 인터럽트 ID를 키로 하는, 인터럽트당 결정 하나 | 위치로 짝짓는 결정 리스트 |
| **적합한 경우** | 새 에이전트, 호출마다 승인 카드나 메시지 하나, 스키마로 만든 양식 | 이미 `action_requests`를 읽는 승인 UI |

새 에이전트에는 호출별 모드를 사용하세요. LangChain은 다음 메이저 릴리스에서 이를 기본값으로 만들 계획입니다.

[`useStream` 승인 패턴](../frontend/human-in-the-loop.md)으로 만든 UI처럼 승인 UI가 일괄 형식을 읽는 동안에는 일괄 모드를 유지하세요.

호출별 모드에서는 미들웨어 순서와 여러 답을 사용한 재개의 동작도 달라집니다. 전환하기 전에 [호출별 검토를 위한 미들웨어 순서 정하기](../human-in-the-loop.md#order-middleware-for-per-call-review)와 [ID로 각 호출 재개하기](../human-in-the-loop.md#resume-each-call-by-id)를 읽으세요.

## 함께 보기

- [LangChain의 휴먼 인 더 루프](../human-in-the-loop.md): 미들웨어를 설정하고 각 결정 타입으로 답하기.
- [Deep Agents의 휴먼 인 더 루프](https://docs.langchain.com/oss/python/deepagents/human-in-the-loop): 딥 에이전트와 서브에이전트의 승인.
- [인터럽트 응답 스키마 정의하기](https://docs.langchain.com/oss/python/langgraph/interrupts#define-an-interrupt-response-schema): LangGraph가 재개 값을 확인하는 방식.
