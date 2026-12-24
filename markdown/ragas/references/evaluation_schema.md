<!-- 원문: https://docs.ragas.io/en/stable/references/evaluation_schema/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가 스키마


<a id="ragas.dataset_schema"></a>

## `BaseSample` {#ragas.dataset_schema.BaseSample}

기반 클래스: `BaseModel`

평가 샘플의 기반 클래스입니다.

### `to_dict` {#ragas.dataset_schema.BaseSample.to_dict}

```python
to_dict() -> t.Dict
```

None인 어트리뷰트를 제외한 샘플의 딕셔너리 표현을 가져옵니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L34-L38)의 소스 코드

### `get_features` {#ragas.dataset_schema.BaseSample.get_features}

```python
get_features() -> t.List[str]
```

None이 아닌 샘플의 특성(feature)을 가져옵니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L40-L44)의 소스 코드

### `to_string` {#ragas.dataset_schema.BaseSample.to_string}

```python
to_string() -> str
```

샘플의 문자열 표현을 가져옵니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L46-L51)의 소스 코드

## `SingleTurnSample` {#ragas.dataset_schema.SingleTurnSample}

기반 클래스: `BaseSample`

단일 턴 상호 작용의 평가 샘플을 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `user_input` | `Optional[str]` | 사용자의 입력 쿼리입니다. |
| `retrieved_contexts` | `Optional[List[str]]` | 쿼리에 대해 검색된 컨텍스트의 리스트입니다. |
| `reference_contexts` | `Optional[List[str]]` | 쿼리에 대한 참조 컨텍스트의 리스트입니다. |
| `retrieved_context_ids` | `Optional[List[Union[str, int]]]` | 검색된 컨텍스트의 ID 리스트입니다. |
| `reference_context_ids` | `Optional[List[Union[str, int]]]` | 참조 컨텍스트의 ID 리스트입니다. |
| `response` | `Optional[str]` | 쿼리에 대해 생성된 응답입니다. |
| `multi_responses` | `Optional[List[str]]` | 쿼리에 대해 생성된 여러 응답의 리스트입니다. |
| `reference` | `Optional[str]` | 쿼리에 대한 참조 답변입니다. |
| `rubric` | `Optional[Dict[str, str]]` | 샘플의 평가 루브릭입니다. |
| `persona_name` | `Optional[str]` | 쿼리 생성에 사용한 페르소나의 이름입니다. |
| `query_style` | `Optional[str]` | 생성된 쿼리의 스타일입니다(예: formal, casual). |
| `query_length` | `Optional[str]` | 쿼리의 길이 범주입니다(예: short, medium, long). |

## `MultiTurnSample` {#ragas.dataset_schema.MultiTurnSample}

기반 클래스: `BaseSample`

멀티턴 상호 작용의 평가 샘플을 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `user_input` | `List[Union[HumanMessage, AIMessage, ToolMessage]]` | 대화의 턴을 나타내는 메시지의 리스트입니다. |
| `reference` | `(Optional[str], optional)` | 대화의 참조 답변 또는 예상 결과입니다. |
| `reference_tool_calls` | `(Optional[List[ToolCall]], optional)` | 대화에서 예상되는 도구 호출의 리스트입니다. |
| `rubrics` | `(Optional[Dict[str, str]], optional)` | 대화의 평가 루브릭입니다. |
| `reference_topics` | `(Optional[List[str]], optional)` | 대화의 참조 주제 리스트입니다. |

### `validate_user_input` {#ragas.dataset_schema.MultiTurnSample.validate_user_input}

`classmethod`

```python
validate_user_input(
    messages: t.List[t.Union[HumanMessage, AIMessage, ToolMessage]],
) -> t.List[t.Union[HumanMessage, AIMessage, ToolMessage]]
```

사용자 입력 메시지를 검증합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L124-L167)의 소스 코드

### `to_messages` {#ragas.dataset_schema.MultiTurnSample.to_messages}

```python
to_messages()
```

사용자 입력 메시지를 딕셔너리의 리스트로 변환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L169-L171)의 소스 코드

### `pretty_repr` {#ragas.dataset_schema.MultiTurnSample.pretty_repr}

```python
pretty_repr()
```

대화를 보기 좋은 문자열 표현으로 반환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L173-L179)의 소스 코드

## `RagasDataset` {#ragas.dataset_schema.RagasDataset}

`dataclass`

```python
RagasDataset(samples: t.List[Sample])
```

기반 클래스: `ABC`, `t.Generic[Sample]`

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py)의 소스 코드

### `to_list` {#ragas.dataset_schema.RagasDataset.to_list}

`abstractmethod`

```python
to_list() -> t.List[t.Dict]
```

샘플을 딕셔너리의 리스트로 변환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L193-L196)의 소스 코드

### `from_list` {#ragas.dataset_schema.RagasDataset.from_list}

`classmethod` `abstractmethod`

```python
from_list(data: t.List[t.Dict]) -> T
```

딕셔너리의 리스트에서 RagasDataset을 만듭니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L198-L202)의 소스 코드

### `validate_samples` {#ragas.dataset_schema.RagasDataset.validate_samples}

```python
validate_samples(samples: t.List[Sample]) -> t.List[Sample]
```

모든 샘플이 같은 유형인지 검증합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L204-L216)의 소스 코드

### `get_sample_type` {#ragas.dataset_schema.RagasDataset.get_sample_type}

```python
get_sample_type() -> t.Type[Sample]
```

데이터셋에 있는 샘플의 유형을 반환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L218-L220)의 소스 코드

### `to_hf_dataset` {#ragas.dataset_schema.RagasDataset.to_hf_dataset}

```python
to_hf_dataset() -> HFDataset
```

데이터셋을 Hugging Face Dataset으로 변환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L222-L231)의 소스 코드

### `from_hf_dataset` {#ragas.dataset_schema.RagasDataset.from_hf_dataset}

`classmethod`

```python
from_hf_dataset(dataset: HFDataset) -> T
```

Hugging Face Dataset에서 EvaluationDataset을 만듭니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L233-L236)의 소스 코드

### `to_pandas` {#ragas.dataset_schema.RagasDataset.to_pandas}

```python
to_pandas() -> PandasDataframe
```

데이터셋을 pandas DataFrame으로 변환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L238-L248)의 소스 코드

### `from_pandas` {#ragas.dataset_schema.RagasDataset.from_pandas}

`classmethod`

```python
from_pandas(dataframe: PandasDataframe)
```

pandas DataFrame에서 EvaluationDataset을 만듭니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L250-L253)의 소스 코드

### `features` {#ragas.dataset_schema.RagasDataset.features}

```python
features()
```

샘플의 특성(feature)을 반환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L255-L257)의 소스 코드

### `from_dict` {#ragas.dataset_schema.RagasDataset.from_dict}

`classmethod`

```python
from_dict(mapping: t.Dict) -> T
```

딕셔너리에서 EvaluationDataset을 만듭니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L259-L270)의 소스 코드

### `to_csv` {#ragas.dataset_schema.RagasDataset.to_csv}

```python
to_csv(path: t.Union[str, Path])
```

데이터셋을 CSV 파일로 변환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L272-L286)의 소스 코드

### `to_jsonl` {#ragas.dataset_schema.RagasDataset.to_jsonl}

```python
to_jsonl(path: t.Union[str, Path])
```

데이터셋을 JSONL 파일로 변환합니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L288-L292)의 소스 코드

### `from_jsonl` {#ragas.dataset_schema.RagasDataset.from_jsonl}

`classmethod`

```python
from_jsonl(path: t.Union[str, Path]) -> T
```

JSONL 파일에서 EvaluationDataset을 만듭니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L294-L299)의 소스 코드

## `EvaluationDataset` {#ragas.dataset_schema.EvaluationDataset}

`dataclass`

```python
EvaluationDataset(
    samples: t.List[Sample],
    backend: t.Optional[str] = None,
    name: t.Optional[str] = None,
)
```

기반 클래스: `RagasDataset[SingleTurnSampleOrMultiTurnSample]`

평가 샘플의 데이터셋을 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `samples` | `List[BaseSample]` | 평가 샘플의 리스트입니다. |
| `backend` | `Optional[str]` | 데이터셋을 저장하는 데 사용할 백엔드입니다(예: "local/csv"). 기본값은 None입니다. |
| `name` | `Optional[str]` | 데이터셋의 이름입니다. 기본값은 None입니다. |

**함수:**

| 이름 | 설명 |
| --- | --- |
| `validate_samples` | 모든 샘플이 같은 유형인지 검증합니다. |
| `get_sample_type` | 데이터셋에 있는 샘플의 유형을 반환합니다. |
| `to_hf_dataset` | 데이터셋을 Hugging Face Dataset으로 변환합니다. |
| `to_pandas` | 데이터셋을 pandas DataFrame으로 변환합니다. |
| `features` | 샘플의 특성(feature)을 반환합니다. |
| `from_list` | 딕셔너리의 리스트에서 EvaluationDataset을 만듭니다. |
| `from_dict` | 딕셔너리에서 EvaluationDataset을 만듭니다. |
| `to_csv` | 데이터셋을 CSV 파일로 변환합니다. |
| `to_jsonl` | 데이터셋을 JSONL 파일로 변환합니다. |
| `from_jsonl` | JSONL 파일에서 EvaluationDataset을 만듭니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py)의 소스 코드

## `EvaluationResult` {#ragas.dataset_schema.EvaluationResult}

`dataclass`

```python
EvaluationResult(
    scores: t.List[t.Dict[str, t.Any]],
    dataset: EvaluationDataset,
    binary_columns: t.List[str] = list(),
    cost_cb: t.Optional[CostCallbackHandler] = None,
    traces: t.List[t.Dict[str, t.Any]] = list(),
    ragas_traces: t.Dict[str, ChainRun] = dict(),
    run_id: t.Optional[UUID] = None,
)
```

평가 결과를 저장하고 처리하는 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `scores` | `Dataset` | 평가 점수를 담은 데이터셋입니다. |
| `dataset` | `(Dataset, optional)` | 평가에 사용한 원본 데이터셋입니다. 기본값은 None입니다. |
| `binary_columns` | `list of str, optional` | 이진 지표인 열의 리스트입니다. 기본값은 빈 리스트입니다. |
| `cost_cb` | `(CostCallbackHandler, optional)` | 비용 계산을 위한 콜백 핸들러입니다. 기본값은 None입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py)의 소스 코드

### `to_pandas` {#ragas.dataset_schema.EvaluationResult.to_pandas}

```python
to_pandas(batch_size: int | None = None, batched: bool = False)
```

결과를 pandas DataFrame으로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `batch_size` | `int` | 변환할 배치의 크기입니다. 기본값은 None입니다. | `None` |
| `batched` | `bool` | 배치 단위로 변환할지 여부입니다. 기본값은 False입니다. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `pandas.DataFrame` | pandas DataFrame 형태의 결과입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 데이터셋이 제공되지 않은 경우입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L462-L496)의 소스 코드

### `total_tokens` {#ragas.dataset_schema.EvaluationResult.total_tokens}

```python
total_tokens() -> t.Union[t.List[TokenUsage], TokenUsage]
```

평가에 사용된 총 토큰 수를 계산합니다.

**반환:**

| 타입 | 설명 |
| --- | --- |
| `list of TokenUsage or TokenUsage` | 사용된 총 토큰 수입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 비용 콜백 핸들러가 제공되지 않은 경우입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L498-L516)의 소스 코드

### `total_cost` {#ragas.dataset_schema.EvaluationResult.total_cost}

```python
total_cost(
    cost_per_input_token: t.Optional[float] = None,
    cost_per_output_token: t.Optional[float] = None,
    per_model_costs: t.Dict[str, t.Tuple[float, float]] = {},
) -> float
```

평가의 총비용을 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cost_per_input_token` | `float` | 입력 토큰당 비용입니다. 기본값은 None입니다. | `None` |
| `cost_per_output_token` | `float` | 출력 토큰당 비용입니다. 기본값은 None입니다. | `None` |
| `per_model_costs` | `dict of str to tuple of float` | 모델별 비용입니다. 기본값은 빈 딕셔너리입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `float` | 평가의 총비용입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 비용 콜백 핸들러가 제공되지 않은 경우입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L518-L552)의 소스 코드

## `MetricAnnotation` {#ragas.dataset_schema.MetricAnnotation}

기반 클래스: `BaseModel`

### `from_json` {#ragas.dataset_schema.MetricAnnotation.from_json}

`classmethod`

```python
from_json(path: str, metric_name: t.Optional[str]) -> 'MetricAnnotation'
```

JSON 파일에서 주석을 로드합니다

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L611-L615)의 소스 코드

## `SingleMetricAnnotation` {#ragas.dataset_schema.SingleMetricAnnotation}

기반 클래스: `BaseModel`

### `train_test_split` {#ragas.dataset_schema.SingleMetricAnnotation.train_test_split}

```python
train_test_split(
    test_size: float = 0.2,
    seed: int = 42,
    stratify: t.Optional[t.List[t.Any]] = None,
) -> t.Tuple['SingleMetricAnnotation', 'SingleMetricAnnotation']
```

데이터셋을 훈련 세트와 테스트 세트로 분할합니다.

매개변수:  
    test_size (float): 테스트 분할에 포함할 데이터셋의 비율입니다.  
    seed (int): 재현성을 위한 난수 시드입니다.  
    stratify (list): 분할을 층화하는 기준이 되는 열 값입니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L665-L679)의 소스 코드

### `sample` {#ragas.dataset_schema.SingleMetricAnnotation.sample}

```python
sample(n: int, stratify_key: t.Optional[str] = None) -> 'SingleMetricAnnotation'
```

데이터셋의 부분 집합을 만듭니다.

매개변수:  
    n (int): 부분 집합에 포함할 샘플 수입니다.  
    stratify_key (str): 부분 집합을 층화하는 기준이 되는 열입니다.

반환:  
    SingleMetricAnnotation: 샘플 `n`개로 이루어진 데이터셋의 부분 집합입니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L681-L734)의 소스 코드

### `batch` {#ragas.dataset_schema.SingleMetricAnnotation.batch}

```python
batch(batch_size: int, drop_last_batch: bool = False)
```

배치 이터레이터를 만듭니다.

매개변수:  
    batch_size (int): 각 배치의 샘플 수입니다.  
    stratify (str): 배치를 층화하는 기준이 되는 열입니다.  
    drop_last_batch (bool): 마지막 배치가 지정한 배치 크기보다 작으면 버릴지 여부입니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L736-L759)의 소스 코드

### `stratified_batches` {#ragas.dataset_schema.SingleMetricAnnotation.stratified_batches}

```python
stratified_batches(
    batch_size: int,
    stratify_key: str,
    drop_last_batch: bool = False,
    replace: bool = False,
) -> t.List[t.List[SampleAnnotation]]
```

지정한 키를 기준으로 비례 대표성을 보장하는 층화 배치를 만듭니다.

매개변수:  
    batch_size (int): 배치당 샘플 수입니다.  
    stratify_key (str): 층화에 사용할 `metric_input`의 키입니다(예: 클래스 레이블).  
    drop_last_batch (bool): True이면 마지막 배치의 샘플이 `batch_size`보다 적을 때 그 배치를 버립니다.  
    replace (bool): True이면 배치를 채우기 위해 필요한 경우 같은 클래스의 샘플을 재사용할 수 있습니다.

반환:  
    List[List[SampleAnnotation]]: 층화 배치의 리스트입니다. 각 배치는 SampleAnnotation 객체의 리스트입니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L761-L826)의 소스 코드

### `get_prompt_annotations` {#ragas.dataset_schema.SingleMetricAnnotation.get_prompt_annotations}

```python
get_prompt_annotations() -> t.Dict[str, t.List[PromptAnnotation]]
```

각 프롬프트의 모든 프롬프트 주석을 리스트로 가져옵니다.

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L828-L837)의 소스 코드

<a id="ragas.messages"></a>

## `Message` {#ragas.messages.Message}

기반 클래스: `BaseModel`

일반 메시지를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `content` | `str` | 메시지의 내용입니다. |
| `metadata` | `(Optional[Dict[str, Any]], optional)` | 메시지에 연결된 추가 메타데이터입니다. |

## `ToolCall` {#ragas.messages.ToolCall}

기반 클래스: `BaseModel`

이름과 인수가 있는 도구 호출을 나타냅니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 호출하는 도구의 이름입니다. | *필수* |
| `args` | `Dict[str, Any]` | 도구 호출에 사용할 인수의 딕셔너리입니다. 키는 인수 이름이며 값은 문자열, 정수 또는 부동소수점 수일 수 있습니다. | *필수* |

## `HumanMessage` {#ragas.messages.HumanMessage}

기반 클래스: `Message`

인간 사용자의 메시지를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `type` | `Literal[human]` | 메시지의 유형입니다. 항상 "human"으로 설정됩니다. |

**함수:**

| 이름 | 설명 |
| --- | --- |
| `pretty_repr` | 인간 메시지의 서식이 지정된 문자열 표현을 반환합니다. |

### `pretty_repr` {#ragas.messages.HumanMessage.pretty_repr}

```python
pretty_repr()
```

인간 메시지의 서식이 지정된 문자열 표현을 반환합니다.

[`ragas/messages.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/messages.py#L56-L58)의 소스 코드

## `ToolMessage` {#ragas.messages.ToolMessage}

기반 클래스: `Message`

도구의 메시지를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `type` | `Literal[tool]` | 메시지의 유형입니다. 항상 "tool"로 설정됩니다. |

**함수:**

| 이름 | 설명 |
| --- | --- |
| `pretty_repr` | 도구 메시지의 서식이 지정된 문자열 표현을 반환합니다. |

### `pretty_repr` {#ragas.messages.ToolMessage.pretty_repr}

```python
pretty_repr()
```

도구 메시지의 서식이 지정된 문자열 표현을 반환합니다.

[`ragas/messages.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/messages.py#L78-L80)의 소스 코드

## `AIMessage` {#ragas.messages.AIMessage}

기반 클래스: `Message`

AI의 메시지를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `type` | `Literal[ai]` | 메시지의 유형입니다. 항상 "ai"로 설정됩니다. |
| `tool_calls` | `Optional[List[ToolCall]]` | AI가 수행한 도구 호출이 있는 경우 그 리스트입니다. |
| `metadata` | `Optional[Dict[str, Any]]` | AI 메시지에 연결된 추가 메타데이터입니다. |

**함수:**

| 이름 | 설명 |
| --- | --- |
| `dict` | AI 메시지의 딕셔너리 표현을 반환합니다. |
| `pretty_repr` | AI 메시지의 서식이 지정된 문자열 표현을 반환합니다. |

### `to_dict` {#ragas.messages.AIMessage.to_dict}

```python
to_dict(**kwargs)
```

AI 메시지의 딕셔너리 표현을 반환합니다.

[`ragas/messages.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/messages.py#L108-L120)의 소스 코드

### `pretty_repr` {#ragas.messages.AIMessage.pretty_repr}

```python
pretty_repr()
```

AI 메시지의 서식이 지정된 문자열 표현을 반환합니다.

[`ragas/messages.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/messages.py#L122-L134)의 소스 코드

## `ragas.evaluation.EvaluationResult` {#ragas.evaluation.EvaluationResult}

`dataclass`

```python
EvaluationResult(
    scores: t.List[t.Dict[str, t.Any]],
    dataset: EvaluationDataset,
    binary_columns: t.List[str] = list(),
    cost_cb: t.Optional[CostCallbackHandler] = None,
    traces: t.List[t.Dict[str, t.Any]] = list(),
    ragas_traces: t.Dict[str, ChainRun] = dict(),
    run_id: t.Optional[UUID] = None,
)
```

평가 결과를 저장하고 처리하는 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `scores` | `Dataset` | 평가 점수를 담은 데이터셋입니다. |
| `dataset` | `(Dataset, optional)` | 평가에 사용한 원본 데이터셋입니다. 기본값은 None입니다. |
| `binary_columns` | `list of str, optional` | 이진 지표인 열의 리스트입니다. 기본값은 빈 리스트입니다. |
| `cost_cb` | `(CostCallbackHandler, optional)` | 비용 계산을 위한 콜백 핸들러입니다. 기본값은 None입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py)의 소스 코드

### `to_pandas` {#ragas.evaluation.EvaluationResult.to_pandas}

```python
to_pandas(batch_size: int | None = None, batched: bool = False)
```

결과를 pandas DataFrame으로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `batch_size` | `int` | 변환할 배치의 크기입니다. 기본값은 None입니다. | `None` |
| `batched` | `bool` | 배치 단위로 변환할지 여부입니다. 기본값은 False입니다. | `False` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `pandas.DataFrame` | pandas DataFrame 형태의 결과입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 데이터셋이 제공되지 않은 경우입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L462-L496)의 소스 코드

### `total_tokens` {#ragas.evaluation.EvaluationResult.total_tokens}

```python
total_tokens() -> t.Union[t.List[TokenUsage], TokenUsage]
```

평가에 사용된 총 토큰 수를 계산합니다.

**반환:**

| 타입 | 설명 |
| --- | --- |
| `list of TokenUsage or TokenUsage` | 사용된 총 토큰 수입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 비용 콜백 핸들러가 제공되지 않은 경우입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L498-L516)의 소스 코드

### `total_cost` {#ragas.evaluation.EvaluationResult.total_cost}

```python
total_cost(
    cost_per_input_token: t.Optional[float] = None,
    cost_per_output_token: t.Optional[float] = None,
    per_model_costs: t.Dict[str, t.Tuple[float, float]] = {},
) -> float
```

평가의 총비용을 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cost_per_input_token` | `float` | 입력 토큰당 비용입니다. 기본값은 None입니다. | `None` |
| `cost_per_output_token` | `float` | 출력 토큰당 비용입니다. 기본값은 None입니다. | `None` |
| `per_model_costs` | `dict of str to tuple of float` | 모델별 비용입니다. 기본값은 빈 딕셔너리입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `float` | 평가의 총비용입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 비용 콜백 핸들러가 제공되지 않은 경우입니다. |

[`ragas/dataset_schema.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/dataset_schema.py#L518-L552)의 소스 코드

