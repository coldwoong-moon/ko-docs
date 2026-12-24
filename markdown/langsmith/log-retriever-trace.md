<!-- 원문: https://docs.langchain.com/langsmith/log-retriever-trace | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 검색기 트레이스 기록하기

RAG 파이프라인을 문서 수준에서 파악할 수 있도록 LangSmith 트레이스에 검색 단계를 기록합니다.

많은 LLM 애플리케이션이 검색 증강 생성(RAG) 파이프라인의 일부로 벡터 데이터베이스, 지식 그래프, 기타 인덱스에서 문서를 검색합니다. LangSmith는 검색기 단계를 위한 전용 렌더링을 제공하므로 검색된 문서를 살펴보고 검색 문제를 진단하기가 더 쉽습니다.

!!! note

    이 단계는 **선택 사항**입니다. 건너뛰어도 검색기 데이터는 기록되지만 LangSmith가 검색기 전용 형식으로 렌더링하지 않습니다.

검색기 전용 렌더링을 활성화하려면 다음 두 단계를 완료하세요.

## `run_type`을 retriever로 설정하기

[traceable](https://reference.langchain.com/python/langsmith/run_helpers/traceable) 데코레이터(Python)나 `traceable` 래퍼(TypeScript)에 [`run_type="retriever"`](run-data-format.md#run-types)를 전달합니다. 그러면 LangSmith가 이 단계를 검색 실행으로 취급하고 [LangSmith UI](https://smith.langchain.com)에서 검색기 전용 렌더링을 적용합니다.

```python
from langsmith import traceable

@traceable(run_type="retriever")
def retrieve_docs(query):
    ...
```

`traceable` 대신 [RunTree API](annotate-code.md#use-the-runtree-api)를 사용한다면 `RunTree` 객체를 만들 때 `run_type="retriever"`를 전달하세요.

## 예상 형식으로 문서 반환하기

검색기 함수에서 딕셔너리의 리스트(Python)나 객체의 리스트(TypeScript)를 반환합니다. 리스트의 각 항목은 검색된 문서를 나타내며 다음 필드를 포함해야 합니다.

| 필드 | 타입 | 설명 |
|---|---|---|
| `page_content` | string | 검색된 문서의 텍스트 내용. |
| `type` | string | 항상 `"Document"`여야 합니다. |
| `metadata` | object | 소스 URL, 청크 ID, 점수처럼 문서에 대한 메타데이터가 담긴 키-값 쌍. 이 메타데이터는 트레이스에서 문서와 함께 표시됩니다. |

다음 예제는 두 요구 사항을 모두 적용한 완전한 검색기 구현을 보여 줍니다.

=== "Python"

    ```python
    from langsmith import traceable

    def _convert_docs(results):
        return [
            {
                "page_content": r,
                "type": "Document",
                "metadata": {"foo": "bar"}
            }
            for r in results
        ]

    @traceable(run_type="retriever")
    def retrieve_docs(query):
        # Returning hardcoded placeholder documents.
        # In production, replace with a real vector database or document index.
        contents = ["Document contents 1", "Document contents 2", "Document contents 3"]
        return _convert_docs(contents)

    retrieve_docs("User query")
    ```

LangSmith UI에서 검색된 각 문서를 내용 및 메타데이터와 함께 볼 수 있습니다.

## 관련 문서

- [추적을 위해 코드에 주석 달기](annotate-code.md): `traceable`, `RunTree`, REST API를 포함한 모든 추적 방법의 개요.
- [LLM 호출 기록하기](log-llm-trace.md): LLM 단계에 대한 비슷한 사용자 지정 로깅 요구 사항.
