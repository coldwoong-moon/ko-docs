<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-middleware | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 사용자 지정 미들웨어 추가하기

기본 제공 미들웨어나 사용자 지정 미들웨어를 관리형 에이전트에 추가합니다.

미들웨어는 모델 호출, 도구 호출, 에이전트 수명 주기를 둘러싼 동작을 추가합니다. [사용자 지정 도구](managed-agents-tools.md)와 마찬가지로 LangSmith Managed Agents는 미들웨어를 자동으로 찾지 않습니다. 미들웨어를 임포트해 에이전트 정의에 전달하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

사용자 지정 미들웨어를 `middleware/` 아래에 넣고, 에이전트 엔트리에서 임포트한 다음, 에이전트 정의에 전달합니다.

```text
my-agent/
  agent.py
  middleware/
    audit.py
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

`backend`, `store`, `checkpointer`, `memory`, `skills`, 시스템 프롬프트는 여전히 관리형 런타임이 소유합니다. 미들웨어는 모델 호출, 도구 호출, 수명 주기 훅을 둘러싼 에이전트 동작에 집중해야 합니다.

## 미들웨어 추가하기

미들웨어를 사용해 개인 식별 정보(PII)를 가리고, 호출 한도를 적용하고, 실패를 재시도하고, 모델 간에 폴백하고, 모델을 동적으로 선택하거나, 도구 호출을 기록하고 검사할 수 있습니다.

1. **미리 만들어진 미들웨어 사용하기**

    LangChain의 [미리 만들어진 미들웨어](https://docs.langchain.com/oss/python/langchain/middleware/built-in)를 에이전트 정의에서 직접 사용할 수 있습니다.

    ```python title="agent.py"
    from langchain.agents.middleware import ModelCallLimitMiddleware, PIIMiddleware
    from managed_deepagents import define_deep_agent

    agent = define_deep_agent(
        name="support-agent",
        model="openai:gpt-6.1-sol",
        middleware=[
            PIIMiddleware("email", strategy="redact", apply_to_input=True),
            ModelCallLimitMiddleware(run_limit=50),
        ],
    )
    ```

2. **사용자 지정 미들웨어 정의하기(선택)**

    더 고급 방법으로, 로컬 모듈에 [사용자 지정 미들웨어](https://docs.langchain.com/oss/python/langchain/middleware/custom)를 정의합니다.

    !!! note

        미들웨어는 LangChain에서 공유하는 기본 요소입니다. LangSmith Managed Agents는 항상 `ainvoke`와 `astream`으로 에이전트를 호출하므로 사용자 지정 미들웨어는 비동기 훅을 사용해야 합니다. 동기 훅은 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 `invoke`나 `stream`으로 호출할 때 계속 사용할 수 있습니다.

    ```python title="middleware/audit.py"
    from collections.abc import Awaitable, Callable

    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest
    from langgraph.types import Command

    @wrap_tool_call
    async def log_tool_calls(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], Awaitable[ToolMessage | Command]],
    ) -> ToolMessage | Command:
        print(f"Calling tool: {request.tool_call['name']}")
        result = await handler(request)
        print(f"Finished tool: {request.tool_call['name']}")
        return result
    ```

    프로젝트 루트의 에이전트 엔트리에서 미들웨어를 임포트하고 `middleware` 리스트로 전달합니다.

    ```python title="agent.py"
    from managed_deepagents import define_deep_agent

    from middleware.audit import log_tool_calls

    agent = define_deep_agent(
        name="support-agent",
        model="openai:gpt-6.1-sol",
        middleware=[log_tool_calls],
    )
    ```

    미들웨어 임포트는 일반적인 로컬 Python 프로젝트에서와 같은 방식으로 동작해야 합니다.

## 런타임 컨텍스트 사용하기

미들웨어는 일반적인 LangChain 런타임 API로 실행별 컨텍스트를 읽을 수 있습니다. 사용자 ID, 조직 ID, 기능 플래그, 요청 메타데이터, 또는 기본적으로 모델 프롬프트에 들어가서는 안 되는 자격 증명에 컨텍스트를 사용하세요.

예제는 [사용자 지정 미들웨어](https://docs.langchain.com/oss/python/langchain/middleware/custom)를 참고하세요.

LangSmith Managed Agents가 추가하는 호출자, 채널, 샌드박스 필드는 [런타임](managed-agents-runtime.md)을 참고하세요.

미들웨어 훅에서 스레드의 샌드박스에 있는 파일을 읽거나 쓰려면 `runtime.backend`를 사용합니다. [코드에서 샌드박스 파일 읽고 쓰기](managed-agents-sandboxes.md#read-and-write-sandbox-files-from-code)를 참고하세요.

## 배포

`mda dev`와 `mda deploy`는 `middleware/` 아래의 모듈을 포함한 프로젝트 파일을 컴파일된 빌드로 복사합니다. 미들웨어는 Context Hub로 동기화되지 않고 에이전트 코드와 함께 배포됩니다.

## 미들웨어를 사용하는 경우

| 개념 | 종류 | 에이전트에 전달되는 방식 |
| --- | --- | --- |
| **미들웨어** | 애플리케이션 코드 | 에이전트 정의에서 임포트해 전달 |
| **[사용자 지정 도구](managed-agents-tools.md)** | 애플리케이션 코드 | 에이전트 정의에서 임포트해 전달 |
| **[지침](managed-agents-instructions.md)** | 관리형 컨텍스트 | 항상 적용되는 시스템 프롬프트 |

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.
