<!-- 원문: https://arize.com/docs/phoenix/tracing/concepts-tracing/faqs-tracing | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 추적 FAQ

## 트레이스를 기록하는 방법

트레이스를 기록하려면 애플리케이션을 수동 또는 자동으로 계측해야 합니다. 원격 Phoenix 인스턴스에 기록하려면 `PHOENIX_COLLECTOR_ENDPOINT`도 그 인스턴스를 가리키도록 설정해야 합니다.

=== "Local Phoenix"

    기본 포트 `6006`에서 로컬로 Phoenix를 실행한다면 추가 설정이 필요하지 않습니다.

    ```python
    import phoenix as px
    from openinference.instrumentation.langchain import LangChainInstrumentor
    from phoenix.otel import register

    px.launch_app()

    tracer_provider = register()
    LangChainInstrumentor().instrument(tracer_provider=tracer_provider)

    # run your LangChain application
    ```

=== "Remote Phoenix"

    원격 Phoenix 인스턴스를 실행한다면 등록하기 전에 `PHOENIX_COLLECTOR_ENDPOINT`를 그 URL로 설정하세요. 값은 URL로 파싱되므로 스킴을 포함하세요.

    ```python
    import os
    from openinference.instrumentation.langchain import LangChainInstrumentor
    from phoenix.otel import register

    # assume phoenix is running at 162.159.135.42:6007
    os.environ["PHOENIX_COLLECTOR_ENDPOINT"] = "http://162.159.135.42:6007"

    tracer_provider = register()
    LangChainInstrumentor().instrument(tracer_provider=tracer_provider)

    # run your LangChain application
    ```

    나머지 연결 설정은 [환경 변수](https://arize.com/docs/phoenix/sdk-api-reference#environment-variables)를 참고하세요.

## 추적을 끄는 방법

추적은 일시적으로 멈추거나 영구적으로 비활성화할 수 있습니다.

**컨텍스트 관리자로 추적 일시 중지하기**

문서 청크 분할 과정처럼 추적을 원하지 않는 코드 구간이 있다면 아래와 같이 `suppress_tracing` 컨텍스트 관리자 안에 넣을 수 있습니다.

```python
from phoenix.trace import suppress_tracing

with suppress_tracing():
    # Code running inside this block doesn't generate traces.
    # For example, running LLM evals here won't generate additional traces.
    ...
# Tracing will resume outside the block.
...
```

**자동 계측기를 영구적으로 계측 해제하기**

자동 계측기에서 `.uninstrument()`를 호출하면 추적이 영구적으로 제거됩니다. 아래는 각각 LangChain, LlamaIndex, OpenAI의 예제입니다.

```python
LangChainInstrumentor().uninstrument()
LlamaIndexInstrumentor().uninstrument()
OpenAIInstrumentor().uninstrument()
# etc.
```

## OpenAI에서 스트리밍할 때 토큰 수를 얻으려면 어떻게 하나요?

스트리밍할 때 토큰 수를 얻으려면 `openai>=1.26`을 설치하고 `create`를 호출할 때 `stream_options={"include_usage": True}`를 설정하세요. 아래는 예제 Python 코드 조각입니다. 자세한 내용은 [OpenAI의 스트리밍 사용량 통계 발표](https://community.openai.com/t/usage-stats-now-available-when-using-streaming-with-the-chat-completions-api-or-completions-api/738156)를 참고하세요.

```python
response = openai.OpenAI().chat.completions.create(
    model="gpt-5.6-terra",
    messages=[{"role": "user", "content": "Write a haiku."}],
    max_tokens=20,
    stream=True,
    stream_options={"include_usage": True},
)
```

## 사용자 지정 LangChain 구성 요소 사용하기

LangChain 구성 요소(예: 검색기)를 사용자 지정했다면 추가 단계 없이는 그 구성 요소가 추적되지 않을 수 있습니다. 내부적으로 계측은 트레이스가 나타나도록 구성 요소가 LangChain 기본 클래스를 상속하는 것에 의존합니다. 아래는 LangChain 기본 클래스를 상속해 [사용자 지정 검색기](https://python.langchain.com/v0.1/docs/modules/data_connection/retrievers/custom_retriever/)를 만들고 트레이스가 나타나게 하는 예제입니다.

```python
from typing import List

from langchain_core.callbacks import CallbackManagerForRetrieverRun
from langchain_core.retrievers import BaseRetriever, Document
from openinference.instrumentation.langchain import LangChainInstrumentor
from opentelemetry import trace as trace_api
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk import trace as trace_sdk
from opentelemetry.sdk.trace.export import SimpleSpanProcessor

endpoint = "http://127.0.0.1:6006/v1/traces"  # OTLPSpanExporter POSTs here verbatim, so the URL carries the OTLP path
tracer_provider = trace_sdk.TracerProvider()
trace_api.set_tracer_provider(tracer_provider)
tracer_provider.add_span_processor(SimpleSpanProcessor(OTLPSpanExporter(endpoint)))

LangChainInstrumentor().instrument()

class CustomRetriever(BaseRetriever):
    """
    This example is taken from langchain docs.
    https://python.langchain.com/v0.1/docs/modules/data_connection/retrievers/custom_retriever/
    A custom retriever that contains the top k documents that contain the user query.
    This retriever only implements the sync method _get_relevant_documents.
    If the retriever were to involve file access or network access, it could benefit
    from a native async implementation of `_aget_relevant_documents`.
    As usual, with Runnables, there's a default async implementation that's provided
    that delegates to the sync implementation running on another thread.
    """

    k: int
    """Number of top results to return"""

    def _get_relevant_documents(
        self, query: str, *, run_manager: CallbackManagerForRetrieverRun
    ) -> List[Document]:
        """Sync implementations for retriever."""
        matching_documents: List[Document] = []

        # Custom logic to find the top k documents that contain the query

        for index in range(self.k):
            matching_documents.append(Document(page_content=f"dummy content at {index}", score=1.0))
        return matching_documents

retriever = CustomRetriever(k=3)

if __name__ == "__main__":
    documents = retriever.invoke("what is the meaning of life?")
```

## 다음 단계

- [프로젝트](../llm-traces/projects.md): 애플리케이션이 보내는 스팬, 트레이스, 세션을 봅니다.
