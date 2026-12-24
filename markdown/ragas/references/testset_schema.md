<!-- 원문: https://docs.ragas.io/en/stable/references/testset_schema/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 테스트셋 스키마


<a id="ragas.testset.synthesizers.testset_schema"></a>

## `TestsetSample` {#ragas.testset.synthesizers.testset_schema.TestsetSample}

기반 클래스: `BaseSample`

테스트셋의 샘플을 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `eval_sample` | `Union[SingleTurnSample, MultiTurnSample]` | 평가 샘플입니다. 단일 턴 샘플 또는 멀티턴 샘플일 수 있습니다. |
| `synthesizer_name` | `str` | 이 샘플을 생성하는 데 사용한 합성기의 이름입니다. |

## `TestsetPacket` {#ragas.testset.synthesizers.testset_schema.TestsetPacket}

기반 클래스: `BaseModel`

서버에 업로드할 테스트셋 샘플의 묶음입니다.

## `Testset` {#ragas.testset.synthesizers.testset_schema.Testset}

`dataclass`

```python
Testset(
    samples: t.List[TestsetSample],
    run_id: str = lambda: str(uuid4())(),
    cost_cb: t.Optional[CostCallbackHandler] = None,
)
```

기반 클래스: `RagasDataset[TestsetSample]`

여러 테스트 샘플이 담긴 테스트셋을 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `samples` | `List[TestsetSample]` | 테스트셋의 샘플을 나타내는 TestsetSample 객체의 리스트입니다. |

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py)의 소스 코드

### `to_evaluation_dataset` {#ragas.testset.synthesizers.testset_schema.Testset.to_evaluation_dataset}

```python
to_evaluation_dataset() -> EvaluationDataset
```

Testset을 EvaluationDataset으로 변환합니다.

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py#L61-L67)의 소스 코드

### `to_list` {#ragas.testset.synthesizers.testset_schema.Testset.to_list}

```python
to_list() -> t.List[t.Dict]
```

Testset을 딕셔너리의 리스트로 변환합니다.

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py#L69-L78)의 소스 코드

### `from_list` {#ragas.testset.synthesizers.testset_schema.Testset.from_list}

`classmethod`

```python
from_list(data: t.List[t.Dict]) -> Testset
```

딕셔너리의 리스트를 Testset으로 변환합니다.

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py#L80-L108)의 소스 코드

### `total_tokens` {#ragas.testset.synthesizers.testset_schema.Testset.total_tokens}

```python
total_tokens() -> t.Union[t.List[TokenUsage], TokenUsage]
```

평가에 사용된 총 토큰 수를 계산합니다.

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py#L110-L118)의 소스 코드

### `total_cost` {#ragas.testset.synthesizers.testset_schema.Testset.total_cost}

```python
total_cost(
    cost_per_input_token: t.Optional[float] = None,
    cost_per_output_token: t.Optional[float] = None,
) -> float
```

평가의 총비용을 계산합니다.

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py#L120-L135)의 소스 코드

### `from_annotated` {#ragas.testset.synthesizers.testset_schema.Testset.from_annotated}

`classmethod`

```python
from_annotated(path: str) -> Testset
```

주석이 달린 JSON 파일에서 테스트셋을 로드합니다.

[`ragas/testset/synthesizers/testset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/testset_schema.py#L137-L151)의 소스 코드

<a id="ragas.testset.synthesizers.base"></a>

## `QueryLength` {#ragas.testset.synthesizers.base.QueryLength}

기반 클래스: `str`, `Enum`

쿼리 길이의 열거형입니다. 사용할 수 있는 옵션은 LONG, MEDIUM, SHORT입니다

## `QueryStyle` {#ragas.testset.synthesizers.base.QueryStyle}

기반 클래스: `str`, `Enum`

쿼리 스타일의 열거형입니다. 사용할 수 있는 옵션은 MISSPELLED, PERFECT_GRAMMAR, POOR_GRAMMAR, WEB_SEARCH_LIKE입니다

<a id="ragas.testset.synthesizers.base.Scenario"></a>

<a id="ragas.testset.synthesizers.base"></a>

## `BaseScenario` {#ragas.testset.synthesizers.base.BaseScenario}

기반 클래스: `BaseModel`

테스트 샘플을 생성하기 위한 시나리오를 나타내는 기반 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `nodes` | `List[Node]` | 시나리오에 포함된 노드의 리스트입니다. |
| `style` | `QueryStyle` | 쿼리의 스타일입니다. |
| `length` | `QueryLength` | 쿼리의 길이입니다. |
| `persona` | `Persona` | 시나리오에 연결된 페르소나입니다. |

## `ragas.testset.synthesizers.single_hop.specific.SingleHopSpecificQuerySynthesizer` {#ragas.testset.synthesizers.single_hop.specific.SingleHopSpecificQuerySynthesizer}

`dataclass`

```python
SingleHopSpecificQuerySynthesizer(
    name: str = 'single_hop_specific_query_synthesizer',
    llm: t.Union[BaseRagasLLM, 'InstructorBaseRagasLLM'] = _default_llm_factory(),
    llm_context: t.Optional[str] = None,
    generate_query_reference_prompt: PydanticPrompt = QueryAnswerGenerationPrompt(),
    theme_persona_matching_prompt: PydanticPrompt = ThemesPersonasMatchingPrompt(),
    property_name: str = 'entities',
)
```

기반 클래스: `SingleHopQuerySynthesizer`

[`ragas/testset/synthesizers/single_hop/specific.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/single_hop/specific.py)의 소스 코드

## `ragas.testset.synthesizers.multi_hop.specific.MultiHopSpecificQuerySynthesizer` {#ragas.testset.synthesizers.multi_hop.specific.MultiHopSpecificQuerySynthesizer}

`dataclass`

```python
MultiHopSpecificQuerySynthesizer(
    name: str = 'multi_hop_specific_query_synthesizer',
    llm: t.Union[BaseRagasLLM, 'InstructorBaseRagasLLM'] = _default_llm_factory(),
    llm_context: t.Optional[str] = None,
    generate_query_reference_prompt: PydanticPrompt = QueryAnswerGenerationPrompt(),
    property_name: str = 'entities',
    relation_type: str = 'entities_overlap',
    relation_overlap_property: str = 'overlapped_items',
    theme_persona_matching_prompt: PydanticPrompt = ThemesPersonasMatchingPrompt(),
)
```

기반 클래스: `MultiHopQuerySynthesizer`

엔티티 겹침으로 정의된 청크 클러스터를 기반으로 다중 홉 쿼리를 합성합니다.

[`ragas/testset/synthesizers/multi_hop/specific.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/multi_hop/specific.py)의 소스 코드

### `get_node_clusters` {#ragas.testset.synthesizers.multi_hop.specific.MultiHopSpecificQuerySynthesizer.get_node_clusters}

```python
get_node_clusters(knowledge_graph: KnowledgeGraph) -> t.List[t.Tuple]
```

지정한 관계 조건을 기반으로 노드의 클러스터를 식별합니다.

[`ragas/testset/synthesizers/multi_hop/specific.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/multi_hop/specific.py#L40-L46)의 소스 코드

