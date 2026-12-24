<!-- 원문: https://docs.langchain.com/oss/python/langgraph/observability | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 관측 가능성

트레이스(trace)는 에이전트가 입력에서 출력으로 가기까지 거치는 일련의 단계입니다. 각 단계는 실행(run)으로 표현됩니다. [LangSmith](https://smith.langchain.com)를 사용해 이 실행 단계들을 시각화할 수 있습니다. 사용하려면 [에이전트의 추적을 활성화](https://docs.langchain.com/langsmith/trace-with-langgraph)하세요. 그러면 다음을 할 수 있습니다.

* [로컬에서 실행 중인 에이전트 디버깅](https://docs.langchain.com/langsmith/observability-studio#debug-langsmith-traces).
* [에이전트 성능 평가](https://docs.langchain.com/oss/python/langchain/test/evals).
* [에이전트 모니터링](https://docs.langchain.com/langsmith/dashboards).

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 (무료로) 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](https://docs.langchain.com/langsmith/create-account-api-key) 안내서를 따릅니다.

## 추적 활성화하기

!!! note

    트레이스를 보내기 전에 [에이전트를 한 번 만들어](https://docs.langchain.com/langsmith/create-an-agent) 두세요. [에이전트 주소 지정](https://docs.langchain.com/langsmith/log-traces-to-agent)을 사용해 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](https://docs.langchain.com/langsmith/create-an-agent#use-an-environment-project)을 사용합니다.

에이전트의 추적을 활성화하려면 다음 환경 변수를 설정합니다.

```bash
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
```

트레이스는 설정할 때 지정한 대상에 나타납니다.

자세한 내용은 [LangGraph로 추적하기](https://docs.langchain.com/langsmith/trace-with-langgraph)를 참고하세요.

## 선택적으로 추적하기

LangSmith의 `tracing_context` 컨텍스트 관리자를 사용해 특정 호출이나 에이전트의 일부만 추적할 수 있습니다.

```python
import langsmith as ls

# This WILL be traced
with ls.tracing_context(enabled=True):
    agent.invoke({"messages": [{"role": "user", "content": "Send a test email to alice@example.com"}]})

# This will NOT be traced (if LANGSMITH_TRACING is not set)
agent.invoke({"messages": [{"role": "user", "content": "Send another email"}]})
```

<a id="log-to-a-project"></a>

## 에이전트와 환경 선택하기

`LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`로 등록된 에이전트와 환경을 선택합니다. 요청별로 라우팅하려면 코드에서 에이전트 주소를 전달합니다. [에이전트에 트레이스 기록하기](https://docs.langchain.com/langsmith/log-traces-to-agent)를 참고하세요.

`project_name`이 필요한 통합에서는 환경의 [`tracer_session_name`](https://docs.langchain.com/langsmith/create-an-agent#use-an-environment-project)을 사용합니다.

## 트레이스에 메타데이터 추가하기

트레이스에 사용자 지정 메타데이터와 태그를 붙일 수 있습니다.

```python
response = agent.invoke(
    {"messages": [{"role": "user", "content": "Send a welcome email"}]},
    config={
        "tags": ["production", "email-assistant", "v1.0"],
        "metadata": {
            "user_id": "user_123",
            "session_id": "session_456",
            "environment": "production"
        }
    }
)
```

`tracing_context`도 세밀한 제어를 위해 태그와 메타데이터를 받습니다.

```python
with ls.tracing_context(
    enabled=True,
    tags=["production", "email-assistant", "v1.0"],
    metadata={"user_id": "user_123", "session_id": "session_456", "environment": "production"}):
    response = agent.invoke(
        {"messages": [{"role": "user", "content": "Send a welcome email"}]}
    )
```

이 사용자 지정 메타데이터와 태그는 LangSmith의 트레이스에 첨부됩니다.

!!! tip

    트레이스를 사용해 에이전트를 디버깅, 평가, 모니터링하는 방법은 [LangSmith 문서](https://docs.langchain.com/langsmith/observability)를 참고하세요.

## 익명화기로 트레이스에 민감한 데이터가 기록되지 않게 하기

민감한 데이터가 LangSmith에 기록되지 않도록 마스킹하고 싶을 수 있습니다. [익명화기(anonymizer)](https://docs.langchain.com/langsmith/mask-inputs-outputs#rule-based-masking-of-inputs-and-outputs)를 만들고 설정을 통해 그래프에 적용할 수 있습니다. 이 예제는 LangSmith로 보내는 트레이스에서 사회보장번호 형식 XXX-XX-XXXX와 일치하는 것을 모두 가립니다.

```python title="Python"
from langchain_core.tracers.langchain import LangChainTracer
from langgraph.graph import StateGraph, MessagesState
from langsmith import Client
from langsmith.anonymizer import create_anonymizer

anonymizer = create_anonymizer([
    # Matches SSNs
    { "pattern": r"\b\d{3}-?\d{2}-?\d{4}\b", "replace": "<ssn>" }
])

tracer_client = Client(anonymizer=anonymizer)
tracer = LangChainTracer(client=tracer_client)
# Define the graph
graph = (
    StateGraph(MessagesState)
    ...
    .compile()
    .with_config({'callbacks': [tracer]})
)
```
