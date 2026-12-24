<!-- 원문: https://docs.langchain.com/langsmith/trace-openai | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAI로 추적하기

Python/TypeScript의 [`wrap_openai`](https://reference.langchain.com/python/langsmith/wrappers/_openai/wrap_openai) / [`wrapOpenAI`](https://reference.langchain.com/javascript/langsmith/wrappers/wrapOpenAI) 메서드를 사용하면 OpenAI 클라이언트를 감싸 트레이스를 자동으로 기록할 수 있습니다. 데코레이터나 함수 래핑이 필요 없습니다! 래퍼를 사용하면 도구 호출과 멀티모달 콘텐츠 블록을 포함한 메시지가 LangSmith에서 보기 좋게 표시됩니다. 래퍼는 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable) 데코레이터나 [`traceable`](https://reference.langchain.com/javascript/langsmith/traceable/traceable) 함수와도 매끄럽게 동작하므로 같은 에이전트에서 둘 다 사용할 수 있습니다.

!!! note

    트레이스를 보내기 전에 한 번 [에이전트를 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)으로 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

!!! note

    [`wrap_openai`](https://reference.langchain.com/python/langsmith/wrappers/_openai/wrap_openai)나 [`wrapOpenAI`](https://reference.langchain.com/javascript/langsmith/wrappers/wrapOpenAI)를 사용하더라도 트레이스가 LangSmith에 기록되려면 `LANGSMITH_TRACING` 환경 변수를 `'true'`로 설정해야 합니다. 덕분에 코드를 바꾸지 않고도 추적을 켜고 끌 수 있습니다.

    또한 `LANGSMITH_API_KEY` 환경 변수를 API 키로 설정해야 합니다(자세한 내용은 [설정](https://docs.langchain.com) 참고).

    LangSmith API 키가 여러 워크스페이스에 연결되어 있다면 `LANGSMITH_WORKSPACE_ID` 환경 변수로 사용할 워크스페이스를 지정하세요.

    `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`를 등록된 에이전트와 환경으로 설정하세요. [에이전트의 추적 설정하기](create-an-agent.md#configure-tracing-for-the-agent)를 참고하세요.

=== "Python"

    ```python
    import openai
    from langsmith import traceable
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(openai.Client())

    @traceable(run_type="tool", name="Retrieve Context")
    def my_tool(question: str) -> str:
      return "During this morning's meeting, we solved all world conflict."

    @traceable(name="Chat Pipeline")
    def chat_pipeline(question: str):
      context = my_tool(question)
      messages = [
          { "role": "system", "content": "You are a helpful assistant. Please respond to the user's request only based on the given context." },
          { "role": "user", "content": f"Question: {question}\nContext: {context}"}
      ]
      chat_completion = client.chat.completions.create(
          model="gpt-6.1-sol", messages=messages
      )
      return chat_completion.choices[0].message.content

    chat_pipeline("Can you summarize this morning's meetings?")
    ```

OpenAI 호환 API를 제공하는 제공자를 추적하려면 [OpenAI 호환 제공자 추적하기](trace-with-openai-compatible.md)를 참고하세요.
