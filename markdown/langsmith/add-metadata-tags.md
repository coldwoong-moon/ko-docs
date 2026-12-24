<!-- 원문: https://docs.langchain.com/langsmith/add-metadata-tags | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스에 메타데이터와 태그 추가하기

LangSmith는 트레이스와 함께 임의의 메타데이터와 태그를 보내는 기능을 지원합니다.

태그는 트레이스를 분류하거나 레이블을 붙이는 데 사용하는 문자열입니다. 메타데이터는 트레이스에 대한 추가 정보를 저장하는 데 사용하는 키-값 쌍의 딕셔너리입니다.

둘 다 트레이스가 실행된 환경, 실행을 시작한 사용자, 내부 상관관계 ID 같은 추가 정보를 트레이스와 연결하는 데 유용합니다. 태그와 메타데이터에 대한 자세한 내용은 [개념](observability-concepts.md#tags) 페이지를 참고하세요. 메타데이터와 태그로 트레이스와 실행을 쿼리하는 방법은 [트레이스 필터링하기](filter-traces.md) 페이지를 참고하세요. 각 트레이스의 최종 사용자를 기록하려면 `user_id` 메타데이터 키를 사용하세요. [사용자 추적하기](users.md)를 참고하세요.

=== "Python"

    ```python
    import openai
    import langsmith as ls
    from langsmith.wrappers import wrap_openai

    client = openai.Client()
    messages = [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Hello!"}
    ]

    # You can set metadata & tags **statically** when decorating a function
    # Use the @traceable decorator with tags and metadata
    # Ensure that the LANGSMITH_TRACING environment variables are set for @traceable to work
    @ls.traceable(
        run_type="llm",
        name="OpenAI Call Decorator",
        tags=["my-tag"],
        metadata={"my-key": "my-value"}
    )
    def call_openai(
        messages: list[dict], model: str = "gpt-5.4-mini"
    ) -> str:
        # You can also dynamically set metadata on the parent run:
        rt = ls.get_current_run_tree()
        rt.metadata["some-conditional-key"] = "some-val"
        rt.tags.extend(["another-tag"])
        return client.chat.completions.create(
            model=model,
            messages=messages,
        ).choices[0].message.content

    call_openai(
        messages,
        # To add at **invocation time**, when calling the function.
        # via the langsmith_extra parameter
        langsmith_extra={"tags": ["my-other-tag"], "metadata": {"my-other-key": "my-value"}}
    )

    # or you can dynamically set default metadata for runs in the given scope
    # tracing_context doesn't create a span itself, but it does initialize the
    # context for child spans that are created.
    with ls.tracing_context(metadata={"default-key": "default-value"}):
        call_openai(messages)

    # Alternatively, you can use the trace context manager
    # This creates a new span with the given metadata and tags
    with ls.trace(
        name="OpenAI Call Trace",
        run_type="llm",
        inputs={"messages": messages},
        tags=["my-tag"],
        metadata={"my-key": "my-value"},
    ) as rt:
        chat_completion = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=messages,
        )
        rt.metadata["some-conditional-key"] = "some-val"
        rt.end(outputs={"output": chat_completion})

    # You can use the same techniques with the wrapped client
    patched_client = wrap_openai(
        client, tracing_extra={"metadata": {"my-key": "my-value"}, "tags": ["a-tag"]}
    )
    chat_completion = patched_client.chat.completions.create(
        model="gpt-5.4-mini",
        messages=messages,
        langsmith_extra={
            "tags": ["my-other-tag"],
            "metadata": {"my-other-key": "my-value"},
        },
    )
    ```

!!! tip

    **LangSmith Agent Server**: Agent Server 배포에서 호출마다 메타데이터를 동적으로 추가하려면 [팩토리 함수](graph-rebuild.md)에서 `tracing_context`를 사용하는 것이 좋습니다. 예제는 [배포된 에이전트의 추적 사용자 지정하기](conditional-tracing.md#customize-tracing-in-deployed-agents)를 참고하세요.

## 트레이스에 코드 버전 기록하기

LangSmith SDK는 트레이스를 만든 커밋을 모든 실행의 메타데이터에 `revision_id` 키로 기록할 수 있습니다.

SDK는 `LANGSMITH_REVISION_ID` 환경 변수에서 `revision_id`를 읽습니다. 설정되어 있지 않으면 이전 이름인 `LANGCHAIN_REVISION_ID`를 읽습니다. 실행 메타데이터에 명시적으로 설정한 `revision_id`가 둘보다 우선합니다.

애플리케이션을 빌드하거나 배포할 때 환경 변수를 설정합니다. 예를 들어 Dockerfile에서는 다음과 같이 합니다.

```dockerfile
ARG GIT_SHA
ENV LANGSMITH_REVISION_ID=$GIT_SHA
```

그런 다음 이미지를 빌드할 때 커밋을 전달합니다.

```bash
docker build --build-arg GIT_SHA=$(git rev-parse HEAD) .
```

특정 커밋의 트레이스를 찾으려면 `revision_id` 메타데이터 키로 필터링하세요. [트레이스 필터링하기](filter-traces.md)를 참고하세요.
