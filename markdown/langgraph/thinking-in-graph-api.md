<!-- 원문: https://docs.langchain.com/oss/python/langgraph/thinking-in-graph-api | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# Graph API로 사고하기

LangGraph Graph API로 노드, 에지, 공유 상태를 사용해 에이전트를 설계하는 방법을 알아봅니다.

[Graph API](graph-api.md)로 에이전트를 만들 때는 프로세스를 **노드**라는 개별 단계로 나눕니다. 그런 다음 각 노드에서의 결정과 전환을 기술합니다. 마지막으로 각 노드가 읽고 쓸 수 있는 공유 **상태**를 통해 노드들을 연결합니다.

이 안내에서는 Graph API로 고객 지원 이메일 에이전트를 만듭니다.

## 자동화하려는 프로세스에서 시작하기

고객 지원 이메일을 처리하는 AI 에이전트를 만들어야 한다고 상상해 보세요. 제품 팀이 다음 요구 사항을 주었습니다.

```text
The agent should:

- Read incoming customer emails
- Classify them by urgency and topic
- Search relevant documentation to answer questions
- Draft appropriate responses
- Escalate complex issues to human agents

Example scenarios to handle:

1. Simple product question: "How do I reset my password?"
2. Bug report: "The export feature crashes when I select PDF format"
3. Urgent billing issue: "I was charged twice for my subscription!"
4. Feature request: "Can you add dark mode to the mobile app?"
5. Complex technical issue: "Our API integration fails intermittently with 504 errors"
```

이 안내서에서는 Graph API로 에이전트를 구현하는 다섯 단계를 보여 줍니다. 1단계와 2단계는 계획입니다. 3~5단계에서는 그 계획을 상태, 노드, 실행할 수 있는 컴파일된 그래프로 바꿉니다.

## 1단계: 워크플로를 개별 단계로 나누기

먼저 프로세스의 서로 다른 단계를 찾아냅니다. 각 단계는 **노드**(한 가지 구체적인 일을 하는 함수)가 됩니다. 그런 다음 이 단계들이 어떻게 연결되는지 그려 봅니다. 코드를 작성하기 전에 이 작업을 하세요.

![Graph API 제어 흐름: START에서 분류와 초안 작성을 거쳐 사람의 검토 또는 전송, 그리고 END로](../../langgraph/img/langgraph-graph-thinking-flow.svg)

실선 화살표는 고정 에지입니다. 실행하기 전에 다음 노드를 알 수 있으므로 그래프를 구성할 때 선언합니다. 점선 화살표는 런타임에 노드 안에서 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)로 선택하는 경로입니다.

이제 구성 요소를 찾아냈으니 각 노드가 해야 할 일을 명확히 합니다.

- `Read Email`: 이메일 내용을 추출하고 파싱합니다
- `Classify Intent`: LLM으로 긴급도와 주제를 분류한 다음 검색, 버그 추적, 초안 작성으로 라우팅합니다
- `Doc Search`: 지식 베이스에서 관련 정보를 조회합니다
- `Bug Track`: 추적 시스템에 이슈를 만들거나 업데이트합니다
- `Draft Reply`: 적절한 응답을 생성한 다음 사람의 검토나 전송으로 라우팅합니다
- `Human Review`: 승인이나 처리를 위해 상담원에게 넘깁니다
- `Send Reply`: 이메일 응답을 발송합니다

!!! tip

    일부 노드는 항상 고정 에지를 따라 계속됩니다(`Read Email`에서 `Classify Intent`로). 다른 노드는 `Command`로 다음 노드를 선택합니다(`Classify Intent`, `Draft Reply`, `Human Review`).

## 2단계: 각 단계가 해야 할 일 파악하기

1단계의 각 노드에 대해 어떤 종류의 작업인지, 어떤 컨텍스트가 필요한지 결정합니다. 아래 범주를 사용한 다음, 이메일 에이전트 예제를 펼쳐 구체적인 필드와 재시도 선택을 확인하세요.

- **[LLM 단계](#llm-steps)**

    텍스트를 이해, 분석, 생성하거나 추론에 따른 결정을 내려야 할 때 사용합니다

- **[데이터 단계](#data-steps)**

    외부 출처에서 정보를 조회해야 할 때 사용합니다

- **[작업 단계](#action-steps)**

    외부 작업을 수행해야 할 때 사용합니다

- **[사용자 입력 단계](#user-input-steps)**

    사람의 개입이 필요할 때 사용합니다

### LLM 단계

단계가 텍스트를 이해, 분석, 생성하거나 추론에 따른 결정을 내려야 하는 경우입니다.

??? note "의도 분류"

    - 정적 컨텍스트(프롬프트): 분류 범주, 긴급도 정의, 응답 형식
    - 동적 컨텍스트(상태에서): 이메일 내용, 발신자 정보
    - 원하는 결과: 라우팅을 결정하는 구조화된 분류

??? note "답장 초안 작성"

    - 정적 컨텍스트(프롬프트): 어조 지침, 회사 정책, 응답 템플릿
    - 동적 컨텍스트(상태에서): 분류 결과, 검색 결과
    - 원하는 결과: 검토할 준비가 된 전문적인 이메일 응답

### 데이터 단계

단계가 외부 출처에서 정보를 조회해야 하는 경우입니다.

??? note "문서 검색"

    - 매개변수: 의도와 주제로 만든 쿼리
    - 재시도 전략: 예, 일시적 실패에 지수 백오프 사용
    - 캐싱: API 호출을 줄이기 위해 흔한 쿼리를 캐싱할 수 있음

### 작업 단계

단계가 외부 작업을 수행해야 하는 경우입니다.

??? note "답장 보내기"

    - 실행 시점: 승인 뒤(사람 또는 자동)
    - 재시도 전략: 예, 네트워크 문제에 지수 백오프 사용
    - 캐싱하지 않아야 함: 각 전송은 고유한 작업임

??? note "버그 추적"

    - 실행 시점: 의도가 "bug"일 때 항상
    - 재시도 전략: 예, 버그 보고를 잃지 않는 것이 중요함
    - 반환값: 응답에 포함할 티켓 ID

### 사용자 입력 단계

단계에 사람의 개입이 필요한 경우입니다.

??? note "사람의 검토"

    - 결정에 필요한 컨텍스트: 원본 이메일, 응답 초안, 긴급도, 분류
    - 기대하는 입력 형식: 승인 여부 불리언과 선택적으로 수정된 응답
    - 발생 시점: 긴급도가 높거나, 청구 관련이거나, 복잡한 문제
    - 거부 시: 전송하지 않고 실행 종료(사람이 그래프 바깥에서 이메일을 처리)

## 3단계: 상태 설계하기

상태는 에이전트의 모든 노드가 접근할 수 있는 공유 [메모리](https://docs.langchain.com/oss/python/concepts/memory)입니다. 에이전트가 프로세스를 진행하면서 알게 되고 결정한 모든 것을 기록하는 노트라고 생각하세요.

### 상태에 들어갈 것은 무엇인가?

각 데이터에 대해 다음 질문을 해 보세요.

- **상태에 포함**

    여러 단계에 걸쳐 유지되어야 하나요? 그렇다면 상태에 넣습니다.

- **저장하지 않음**

    다른 데이터에서 도출할 수 있나요? 그렇다면 상태에 저장하지 말고 필요할 때 계산합니다.

이메일 에이전트에서는 다음을 추적합니다.

- 원본 이메일과 발신자 정보(나중에 재구성할 수 없음)
- 분류 결과(이후 노드에 필요)
- 검색 결과나 티켓 컨텍스트(다시 가져오는 비용이 큼)
- 응답 초안(검토하는 동안 유지되어야 함)
- 실행 메타데이터(디버깅과 복구용)

### 상태는 원시 데이터로 유지하고 프롬프트는 필요할 때 만들기

!!! tip

    상태에는 형식을 갖춘 프롬프트 텍스트가 아니라 원시 데이터를 저장합니다. 프롬프트는 필요할 때 노드 안에서 만듭니다.

이렇게 분리하면 다음과 같은 이점이 있습니다.

- 서로 다른 노드가 같은 데이터를 다르게 형식화할 수 있습니다
- 상태 스키마를 바꾸지 않고 프롬프트 템플릿을 변경할 수 있습니다
- 디버깅할 때 굳어진 프롬프트 문자열이 아니라 각 노드가 받은 데이터가 보입니다

이제 상태를 정의합니다. 다음 단계의 노드들이 이 필드를 사용합니다.

```python
from typing import Literal, TypedDict

class EmailClassification(TypedDict):
    intent: Literal["question", "bug", "billing", "feature", "complex"]
    urgency: Literal["low", "medium", "high", "critical"]
    topic: str
    summary: str

class EmailAgentState(TypedDict):
    email_content: str
    sender_email: str
    email_id: str
    classification: EmailClassification | None
    search_results: list[str] | None  # Docs or ticket context
    draft_response: str | None
```

## 4단계: 노드 만들기

노드는 현재 상태를 받아 업데이트를 반환하는 Python 함수입니다. 노드가 다음 단계도 선택한다면 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환합니다.

### 오류를 적절히 처리하기

노드 본문을 채우기 전에 각 노드가 어떻게 실패할 수 있는지 생각해 보세요. 외부 API를 호출하는 노드에는 재시도를 붙입니다. 사람의 입력에는 `interrupt()`를 사용합니다. 다음 표를 참고하세요.

| 오류 유형 | 해결 주체 | 전략 | 사용 시점 |
|------------|--------------|----------|-------------|
| 일시적 오류(네트워크 문제, 속도 제한) | 시스템(자동) | 노드의 재시도 정책 | 재시도하면 대개 해결되는 일시적 실패 |
| LLM이 복구할 수 있는 오류(도구 실패, 파싱 문제) | LLM | 오류를 상태에 저장하고 되돌아가도록 라우팅 | 모델이 추가 컨텍스트로 조정할 수 있을 때 |
| 사용자가 고칠 수 있는 오류(빠진 정보, 불분명한 지시) | 사람 | `interrupt()`로 일시 정지 | 진행하려면 사용자 입력이 필요할 때 |
| 재시도 뒤 복구할 수 있는 실패 | 개발자 | `error_handler`(Python) / `errorHandler`(TypeScript) | 재시도를 소진한 뒤 보상 분기를 실행할 때 |
| 예상하지 못한 오류 | 개발자 | 실행 실패 처리 | 코드 수정이 필요한 버그 |

재시도 정책, 타임아웃, 보상 핸들러, LLM이 복구할 수 있는 루프, 오류를 상위로 전파할 시점, 그래프 전체 기본값은 [내결함성](fault-tolerance.md#recovery-strategies)을 참고하세요.

이 예제에서는 일시적 실패가 발생할 수 있는 노드를 추가할 때 재시도 정책을 붙입니다.

```python
from langgraph.types import RetryPolicy

workflow.add_node(
    "search_documentation",
    search_documentation,
    retry_policy=RetryPolicy(max_attempts=3),
)
```

### 이메일 에이전트 노드 구현하기

각 작업 단위를 노드로 만듭니다. 각 노드는 공유 상태를 읽고, 한 가지 작업을 수행하고, 업데이트를 반환합니다. 다음 단계가 결과에 달려 있으면 업데이트와 목적지를 모두 담은 `Command`를 반환합니다. 사람의 검토도 노드입니다. 별도의 그래프 기본 요소가 아니라 함수 안에서 `interrupt()`를 호출합니다.

아래 스텁은 이메일 에이전트의 시그니처, 상태 업데이트, 라우팅을 보여 줍니다. 자리표시자 본문을 실제 LLM 호출과 API 통합으로 바꾸세요. 이 노드들을 3단계의 상태와 같은 파일에 넣습니다.

이 안내에서 `read_email`은 그대로 통과시키는 노드입니다. 별도의 노드로 유지하면 분류 전에 체크포인트가 생기고, 나중에 실제 MIME 파싱을 추가할 자리가 생깁니다.

```python
from typing import Literal

from langgraph.graph import END
from langgraph.types import Command, interrupt

def read_email(state: EmailAgentState) -> dict:
    """Parse and normalize the incoming email."""
    return {}

def classify_intent(
    state: EmailAgentState,
) -> Command[Literal["search_documentation", "bug_tracking", "draft_response"]]:
    """Classify intent and urgency, then route to gather context or draft."""
    # Placeholder: replace with a real LLM call.
    # This heuristic matches the try-out sample so interrupt() runs.
    lowered = state["email_content"].lower()
    if "charged" in lowered or "billing" in lowered:
        classification: EmailClassification = {
            "intent": "billing",
            "urgency": "high",
            "topic": "billing",
            "summary": "Customer reports a billing problem",
        }
    elif "crash" in lowered or "bug" in lowered:
        classification = {
            "intent": "bug",
            "urgency": "medium",
            "topic": "product bug",
            "summary": "Customer reports a bug",
        }
    else:
        classification = {
            "intent": "question",
            "urgency": "low",
            "topic": "general",
            "summary": "Customer question",
        }

    if classification["intent"] in ("question", "feature"):
        goto = "search_documentation"
    elif classification["intent"] == "bug":
        goto = "bug_tracking"
    else:
        goto = "draft_response"

    return Command(update={"classification": classification}, goto=goto)

def search_documentation(
    state: EmailAgentState,
) -> Command[Literal["draft_response"]]:
    """Search knowledge base for relevant information."""
    classification = state.get("classification") or {}
    topic = classification.get("topic", "general")
    return Command(
        update={"search_results": [f"Docs related to {topic}"]},
        goto="draft_response",
    )

def bug_tracking(state: EmailAgentState) -> Command[Literal["draft_response"]]:
    """Create or update a bug tracking ticket."""
    ticket_id = "BUG-12345"
    return Command(
        update={"search_results": [f"Bug ticket {ticket_id} created"]},
        goto="draft_response",
    )

def draft_response(
    state: EmailAgentState,
) -> Command[Literal["human_review", "send_reply"]]:
    """Draft a reply, then route to review or send."""
    classification = state.get("classification") or {}
    context = state.get("search_results") or []
    draft = f"Thanks for your email about {classification.get('topic', 'your request')}."
    if context:
        draft += f" Context: {context[0]}"

    needs_review = (
        classification.get("intent") in ("billing", "complex")
        or classification.get("urgency") in ("high", "critical")
    )
    goto = "human_review" if needs_review else "send_reply"
    return Command(update={"draft_response": draft}, goto=goto)

def human_review(
    state: EmailAgentState,
) -> Command[Literal["send_reply", END]]:
    """Pause for human review, then send or end."""
    classification = state.get("classification") or {}

    # Nodes re-run from the start on resume. Keep work before interrupt() idempotent.
    human_decision = interrupt(
        {
            "email_id": state.get("email_id", ""),
            "original_email": state.get("email_content", ""),
            "draft_response": state.get("draft_response", ""),
            "urgency": classification.get("urgency"),
            "intent": classification.get("intent"),
            "action": "Please review and approve/edit this response",
        }
    )

    if human_decision.get("approved"):
        return Command(
            update={
                "draft_response": human_decision.get(
                    "edited_response", state.get("draft_response", "")
                )
            },
            goto="send_reply",
        )
    # Rejection: human handles the email outside the graph
    return Command(update={}, goto=END)

def send_reply(state: EmailAgentState) -> dict:
    """Send the email response."""
    return {}
```

이제 노드 함수가 준비되었습니다. 다음으로 컴파일된 그래프로 연결합니다.

## 5단계: 연결하기

노드들을 그래프로 연결합니다. 라우팅이 `Command` 노드 안에 있으므로 고정 에지는 몇 개만 있으면 됩니다. `interrupt()`로 일시 정지하고 재개하는 데 필요한 [체크포인터](persistence.md)와 함께 컴파일합니다.

```python
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import RetryPolicy

workflow = StateGraph(EmailAgentState)

workflow.add_node("read_email", read_email)
workflow.add_node("classify_intent", classify_intent)
workflow.add_node(
    "search_documentation",
    search_documentation,
    retry_policy=RetryPolicy(max_attempts=3),
)
workflow.add_node(
    "bug_tracking",
    bug_tracking,
    retry_policy=RetryPolicy(max_attempts=3),
)
workflow.add_node("draft_response", draft_response)
workflow.add_node("human_review", human_review)
workflow.add_node("send_reply", send_reply)

workflow.add_edge(START, "read_email")
workflow.add_edge("read_email", "classify_intent")
workflow.add_edge("send_reply", END)

checkpointer = InMemorySaver()
app = workflow.compile(checkpointer=checkpointer)
```

`Command[Literal[...]]`를 반환하는 Python 노드는 타입 힌트에 목적지를 선언합니다. LangGraph는 이를 사용해 유효한 에지를 파악합니다.

### 에이전트 실행해 보기

그래프를 컴파일한 뒤 예제 이메일로 호출합니다. 위의 자리표시자 분류기에서는 이 긴급한 청구 메시지가 긴급도 높음으로 처리되므로, 실행이 답장 초안을 작성하고 `interrupt()`에 도달해 재개를 연습해 볼 수 있습니다. 첫 호출과 재개 호출에 같은 `thread_id`를 사용하세요.

```python
from langgraph.types import Command

config = {"configurable": {"thread_id": "customer_123"}}

result = app.invoke(
    {
        "email_content": "I was charged twice for my subscription! This is urgent!",
        "sender_email": "customer@example.com",
        "email_id": "email_123",
    },
    config,
)
# The graph pauses at human_review when urgency is high

app.invoke(
    Command(
        resume={
            "approved": True,
            "edited_response": "We sincerely apologize for the double charge. I've initiated an immediate refund...",
        }
    ),
    config,
)
```

그래프는 `interrupt()`에서 일시 정지하고, 체크포인터에 상태를 저장하고, 기다립니다. `Command(resume=...)`로 재개하면 `human_review` 노드가 처음부터 다시 실행되고, `interrupt()`가 재개 값을 반환하며, 그래프가 계속됩니다. `thread_id`가 이 대화의 상태를 하나로 묶습니다.

## 요약과 다음 단계

### 핵심 통찰

이 이메일 에이전트를 만들면서 Graph API식 사고방식을 볼 수 있습니다.

- **[개별 단계로 나누기](#step-1-map-out-your-workflow-as-discrete-steps)**

    각 노드는 한 가지 일을 잘합니다. 노드 경계는 그래프가 체크포인트를 저장하는 곳이므로, 실패하거나 재개할 때 다시 하는 작업이 줄어듭니다.

- **[상태는 공유 메모리](#step-3-design-your-state)**

    형식을 갖춘 텍스트가 아니라 원시 데이터를 저장합니다. 서로 다른 노드가 같은 정보를 다른 방식으로 사용할 수 있습니다.

- **[노드는 함수](#step-4-build-your-nodes)**

    상태를 받아 작업하고 업데이트를 반환합니다. 라우팅할 때는 `Command`로 업데이트와 다음 목적지를 함께 반환합니다.

- **[오류는 흐름의 일부](#handle-errors-appropriately)**

    일시적 실패에는 노드 재시도 정책을 적용하고, 사용자가 고칠 수 있는 문제는 `interrupt()`로 일시 정지하며, 예상하지 못한 오류는 실행을 실패시킵니다.

- **[사람의 입력은 일급 요소](interrupts.md)**

    `interrupt()`는 실행을 일시 정지하고 상태를 저장합니다. 재개하면 노드가 처음부터 다시 실행되므로 `interrupt()` 앞의 작업은 멱등하게 유지하세요.

- **[그래프 구조는 최소한으로](#step-5-wire-it-together)**

    꼭 필요한 에지만 선언합니다. 동적 라우팅이 필요한 노드는 `Command`를 반환하므로 제어 흐름이 명시적이고 추적 가능하게 유지됩니다.

### 노드 세분화의 장단점

대부분의 애플리케이션은 위의 분할을 그대로 사용할 수 있습니다. 노드를 합칠지 나눌지 결정할 때 이 절을 읽으세요.

LangGraph는 **노드** 경계에서 체크포인트를 저장합니다. 인터럽트나 실패 뒤에 실행이 재개되면, 실행이 멈춘 노드의 처음부터 다시 시작합니다. 노드가 작을수록 체크포인트가 잦아지고 반복할 작업이 줄어듭니다.

이 분할이 이메일 에이전트에 알맞은 이유는 다음과 같습니다.

- **외부 서비스의 격리:** Doc Search와 Bug Track은 별도의 노드이므로 재시도가 해당 API 호출에만 한정됩니다.
- **가시성:** 분류가 자체 노드이므로 다음 작업 전에 구조화된 결과를 살펴볼 수 있습니다.
- **서로 다른 실패 유형:** LLM 호출, 조회, 이메일 전송에 각기 다른 재시도 정책을 적용합니다.
- **테스트:** 작은 노드는 단위 테스트하고 재사용하기 쉽습니다.

`Read Email`과 `Classify Intent`를 하나의 노드로 합쳐도 됩니다. 그러면 둘 사이의 체크포인트가 없어지고 실패할 때 둘 다 반복합니다. 대부분의 에이전트에서는 노드를 분리해 얻는 관측 가능성의 이점이 그만한 가치가 있습니다.

검색 결과 캐싱은 노드 함수 안에서 정하는 애플리케이션 수준의 선택입니다. LangGraph는 이를 위한 캐시 API를 규정하지 않습니다. 노드가 많다고 해서 실행이 꼭 느려지는 것은 아닙니다. 기본적으로 체크포인트는 백그라운드에서 기록됩니다([비동기 내구성 모드](checkpointers.md#durability-modes)).

### 다음으로 볼 것

이 안내에서는 Graph API 설계를 소개했습니다. 방법 안내와 관련 안내서로 확장해 보세요.

- **[구축 체크리스트](use-graph-api.md)**

    상태, 제어 흐름, Send, Command, 노드에 대한 결정 안내

- **[상태 정의와 업데이트](graph-api-state.md)**

    스키마, 리듀서, 메시지, 비공개 채널

- **[제어 흐름](graph-api-control-flow.md)**

    순차 실행, 분기, 루프, 재귀 한도

- **[Send와 Command](graph-api-send-command.md)**

    맵리듀스 팬아웃과 한 단계의 업데이트 및 라우팅

- **[노드 설정](graph-api-nodes.md)**

    재시도, 타임아웃, 런타임 컨텍스트, 캐싱

- **[휴먼 인 더 루프 패턴](interrupts.md)**

    도구 승인, 일괄 승인, 기타 인터럽트 패턴

- **[메모리 추가](add-memory.md)**

    단기 체크포인터와 장기 스토어

- **[내결함성](fault-tolerance.md)**

    재시도, 타임아웃, 오류 핸들러, 그래프 기본값

- **[서브그래프](use-subgraphs.md)**

    복잡한 여러 단계 작업을 위한 중첩 그래프

- **[스트리밍](streaming.md)**

    사용자를 위한 실시간 진행 상황 업데이트
