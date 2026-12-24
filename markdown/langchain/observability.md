<!-- 원문: https://docs.langchain.com/oss/python/langchain/observability | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 관측 가능성

LangChain으로 에이전트를 만들고 실행할 때는 어떤 [도구](tools.md)를 호출하는지, 어떤 프롬프트를 생성하는지, 어떻게 결정을 내리는지 등 에이전트의 동작을 볼 수 있어야 합니다. [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 만든 LangChain 에이전트는 에이전트 동작을 기록하고, 디버깅하고, 평가하고, 모니터링하는 플랫폼인 [LangSmith](https://docs.langchain.com/langsmith/observability)를 통한 추적을 자동으로 지원합니다.

[*트레이스*](https://docs.langchain.com/langsmith/observability-concepts#traces)는 최초의 사용자 입력부터 최종 응답까지 모든 도구 호출, 모델 상호작용, 결정 지점을 포함해 에이전트 실행의 모든 단계를 기록합니다. 이 실행 데이터는 문제를 디버깅하고, 다양한 입력에서 성능을 평가하고, 프로덕션의 사용 패턴을 모니터링하는 데 도움이 됩니다.

이 안내서에서는 LangChain 에이전트의 추적을 활성화하고 LangSmith로 실행을 분석하는 방법을 보여 줍니다.

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 (무료로) 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](https://docs.langchain.com/langsmith/create-account-api-key) 안내서를 따릅니다.

## 추적 활성화하기

!!! note

    트레이스를 보내기 전에 [에이전트를 한 번 만들어](https://docs.langchain.com/langsmith/create-an-agent) 두세요. [에이전트 주소 지정](https://docs.langchain.com/langsmith/log-traces-to-agent)을 사용해 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](https://docs.langchain.com/langsmith/create-an-agent#use-an-environment-project)을 사용합니다.

모든 LangChain 에이전트는 LangSmith 추적을 자동으로 지원합니다. 활성화하려면 다음 환경 변수를 설정하세요.

```bash
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
```

## 빠른 시작

LangSmith에 트레이스를 기록하는 데 추가 코드는 필요하지 않습니다. 평소처럼 에이전트 코드를 실행하면 됩니다.

```python
from langchain.agents import create_agent

def send_email(to: str, subject: str, body: str):
    """Send an email to a recipient."""
    # ... email sending logic
    return f"Email sent to {to}"

def search_web(query: str):
    """Search the web for information."""
    # ... web search logic
    return f"Search results for: {query}"

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[send_email, search_web],
    system_prompt="You are a helpful assistant that can send emails and search the web."
)

# Run the agent - all steps will be traced automatically
response = agent.invoke({
    "messages": [{"role": "user", "content": "Search for the latest AI news and email a summary to john@example.com"}]
})
```

트레이스는 설정할 때 지정한 대상에 나타납니다.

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
