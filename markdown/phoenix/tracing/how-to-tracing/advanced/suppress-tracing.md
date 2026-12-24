<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/advanced/suppress-tracing | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 추적 억제하기

## 추적을 끄는 방법

추적은 일시적으로 멈추거나 영구적으로 비활성화할 수 있습니다.

### 컨텍스트 관리자로 추적 일시 중지하기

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

### 자동 계측기를 영구적으로 해제하기

자동 계측기에서 `.uninstrument()`를 호출하면 추적이 영구적으로 제거됩니다. 아래는 각각 LangChain, LlamaIndex, OpenAI의 예제입니다.

```python
LangChainInstrumentor().uninstrument()
LlamaIndexInstrumentor().uninstrument()
OpenAIInstrumentor().uninstrument()
# etc.
```

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 애플리케이션이 보내는 스팬, 트레이스, 세션을 봅니다.
