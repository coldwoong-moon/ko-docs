<!-- 원문: https://docs.ragas.io/en/stable/references/generate/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 생성


<a id="ragas.testset.synthesizers.generate"></a>

## `TestsetGenerator` {#ragas.testset.synthesizers.generate.TestsetGenerator}

`dataclass`

```python
TestsetGenerator(
    llm: BaseRagasLLM,
    embedding_model: BaseRagasEmbeddings,
    knowledge_graph: KnowledgeGraph = KnowledgeGraph(),
    persona_list: t.Optional[t.List[Persona]] = None,
    llm_context: t.Optional[str] = None,
)
```

주어진 시나리오와 매개변수를 기반으로 평가 데이터셋을 생성합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `llm` | `BaseRagasLLM` | 생성 과정에 사용할 언어 모델입니다. |
| `knowledge_graph` | `KnowledgeGraph, default empty` | 생성 과정에 사용할 지식 그래프입니다. |
| `llm_context` | `Optional[str], default None` | 응답을 생성할 때 LLM에 제공할 추가 컨텍스트입니다. 이 컨텍스트는 LLM이 쿼리와 답변을 생성하는 방식을 안내하는 데 사용됩니다. |

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py)의 소스 코드

### `from_langchain` {#ragas.testset.synthesizers.generate.TestsetGenerator.from_langchain}

`classmethod`

```python
from_langchain(
    llm: LangchainLLM,
    embedding_model: LangchainEmbeddings,
    knowledge_graph: t.Optional[KnowledgeGraph] = None,
    llm_context: t.Optional[str] = None,
) -> TestsetGenerator
```

Langchain LLM에서 `TestsetGenerator`를 만듭니다.

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py#L76-L93)의 소스 코드

### `from_llama_index` {#ragas.testset.synthesizers.generate.TestsetGenerator.from_llama_index}

`classmethod`

```python
from_llama_index(
    llm: LlamaIndexLLM,
    embedding_model: LlamaIndexEmbedding,
    knowledge_graph: t.Optional[KnowledgeGraph] = None,
    llm_context: t.Optional[str] = None,
) -> TestsetGenerator
```

LlamaIndex LLM과 임베딩 모델에서 `TestsetGenerator`를 만듭니다.

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py#L95-L112)의 소스 코드

### `generate_with_langchain_docs` {#ragas.testset.synthesizers.generate.TestsetGenerator.generate_with_langchain_docs}

```python
generate_with_langchain_docs(
    documents: t.Sequence[LCDocument],
    testset_size: int,
    transforms: t.Optional[Transforms] = None,
    transforms_llm: t.Optional[BaseRagasLLM] = None,
    transforms_embedding_model: t.Optional[BaseRagasEmbeddings] = None,
    query_distribution: t.Optional[QueryDistribution] = None,
    run_config: t.Optional[RunConfig] = None,
    callbacks: t.Optional[Callbacks] = None,
    token_usage_parser: t.Optional[TokenUsageParser] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
    return_executor: bool = False,
) -> t.Union[Testset, Executor]
```

주어진 Langchain 문서와 매개변수를 기반으로 평가 데이터셋을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `documents` | `Sequence[LCDocument]` | 원본 자료로 사용할 Langchain 문서의 시퀀스 | *필수* |
| `testset_size` | `int` | 생성할 테스트 샘플의 수 | *필수* |
| `transforms` | `Optional[Transforms]` | 문서에 적용할 사용자 지정 변환. 기본값은 None | `None` |
| `transforms_llm` | `Optional[BaseRagasLLM]` | 인스턴스의 LLM과 다른 경우 변환에 사용할 LLM. 기본값은 None | `None` |
| `transforms_embedding_model` | `Optional[BaseRagasEmbeddings]` | 인스턴스의 모델과 다른 경우 변환에 사용할 임베딩 모델. 기본값은 None | `None` |
| `query_distribution` | `Optional[QueryDistribution]` | 생성할 쿼리 유형의 분포. 기본값은 None | `None` |
| `run_config` | `Optional[RunConfig]` | 생성 실행의 구성. 기본값은 None | `None` |
| `callbacks` | `Optional[Callbacks]` | 생성 중에 사용할 콜백. 기본값은 None | `None` |
| `token_usage_parser` | `Optional[TokenUsageParser]` | LLMResult 객체를 파싱해 TokenUsage 객체를 반환합니다. 생성 과정의 비용을 계산하는 데 사용합니다. | `None` |
| `with_debugging_logs` | `bool` | 디버그 로그를 포함할지 여부. 기본값은 False | `False` |
| `raise_exceptions` | `bool` | 생성 중에 예외를 발생시킬지 여부. 기본값은 True | `True` |
| `return_executor` | `bool` | True이면 생성을 실행하는 대신 Executor 인스턴스를 반환합니다. 반환된 executor의 executor.cancel()을 호출해 실행을 취소할 수 있습니다. 결과를 얻으려면 executor.results()를 호출하세요. 기본값은 False입니다. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Testset or Executor` | return_executor가 False이면 생성된 평가 데이터셋을 반환합니다. return_executor가 True이면 취소할 수 있는 실행을 위해 Executor 인스턴스를 반환합니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 초기화할 때나 인수로 LLM 또는 임베딩 모델이 제공되지 않은 경우 |

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py#L114-L220)의 소스 코드

### `generate_with_llamaindex_docs` {#ragas.testset.synthesizers.generate.TestsetGenerator.generate_with_llamaindex_docs}

```python
generate_with_llamaindex_docs(
    documents: t.Sequence[LlamaIndexDocument],
    testset_size: int,
    transforms: t.Optional[Transforms] = None,
    transforms_llm: t.Optional[LlamaIndexLLM] = None,
    transforms_embedding_model: t.Optional[LlamaIndexEmbedding] = None,
    query_distribution: t.Optional[QueryDistribution] = None,
    run_config: t.Optional[RunConfig] = None,
    callbacks: t.Optional[Callbacks] = None,
    token_usage_parser: t.Optional[TokenUsageParser] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
)
```

주어진 시나리오와 매개변수를 기반으로 평가 데이터셋을 생성합니다.

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py#L222-L300)의 소스 코드

### `generate_with_chunks` {#ragas.testset.synthesizers.generate.TestsetGenerator.generate_with_chunks}

```python
generate_with_chunks(
    chunks: t.Sequence[t.Union[LCDocument, str]],
    testset_size: int,
    transforms: t.Optional[Transforms] = None,
    transforms_llm: t.Optional[BaseRagasLLM] = None,
    transforms_embedding_model: t.Optional[BaseRagasEmbeddings] = None,
    query_distribution: t.Optional[QueryDistribution] = None,
    run_config: t.Optional[RunConfig] = None,
    callbacks: t.Optional[Callbacks] = None,
    token_usage_parser: t.Optional[TokenUsageParser] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
    return_executor: bool = False,
) -> t.Union[Testset, Executor]
```

미리 청크로 나누어 제공된 문서를 기반으로 평가 데이터셋을 생성합니다.

이 메서드를 사용하면 이미 청크로 나눈 문서를 제공해 내부 청킹 과정을 건너뛸 수 있습니다. 입력 문서는 직접 `NodeType.CHUNK`로 취급됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `chunks` | `Sequence[Union[LCDocument, str]]` | 청크로 사용할 Langchain 문서 또는 문자열의 시퀀스입니다. 문자열은 자동으로 Document로 변환됩니다. | *필수* |
| `testset_size` | `int` | 생성할 테스트 샘플의 수 | *필수* |
| `transforms` | `Optional[Transforms]` | 청크에 적용할 사용자 지정 변환. 기본값은 None | `None` |
| `transforms_llm` | `Optional[BaseRagasLLM]` | 인스턴스의 LLM과 다른 경우 변환에 사용할 LLM. 기본값은 None | `None` |
| `transforms_embedding_model` | `Optional[BaseRagasEmbeddings]` | 인스턴스의 모델과 다른 경우 변환에 사용할 임베딩 모델. 기본값은 None | `None` |
| `query_distribution` | `Optional[QueryDistribution]` | 생성할 쿼리 유형의 분포. 기본값은 None | `None` |
| `run_config` | `Optional[RunConfig]` | 생성 실행의 구성. 기본값은 None | `None` |
| `callbacks` | `Optional[Callbacks]` | 생성 중에 사용할 콜백. 기본값은 None | `None` |
| `token_usage_parser` | `Optional[TokenUsageParser]` | LLMResult 객체를 파싱해 TokenUsage 객체를 반환합니다. | `None` |
| `with_debugging_logs` | `bool` | 디버그 로그를 포함할지 여부. 기본값은 False | `False` |
| `raise_exceptions` | `bool` | 생성 중에 예외를 발생시킬지 여부. 기본값은 True | `True` |
| `return_executor` | `bool` | True이면 생성을 실행하는 대신 Executor 인스턴스를 반환합니다. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Testset or Executor` | return_executor가 False이면 생성된 평가 데이터셋을 반환합니다. return_executor가 True이면 Executor 인스턴스를 반환합니다. |

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py#L302-L412)의 소스 코드

### `generate` {#ragas.testset.synthesizers.generate.TestsetGenerator.generate}

```python
generate(
    testset_size: int,
    query_distribution: t.Optional[QueryDistribution] = None,
    num_personas: int = 3,
    run_config: t.Optional[RunConfig] = None,
    batch_size: t.Optional[int] = None,
    callbacks: t.Optional[Callbacks] = None,
    token_usage_parser: t.Optional[TokenUsageParser] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
    return_executor: bool = False,
) -> t.Union[Testset, Executor]
```

주어진 시나리오와 매개변수를 기반으로 평가 데이터셋을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `testset_size` | `int` | 생성할 샘플의 수입니다. | *필수* |
| `query_distribution` | `Optional[QueryDistribution]` | 시나리오 시뮬레이터와 그 확률을 담은 튜플의 리스트입니다. None이면 기본 시뮬레이터를 사용합니다. | `None` |
| `num_personas` | `int` | 생성하거나 persona_list에서 가져와 사용할 페르소나의 수입니다. | `3` |
| `run_config` | `Optional[RunConfig]` | 생성 과정을 실행하기 위한 구성입니다. | `None` |
| `batch_size` | `t.Optional[int]` | 배치의 크기입니다. None(기본값)으로 설정하면 배치 처리를 하지 않습니다. | `None` |
| `callbacks` | `Optional[Callbacks]` | 생성 과정에 사용할 Langchain 스타일의 콜백입니다. 생성 과정을 로그로 남기거나 다른 메타데이터를 추가하는 데 사용할 수 있습니다. | `None` |
| `token_usage_parser` | `Optional[TokenUsageParser]` | LLMResult 객체를 파싱해 TokenUsage 객체를 반환합니다. 생성 과정의 비용을 계산하는 데 사용합니다. | `None` |
| `with_debugging_logs` | `bool` | True이면 여러 구성 요소의 디버그 로깅을 활성화합니다. | `False` |
| `raise_exceptions` | `bool` | True이면 생성 과정 중에 예외를 발생시킵니다. | `True` |
| `return_executor` | `bool` | True이면 생성을 실행하는 대신 Executor 인스턴스를 반환합니다. 반환된 executor의 executor.cancel()을 호출해 실행을 취소할 수 있습니다. 결과를 얻으려면 executor.results()를 호출하세요. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Testset or Executor` | return_executor가 False이면 생성된 TestsetSample들을 담은 데이터셋을 반환합니다. return_executor가 True이면 취소할 수 있는 실행을 위해 Executor 인스턴스를 반환합니다. |

!!! note "참고"
    이 함수는 다음 단계를 수행합니다.

    1. 시나리오를 설정하고, 필요하면 디버그 로깅을 설정합니다.
    2. Executor를 사용해 시나리오를 생성합니다.
    3. 여러 시나리오 유형의 분할 값을 계산합니다.
    4. 각 시나리오의 샘플을 생성합니다.
    5. 결과를 EvaluationDataset으로 모읍니다.

[`ragas/testset/synthesizers/generate.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/generate.py#L414-L626)의 소스 코드

