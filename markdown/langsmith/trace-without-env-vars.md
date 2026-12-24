<!-- 원문: https://docs.langchain.com/langsmith/trace-without-env-vars | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 환경 변수를 설정하지 않고 추적하기

다음 환경 변수로 추적 활성화 여부, API 엔드포인트, API 키, 추적 대상을 설정할 수 있습니다.

- `LANGSMITH_TRACING`
- `LANGSMITH_API_KEY`
- `LANGSMITH_ENDPOINT`
- `LANGSMITH_AGENT_ID`
- `LANGSMITH_AGENT_ENVIRONMENT`

설정 과정에서 [에이전트를 만드세요](create-an-agent.md). 아래 예제에서는 그 [에이전트 주소](log-traces-to-agent.md)를 사용해 환경 변수 없이 추적을 설정합니다.

사용자 지정 설정으로 실행을 추적해야 하거나, 일반적인 환경 변수를 지원하지 않는 환경(Cloudflare Workers 등)에서 작업하거나, 환경 변수에 의존하고 싶지 않다면 LangSmith에서 프로그래밍 방식으로 추적을 설정할 수 있습니다.

!!! warning

    [Python SDK](https://docs.langchain.com/langsmith/smith-python-sdk) **0.1.95** 버전에서는 `with trace`가 `LANGSMITH_TRACING` 환경 변수를 따릅니다. 자세한 내용은 [릴리스 노트](https://github.com/langchain-ai/langsmith-sdk/releases/tag/v0.1.95)를 참고하세요. 환경 변수를 설정하지 않고 추적을 끄거나 켜려면 다음 예제와 같이 `with tracing_context` 컨텍스트 관리자를 사용하세요.

- Python: 권장하는 방법은 [`tracing_context`](annotate-code.md#use-the-trace-context-manager-python-only) 컨텍스트 관리자를 사용하는 것입니다. `traceable`로 표시한 코드와 `trace` 컨텍스트 관리자 안의 코드 모두에서 동작합니다.
- TypeScript: [`traceable`](https://reference.langchain.com/javascript/langsmith/traceable) 데코레이터에 클라이언트와 `tracingEnabled` 플래그를 모두 전달할 수 있습니다.

=== "Python"

    ```python
    import openai
    from langsmith import Client, agent_address, tracing_context, traceable
    from langsmith.wrappers import wrap_openai

    langsmith_client = Client(
      api_key="YOUR_LANGSMITH_API_KEY",  # This can be retrieved from a secrets manager
      api_url="https://api.smith.langchain.com",  # Update appropriately for self-hosted installations or regional SaaS
      workspace_id="YOUR_WORKSPACE_ID", # Must be specified for API keys scoped to multiple workspaces
    )

    client = wrap_openai(openai.Client())

    @traceable(run_type="tool", name="Retrieve Context")
    def my_tool(question: str) -> str:
      return "During this morning's meeting, we solved all world conflict."

    @traceable
    def chat_pipeline(question: str):
      context = my_tool(question)
      messages = [
          { "role": "system", "content": "You are a helpful assistant. Please respond to the user's request only based on the given context." },
          { "role": "user", "content": f"Question: {question}\nContext: {context}"}
      ]
      chat_completion = client.chat.completions.create(
          model="gpt-5.4-mini", messages=messages
      )
      return chat_completion.choices[0].message.content

    # Can set to False to disable tracing here without changing code structure
    with tracing_context(enabled=True, address=agent_address("<your-agent-id>", "local")):
      # Use langsmith_extra to pass in a custom client
      chat_pipeline("Can you summarize this morning's meetings?", langsmith_extra={"client": langsmith_client})
    ```

동영상 튜토리얼을 선호한다면 LangSmith 입문 강좌의 [추적하는 다른 방법 동영상](https://academy.langchain.com/pages/intro-to-langsmith-preview)을 확인하세요.

## 관련 문서

런타임 조건(클라이언트 요구 사항, 데이터 민감도, 규정 준수 정책 등)에 따라 추적을 동적으로 켜거나 꺼야 한다면 [조건부 추적](conditional-tracing.md)의 예제를 참고하세요.
