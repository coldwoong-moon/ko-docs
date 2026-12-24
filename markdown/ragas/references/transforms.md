<!-- 원문: https://docs.ragas.io/en/stable/references/transforms/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 변환


<a id="ragas.testset.transforms"></a>

<a id="ragas.testset.transforms.relationship_builders.cosine.CosineSimilarityBuilder"></a>

## `CosineSimilarityBuilder` {#ragas.testset.transforms.CosineSimilarityBuilder}

`dataclass`

```python
CosineSimilarityBuilder(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    property_name: str = 'embedding',
    new_property_name: str = 'cosine_similarity',
    threshold: float = 0.9,
    block_size: int = 1024,
)
```

기반 클래스: `RelationshipBuilder`

[`ragas/testset/transforms/relationship_builders/cosine.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/relationship_builders/cosine.py)의 소스 코드

<a id="ragas.testset.transforms.relationship_builders.cosine.CosineSimilarityBuilder.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.CosineSimilarityBuilder.generate_execution_plan}

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.List[t.Coroutine]
```

유사한 임베딩 쌍을 찾는 코루틴 작업을 생성합니다. 이 작업은 Executor로 예약하거나 실행할 수 있습니다.

[`ragas/testset/transforms/relationship_builders/cosine.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/relationship_builders/cosine.py#L83-L111)의 소스 코드

<a id="ragas.testset.transforms.extractors.embeddings.EmbeddingExtractor"></a>

## `EmbeddingExtractor` {#ragas.testset.transforms.EmbeddingExtractor}

`dataclass`

```python
EmbeddingExtractor(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    property_name: str = 'embedding',
    embed_property_name: str = 'page_content',
    embedding_model: t.Union[BaseRagasEmbeddings, BaseRagasEmbedding] = embedding_factory(),
)
```

기반 클래스: `Extractor`

지식 그래프의 노드에서 임베딩을 추출하는 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `property_name` | `str` | 임베딩을 저장할 프로퍼티의 이름 |
| `embed_property_name` | `str` | 임베딩할 텍스트가 들어 있는 프로퍼티의 이름 |
| `embedding_model` | `BaseRagasEmbeddings or BaseRagasEmbedding` | 임베딩을 생성하는 데 사용하는 임베딩 모델 |

[`ragas/testset/transforms/extractors/embeddings.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/extractors/embeddings.py)의 소스 코드

<a id="ragas.testset.transforms.extractors.embeddings.EmbeddingExtractor.extract"></a>

### `extract` {#ragas.testset.transforms.EmbeddingExtractor.extract}

`async`

```python
extract(node: Node) -> t.Tuple[str, t.Any]
```

주어진 노드의 임베딩을 추출합니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 임베딩할 프로퍼티가 문자열이 아닌 경우입니다. |

[`ragas/testset/transforms/extractors/embeddings.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/extractors/embeddings.py#L32-L71)의 소스 코드

<a id="ragas.testset.transforms.relationship_builders.traditional.JaccardSimilarityBuilder"></a>

## `JaccardSimilarityBuilder` {#ragas.testset.transforms.JaccardSimilarityBuilder}

`dataclass`

```python
JaccardSimilarityBuilder(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    property_name: str = 'entities',
    key_name: t.Optional[str] = None,
    new_property_name: str = 'jaccard_similarity',
    threshold: float = 0.5,
)
```

기반 클래스: `RelationshipBuilder`

[`ragas/testset/transforms/relationship_builders/traditional.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/relationship_builders/traditional.py)의 소스 코드

<a id="ragas.testset.transforms.relationship_builders.traditional.JaccardSimilarityBuilder.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.JaccardSimilarityBuilder.generate_execution_plan}

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.List[t.Coroutine]
```

유사한 쌍을 찾는 코루틴 작업을 생성합니다. 이 작업은 Executor로 예약하거나 실행할 수 있습니다.

[`ragas/testset/transforms/relationship_builders/traditional.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/relationship_builders/traditional.py#L60-L77)의 소스 코드

<a id="ragas.testset.transforms.engine.Parallel"></a>

## `Parallel` {#ragas.testset.transforms.Parallel}

```python
Parallel(*transformations: t.Union[BaseGraphTransformation, 'Parallel'])
```

병렬로 적용할 변환의 컬렉션입니다.

**예제:**

```pycon
>>> Parallel(HeadlinesExtractor(), SummaryExtractor())
```

[`ragas/testset/transforms/engine.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/engine.py#L32-L33)의 소스 코드

<a id="ragas.testset.transforms.base.BaseGraphTransformation"></a>

## `BaseGraphTransformation` {#ragas.testset.transforms.BaseGraphTransformation}

`dataclass`

```python
BaseGraphTransformation(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
)
```

기반 클래스: `ABC`

KnowledgeGraph에 대한 그래프 변환의 추상 기반 클래스입니다.

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py)의 소스 코드

<a id="ragas.testset.transforms.base.BaseGraphTransformation.transform"></a>

### `transform` {#ragas.testset.transforms.BaseGraphTransformation.transform}

`abstractmethod` `async`

```python
transform(kg: KnowledgeGraph) -> t.Any
```

KnowledgeGraph를 변환하는 추상 메서드입니다. 변환은 멱등적이어야 합니다. 즉, 변환을 여러 번 적용해도 한 번 적용한 것과 같은 결과가 나와야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Any` | 변환된 지식 그래프입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L48-L65)의 소스 코드

<a id="ragas.testset.transforms.base.BaseGraphTransformation.filter"></a>

### `filter` {#ragas.testset.transforms.BaseGraphTransformation.filter}

```python
filter(kg: KnowledgeGraph) -> KnowledgeGraph
```

KnowledgeGraph를 필터링하고 필터링된 그래프를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 필터링할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `KnowledgeGraph` | 필터링된 지식 그래프입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L67-L99)의 소스 코드

<a id="ragas.testset.transforms.base.BaseGraphTransformation.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.BaseGraphTransformation.generate_execution_plan}

`abstractmethod`

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.Sequence[t.Coroutine]
```

Executor가 순차적으로 실행할 코루틴의 시퀀스를 생성합니다. 이 코루틴은 실행되면 변환을 KnowledgeGraph에 기록합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Sequence[t.Coroutine]` | 병렬로 실행할 코루틴의 시퀀스입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L101-L117)의 소스 코드

<a id="ragas.testset.transforms.filters.CustomNodeFilter"></a>

## `CustomNodeFilter` {#ragas.testset.transforms.CustomNodeFilter}

`dataclass`

```python
CustomNodeFilter(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM] = _default_llm_factory(),
    scoring_prompt: PydanticPrompt = QuestionPotentialPrompt(),
    min_score: int = 2,
    rubrics: t.Dict[str, str] = lambda: DEFAULT_RUBRICS(),
)
```

기반 클래스: `LLMBasedNodeFilter`

점수가 min_score보다 작으면 True를 반환합니다

[`ragas/testset/transforms/filters.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/filters.py)의 소스 코드

<a id="ragas.testset.transforms.relationship_builders.cosine.SummaryCosineSimilarityBuilder"></a>

## `SummaryCosineSimilarityBuilder` {#ragas.testset.transforms.SummaryCosineSimilarityBuilder}

`dataclass`

```python
SummaryCosineSimilarityBuilder(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    property_name: str = 'summary_embedding',
    new_property_name: str = 'summary_cosine_similarity',
    threshold: float = 0.1,
    block_size: int = 1024,
)
```

기반 클래스: `CosineSimilarityBuilder`

[`ragas/testset/transforms/relationship_builders/cosine.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/relationship_builders/cosine.py)의 소스 코드

<a id="ragas.testset.transforms.base.Extractor"></a>

## `Extractor` {#ragas.testset.transforms.Extractor}

`dataclass`

```python
Extractor(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
)
```

기반 클래스: `BaseGraphTransformation`

노드에서 특정 프로퍼티를 추출해 KnowledgeGraph를 변환하는 추출기의 추상 기반 클래스입니다.

**함수:**

| 이름 | 설명 |
| --- | --- |
| `transform` | 노드에서 프로퍼티를 추출해 KnowledgeGraph를 변환합니다. |
| `extract` | 노드에서 특정 프로퍼티를 추출하는 추상 메서드입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py)의 소스 코드

<a id="ragas.testset.transforms.base.Extractor.transform"></a>

### `transform` {#ragas.testset.transforms.Extractor.transform}

`async`

```python
transform(kg: KnowledgeGraph) -> t.List[t.Tuple[Node, t.Tuple[str, t.Any]]]
```

노드에서 프로퍼티를 추출해 KnowledgeGraph를 변환합니다. `filter` 메서드로 그래프를 필터링하고 `extract` 메서드로 각 노드에서 프로퍼티를 추출합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.List[t.Tuple[Node, t.Tuple[str, t.Any]]]` | 튜플의 리스트입니다. 각 튜플에는 노드와 추출된 프로퍼티가 들어 있습니다. |

**예제:**

```pycon
>>> kg = KnowledgeGraph(nodes=[Node(id=1, properties={"name": "Node1"}), Node(id=2, properties={"name": "Node2"})])
>>> extractor = SomeConcreteExtractor()
>>> extractor.transform(kg)
[(Node(id=1, properties={"name": "Node1"}), ("property_name", "extracted_value")),
 (Node(id=2, properties={"name": "Node2"}), ("property_name", "extracted_value"))]
```

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L135-L163)의 소스 코드

<a id="ragas.testset.transforms.base.Extractor.extract"></a>

### `extract` {#ragas.testset.transforms.Extractor.extract}

`abstractmethod` `async`

```python
extract(node: Node) -> t.Tuple[str, t.Any]
```

노드에서 특정 프로퍼티를 추출하는 추상 메서드입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `node` | `Node` | 프로퍼티를 추출할 노드입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Tuple[str, t.Any]` | 프로퍼티 이름과 추출된 값이 담긴 튜플입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L165-L180)의 소스 코드

<a id="ragas.testset.transforms.base.Extractor.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.Extractor.generate_execution_plan}

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.Sequence[t.Coroutine]
```

Executor가 병렬로 실행할 코루틴의 시퀀스를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Sequence[t.Coroutine]` | 병렬로 실행할 코루틴의 시퀀스입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L182-L215)의 소스 코드

<a id="ragas.testset.transforms.extractors.llm_based.SummaryExtractor"></a>

## `SummaryExtractor` {#ragas.testset.transforms.SummaryExtractor}

`dataclass`

```python
SummaryExtractor(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM] = _default_llm_factory(),
    merge_if_possible: bool = True,
    max_token_limit: int = 32000,
    tokenizer: BaseTokenizer = lambda: DEFAULT_TOKENIZER(),
    property_name: str = 'summary',
    prompt: SummaryExtractorPrompt = SummaryExtractorPrompt(),
)
```

기반 클래스: `LLMBasedExtractor`

주어진 텍스트에서 요약을 추출합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `property_name` | `str` | 추출할 프로퍼티의 이름입니다. |
| `prompt` | `SummaryExtractorPrompt` | 추출에 사용하는 프롬프트입니다. |

[`ragas/testset/transforms/extractors/llm_based.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/extractors/llm_based.py)의 소스 코드

<a id="ragas.testset.transforms.extractors.llm_based.KeyphrasesExtractor"></a>

## `KeyphrasesExtractor` {#ragas.testset.transforms.KeyphrasesExtractor}

`dataclass`

```python
KeyphrasesExtractor(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM] = _default_llm_factory(),
    merge_if_possible: bool = True,
    max_token_limit: int = 32000,
    tokenizer: BaseTokenizer = lambda: DEFAULT_TOKENIZER(),
    property_name: str = 'keyphrases',
    prompt: KeyphrasesExtractorPrompt = KeyphrasesExtractorPrompt(),
    max_num: int = 5,
)
```

기반 클래스: `LLMBasedExtractor`

주어진 텍스트에서 상위 핵심 구절을 추출합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `property_name` | `str` | 추출할 프로퍼티의 이름입니다. |
| `prompt` | `KeyphrasesExtractorPrompt` | 추출에 사용하는 프롬프트입니다. |

[`ragas/testset/transforms/extractors/llm_based.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/extractors/llm_based.py)의 소스 코드

<a id="ragas.testset.transforms.extractors.llm_based.TitleExtractor"></a>

## `TitleExtractor` {#ragas.testset.transforms.TitleExtractor}

`dataclass`

```python
TitleExtractor(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM] = _default_llm_factory(),
    merge_if_possible: bool = True,
    max_token_limit: int = 32000,
    tokenizer: BaseTokenizer = lambda: DEFAULT_TOKENIZER(),
    property_name: str = 'title',
    prompt: TitleExtractorPrompt = TitleExtractorPrompt(),
)
```

기반 클래스: `LLMBasedExtractor`

주어진 텍스트에서 제목을 추출합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `property_name` | `str` | 추출할 프로퍼티의 이름입니다. |
| `prompt` | `TitleExtractorPrompt` | 추출에 사용하는 프롬프트입니다. |

[`ragas/testset/transforms/extractors/llm_based.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/extractors/llm_based.py)의 소스 코드

<a id="ragas.testset.transforms.base.Splitter"></a>

## `Splitter` {#ragas.testset.transforms.Splitter}

`dataclass`

```python
Splitter(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
)
```

기반 클래스: `BaseGraphTransformation`

노드를 더 작은 청크로 분할해 KnowledgeGraph를 변환하는 분할기의 추상 기반 클래스입니다.

**함수:**

| 이름 | 설명 |
| --- | --- |
| `transform` | 노드를 더 작은 청크로 분할해 KnowledgeGraph를 변환합니다. |
| `split` | 노드를 더 작은 청크로 분할하는 추상 메서드입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py)의 소스 코드

<a id="ragas.testset.transforms.base.Splitter.transform"></a>

### `transform` {#ragas.testset.transforms.Splitter.transform}

`async`

```python
transform(kg: KnowledgeGraph) -> t.Tuple[t.List[Node], t.List[Relationship]]
```

노드를 더 작은 청크로 분할해 KnowledgeGraph를 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Tuple[t.List[Node], t.List[Relationship]]` | 새 노드의 리스트와 새 관계의 리스트가 담긴 튜플입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L250-L275)의 소스 코드

<a id="ragas.testset.transforms.base.Splitter.split"></a>

### `split` {#ragas.testset.transforms.Splitter.split}

`abstractmethod` `async`

```python
split(node: Node) -> t.Tuple[t.List[Node], t.List[Relationship]]
```

노드를 더 작은 청크로 분할하는 추상 메서드입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `node` | `Node` | 분할할 노드입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Tuple[t.List[Node], t.List[Relationship]]` | 새 노드의 리스트와 새 관계의 리스트가 담긴 튜플입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L277-L292)의 소스 코드

<a id="ragas.testset.transforms.base.Splitter.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.Splitter.generate_execution_plan}

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.Sequence[t.Coroutine]
```

Executor가 병렬로 실행할 코루틴의 시퀀스를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Sequence[t.Coroutine]` | 병렬로 실행할 코루틴의 시퀀스입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L294-L321)의 소스 코드

<a id="ragas.testset.transforms.extractors.llm_based.HeadlinesExtractor"></a>

## `HeadlinesExtractor` {#ragas.testset.transforms.HeadlinesExtractor}

`dataclass`

```python
HeadlinesExtractor(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM] = _default_llm_factory(),
    merge_if_possible: bool = True,
    max_token_limit: int = 32000,
    tokenizer: BaseTokenizer = lambda: DEFAULT_TOKENIZER(),
    property_name: str = 'headlines',
    prompt: HeadlinesExtractorPrompt = HeadlinesExtractorPrompt(),
    max_num: int = 5,
)
```

기반 클래스: `LLMBasedExtractor`

주어진 텍스트에서 표제(headline)를 추출합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `property_name` | `str` | 추출할 프로퍼티의 이름입니다. |
| `prompt` | `HeadlinesExtractorPrompt` | 추출에 사용하는 프롬프트입니다. |

[`ragas/testset/transforms/extractors/llm_based.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/extractors/llm_based.py)의 소스 코드

<a id="ragas.testset.transforms.base.RelationshipBuilder"></a>

## `RelationshipBuilder` {#ragas.testset.transforms.RelationshipBuilder}

`dataclass`

```python
RelationshipBuilder(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
)
```

기반 클래스: `BaseGraphTransformation`

KnowledgeGraph에서 관계를 구축하기 위한 추상 기반 클래스입니다.

**함수:**

| 이름 | 설명 |
| --- | --- |
| `transform` | 관계를 구축해 KnowledgeGraph를 변환합니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py)의 소스 코드

<a id="ragas.testset.transforms.base.RelationshipBuilder.transform"></a>

### `transform` {#ragas.testset.transforms.RelationshipBuilder.transform}

`abstractmethod` `async`

```python
transform(kg: KnowledgeGraph) -> t.List[Relationship]
```

관계를 구축해 KnowledgeGraph를 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.List[Relationship]` | 새 관계의 리스트입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L334-L349)의 소스 코드

<a id="ragas.testset.transforms.base.RelationshipBuilder.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.RelationshipBuilder.generate_execution_plan}

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.Sequence[t.Coroutine]
```

Executor가 병렬로 실행할 코루틴의 시퀀스를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `kg` | `KnowledgeGraph` | 변환할 지식 그래프입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `t.Sequence[t.Coroutine]` | 병렬로 실행할 코루틴의 시퀀스입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L351-L379)의 소스 코드

<a id="ragas.testset.transforms.base.NodeFilter"></a>

## `NodeFilter` {#ragas.testset.transforms.NodeFilter}

`dataclass`

```python
NodeFilter(
    name: str = '',
    filter_nodes: t.Callable[[Node], bool] = lambda: default_filter(),
)
```

기반 클래스: `BaseGraphTransformation`

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py)의 소스 코드

<a id="ragas.testset.transforms.base.NodeFilter.custom_filter"></a>

### `custom_filter` {#ragas.testset.transforms.NodeFilter.custom_filter}

`abstractmethod` `async`

```python
custom_filter(node: Node, kg: KnowledgeGraph) -> bool
```

프롬프트를 기반으로 노드를 필터링하는 추상 메서드입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `node` | `Node` | 필터링할 노드입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 노드를 필터링해야 하는지 나타내는 불리언입니다. |

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L397-L412)의 소스 코드

<a id="ragas.testset.transforms.base.NodeFilter.generate_execution_plan"></a>

### `generate_execution_plan` {#ragas.testset.transforms.NodeFilter.generate_execution_plan}

```python
generate_execution_plan(kg: KnowledgeGraph) -> t.Sequence[t.Coroutine]
```

실행할 코루틴의 시퀀스를 생성합니다

[`ragas/testset/transforms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/base.py#L414-L430)의 소스 코드

<a id="ragas.testset.transforms.default.default_transforms"></a>

## `default_transforms` {#ragas.testset.transforms.default_transforms}

```python
default_transforms(
    documents: t.List[LCDocument],
    llm: t.Union[BaseRagasLLM, 'InstructorBaseRagasLLM'],
    embedding_model: BaseRagasEmbeddings,
) -> 'Transforms'
```

지식 그래프를 처리하기 위한 기본 변환 집합을 만들어 반환합니다.

이 함수는 지식 그래프에 적용할 일련의 변환 단계를 정의합니다. 여기에는 요약, 핵심 구절, 제목, 표제, 임베딩을 추출하는 단계와 노드 사이의 유사도 관계를 구축하는 단계가 포함됩니다.

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Transforms` | 지식 그래프에 적용할 변환 단계의 리스트입니다. |

[`ragas/testset/transforms/default.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/default.py#L34-L167)의 소스 코드

<a id="ragas.testset.transforms.engine.apply_transforms"></a>

## `apply_transforms` {#ragas.testset.transforms.apply_transforms}

```python
apply_transforms(
    kg: KnowledgeGraph,
    transforms: Transforms,
    run_config: RunConfig = RunConfig(),
    callbacks: t.Optional[Callbacks] = None,
)
```

지식 그래프에 변환을 제자리에서 재귀적으로 적용합니다.

[`ragas/testset/transforms/engine.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/engine.py#L54-L101)의 소스 코드

<a id="ragas.testset.transforms.engine.rollback_transforms"></a>

## `rollback_transforms` {#ragas.testset.transforms.rollback_transforms}

```python
rollback_transforms(kg: KnowledgeGraph, transforms: Transforms)
```

지식 그래프에서 일련의 변환을 롤백합니다.

!!! note "Note"
    아직 구현되지 않았습니다. 이 기능이 필요하면 이슈를 열어 주세요.

[`ragas/testset/transforms/engine.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/engine.py#L104-L113)의 소스 코드

<a id="ragas.testset.transforms.default.default_transforms_for_prechunked"></a>

## `default_transforms_for_prechunked` {#ragas.testset.transforms.default_transforms_for_prechunked}

```python
default_transforms_for_prechunked(
    llm: t.Union[BaseRagasLLM, 'InstructorBaseRagasLLM'],
    embedding_model: BaseRagasEmbeddings,
) -> 'Transforms'
```

미리 청크로 나눈 문서가 담긴 지식 그래프를 처리하기 위한 기본 변환 집합을 만들어 반환합니다.

분할 단계를 무시하고 추출기와 관계 빌더를 청크에 직접 적용합니다.

[`ragas/testset/transforms/default.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/transforms/default.py#L170-L212)의 소스 코드

