<!-- 원문: https://docs.ragas.io/en/stable/references/metrics/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지표


<a id="ragas.metrics.base"></a>

## `MetricType` {#ragas.metrics.base.MetricType}

기반 클래스: `Enum`

Ragas의 지표 유형 열거형입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `SINGLE_TURN` | `str` | 단일 턴 지표 유형을 나타냅니다. |
| `MULTI_TURN` | `str` | 멀티턴 지표 유형을 나타냅니다. |

## `Metric` {#ragas.metrics.base.Metric}

`dataclass`

```python
Metric(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
)
```

기반 클래스: `ABC`

Ragas 지표의 추상 기반 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. |
| `required_columns` | `Dict[str, Set[str]]` | 지표 유형 이름을 필수 열 이름의 집합에 매핑하는 딕셔너리입니다. 프로퍼티이며, 열이 `VALID_COLUMNS`에 없으면 `ValueError`가 발생합니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `init` {#ragas.metrics.base.Metric.init}

`abstractmethod`

```python
init(run_config: RunConfig) -> None
```

주어진 실행 구성으로 지표를 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `run_config` | `RunConfig` | 타임아웃과 기타 설정을 포함하는 지표 실행의 구성입니다. | *필수* |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L141-L151)의 소스 코드

## `MetricWithLLM` {#ragas.metrics.base.MetricWithLLM}

`dataclass`

```python
MetricWithLLM(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
    llm: t.Optional[BaseRagasLLM] = None,
    output_type: t.Optional[MetricOutputType] = None,
)
```

기반 클래스: `Metric`, `PromptMixin`

평가에 언어 모델을 사용하는 지표 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `llm` | `Optional[BaseRagasLLM]` | 지표에 사용하는 언어 모델입니다. 런타임에 덕 타이핑을 통해 BaseRagasLLM과 InstructorBaseRagasLLM을 모두 받습니다(둘 다 호환되는 메서드가 있습니다). |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `init` {#ragas.metrics.base.MetricWithLLM.init}

```python
init(run_config: RunConfig) -> None
```

실행 구성으로 지표를 초기화하고 LLM이 있는지 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `run_config` | `RunConfig` | 지표 실행의 구성입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 지표에 LLM이 제공되지 않은 경우입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L169-L189)의 소스 코드

### `train` {#ragas.metrics.base.MetricWithLLM.train}

```python
train(
    path: str,
    demonstration_config: t.Optional[DemonstrationConfig] = None,
    instruction_config: t.Optional[InstructionConfig] = None,
    callbacks: t.Optional[Callbacks] = None,
    run_config: t.Optional[RunConfig] = None,
    batch_size: t.Optional[int] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
) -> None
```

로컬 JSON 데이터를 사용해 지표를 훈련합니다

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `path` | `str` | 로컬 JSON 훈련 데이터 파일의 경로 | *필수* |
| `demonstration_config` | `DemonstrationConfig` | 데모 최적화의 구성 | `None` |
| `instruction_config` | `InstructionConfig` | 지시문 최적화의 구성 | `None` |
| `callbacks` | `Callbacks` | 콜백 함수의 리스트 | `None` |
| `run_config` | `RunConfig` | 실행 구성 | `None` |
| `batch_size` | `int` | 훈련의 배치 크기 | `None` |
| `with_debugging_logs` | `bool` | 디버깅 로그 활성화 | `False` |
| `raise_exceptions` | `bool` | 훈련 중에 예외를 발생시킬지 여부 | `True` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 경로가 제공되지 않았거나 JSON 파일이 아닌 경우 |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L307-L375)의 소스 코드

## `SingleTurnMetric` {#ragas.metrics.base.SingleTurnMetric}

`dataclass`

```python
SingleTurnMetric(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
)
```

기반 클래스: `Metric`

단일 턴 상호 작용을 평가하는 지표 클래스입니다.

이 클래스는 단일 턴 샘플을 동기 및 비동기로 채점하는 메서드를 제공합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `single_turn_score` {#ragas.metrics.base.SingleTurnMetric.single_turn_score}

```python
single_turn_score(
    sample: SingleTurnSample,
    callbacks: Callbacks = None,
) -> float
```

단일 턴 샘플을 동기로 채점합니다.

Jupyter와 유사한 환경에서 nest_asyncio가 설치되어 있지 않으면 ImportError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L412-L458)의 소스 코드

### `single_turn_ascore` {#ragas.metrics.base.SingleTurnMetric.single_turn_ascore}

`async`

```python
single_turn_ascore(
    sample: SingleTurnSample,
    callbacks: Callbacks = None,
    timeout: t.Optional[float] = None,
) -> float
```

단일 턴 샘플을 비동기로 채점합니다. 선택적으로 타임아웃을 지정할 수 있습니다.

채점 과정이 지정한 타임아웃을 초과하면 asyncio.TimeoutError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L460-L502)의 소스 코드

## `MultiTurnMetric` {#ragas.metrics.base.MultiTurnMetric}

`dataclass`

```python
MultiTurnMetric(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
)
```

기반 클래스: `Metric`

멀티턴 대화를 평가하는 지표 클래스입니다.

이 클래스는 기반 Metric 클래스를 확장해 멀티턴 대화 샘플을 채점하는 기능을 제공합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `multi_turn_score` {#ragas.metrics.base.MultiTurnMetric.multi_turn_score}

```python
multi_turn_score(sample: MultiTurnSample, callbacks: Callbacks = None) -> float
```

멀티턴 대화 샘플을 동기로 채점합니다.

Jupyter와 유사한 환경에서 nest_asyncio가 설치되어 있지 않으면 ImportError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L537-L582)의 소스 코드

### `multi_turn_ascore` {#ragas.metrics.base.MultiTurnMetric.multi_turn_ascore}

`async`

```python
multi_turn_ascore(
    sample: MultiTurnSample,
    callbacks: Callbacks = None,
    timeout: t.Optional[float] = None,
) -> float
```

멀티턴 대화 샘플을 비동기로 채점합니다.

채점 과정이 지정한 타임아웃을 초과하면 asyncio.TimeoutError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L584-L627)의 소스 코드

## `Ensember` {#ragas.metrics.base.Ensember}

같은 입력에 대한 여러 llm 출력(n>1)을 단일 출력으로 결합합니다

### `from_discrete` {#ragas.metrics.base.Ensember.from_discrete}

```python
from_discrete(inputs: list[list[t.Dict]], attribute: str) -> t.List[t.Dict]
```

이진 값에 대한 단순 다수결 투표입니다. 즉 [0,0,1] -> 0입니다  
입력: 딕셔너리 리스트의 리스트. 각각 단일 입력에 대한 판정을 담습니다

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L646-L676)의 소스 코드

## `SimpleBaseMetric` {#ragas.metrics.base.SimpleBaseMetric}

`dataclass`

```python
SimpleBaseMetric(
    name: str,
    allowed_values: AllowedValuesType = lambda: ['pass', 'fail'](),
)
```

기반 클래스: `ABC`

MetricResult 객체를 반환하는 간단한 지표의 기반 클래스입니다.

이 클래스는 입력을 평가하고 점수와 추론을 담은 구조화된 MetricResult 객체를 반환하는 지표의 기반을 제공합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. |
| `allowed_values` | `AllowedValuesType` | 지표 출력에 허용되는 값입니다. 이산 지표의 경우 문자열 리스트, 수치 지표의 경우 float 튜플, 순위 지표의 경우 정수일 수 있습니다. |

**예제:**

```pycon
>>> from ragas.metrics import discrete_metric
>>>
>>> @discrete_metric(name="sentiment", allowed_values=["positive", "negative"])
>>> def sentiment_metric(user_input: str, response: str) -> str:
...     return "positive" if "good" in response else "negative"
>>>
>>> result = sentiment_metric(user_input="How are you?", response="I'm good!")
>>> print(result.value)  # "positive"
```

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `score` {#ragas.metrics.base.SimpleBaseMetric.score}

`abstractmethod`

```python
score(**kwargs) -> 'MetricResult'
```

지표 점수를 동기로 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `**kwargs` | `dict` | 특정 지표 구현에 필요한 입력 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `MetricResult` | 점수와 추론을 담은 평가 결과입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L720-L735)의 소스 코드

### `ascore` {#ragas.metrics.base.SimpleBaseMetric.ascore}

`abstractmethod` `async`

```python
ascore(**kwargs) -> 'MetricResult'
```

지표 점수를 비동기로 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `**kwargs` | `dict` | 특정 지표 구현에 필요한 입력 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `MetricResult` | 점수와 추론을 담은 평가 결과입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L737-L752)의 소스 코드

### `batch_score` {#ragas.metrics.base.SimpleBaseMetric.batch_score}

```python
batch_score(inputs: t.List[t.Dict[str, t.Any]]) -> t.List['MetricResult']
```

입력 배치의 점수를 동기로 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `inputs` | `List[Dict[str, Any]]` | 입력 딕셔너리의 리스트입니다. 각 딕셔너리에는 지표의 매개변수가 들어 있습니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[MetricResult]` | 입력마다 하나씩 있는 평가 결과의 리스트입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L754-L771)의 소스 코드

### `abatch_score` {#ragas.metrics.base.SimpleBaseMetric.abatch_score}

`async`

```python
abatch_score(inputs: t.List[t.Dict[str, t.Any]]) -> t.List['MetricResult']
```

입력 배치의 점수를 비동기로 병렬 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `inputs` | `List[Dict[str, Any]]` | 입력 딕셔너리의 리스트입니다. 각 딕셔너리에는 지표의 매개변수가 들어 있습니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[MetricResult]` | 입력마다 하나씩 있는 평가 결과의 리스트입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L773-L796)의 소스 코드

## `SimpleLLMMetric` {#ragas.metrics.base.SimpleLLMMetric}

`dataclass`

```python
SimpleLLMMetric(
    name: str,
    allowed_values: AllowedValuesType = lambda: ['pass', 'fail'](),
    prompt: t.Optional[t.Union[str, 'Prompt']] = None,
)
```

기반 클래스: `SimpleBaseMetric`

프롬프트를 사용해 구조화된 응답을 생성하는 LLM 기반 지표입니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `save` {#ragas.metrics.base.SimpleLLMMetric.save}

```python
save(path: t.Optional[str] = None) -> None
```

지표 구성을 JSON 파일에 저장합니다.

!!! parameters "매개변수:"
    path : str, 선택 사항  
    저장할 파일 경로입니다. 제공하지 않으면 "./{metric.name}.json"에 저장합니다. 압축하려면 .gz 확장자를 사용하세요.

!!! note "참고:"
    지표에 response_model이 있으면 참고용으로 스키마가 저장되지만 모델 자체는 직렬화할 수 없습니다. 로드할 때 모델을 제공해야 합니다.

!!! examples "예제:"
    다음은 모두 작동합니다.

        >>> metric.save()                      # → ./response_quality.json
        >>> metric.save("custom.json")         # → ./custom.json
        >>> metric.save("/path/to/metrics/")   # → /path/to/metrics/response_quality.json
        >>> metric.save("no_extension")        # → ./no_extension.json
        >>> metric.save("compressed.json.gz")  # → ./compressed.json.gz (compressed)

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L935-L1021)의 소스 코드

### `load` {#ragas.metrics.base.SimpleLLMMetric.load}

`classmethod`

```python
load(
    path: str,
    response_model: t.Optional[t.Type['BaseModel']] = None,
    embedding_model: t.Optional['EmbeddingModelType'] = None,
) -> 'SimpleLLMMetric'
```

JSON 파일에서 지표를 로드합니다.

!!! parameters "매개변수:"
    path : str  
    로드할 파일 경로입니다. .gz로 압축된 파일을 지원합니다.

    response_model : Optional[Type[BaseModel]]  
    응답 유효성 검사에 사용할 Pydantic 모델입니다. 사용자 지정 SimpleLLMMetric에는 필수입니다.

    embedding_model : Optional[Any]  
    DynamicFewShotPrompt용 임베딩 모델입니다. 원본에서 사용했다면 필수입니다.

!!! returns "반환:"
    SimpleLLMMetric  
    로드된 지표 인스턴스

!!! raises "예외:"
    ValueError  
    파일을 로드할 수 없거나, 유효하지 않거나, 필요한 모델이 없는 경우

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1145-L1212)의 소스 코드

### `get_correlation` {#ragas.metrics.base.SimpleLLMMetric.get_correlation}

`abstractmethod`

```python
get_correlation(gold_labels: t.List[str], predictions: t.List[str]) -> float
```

골드 점수와 예측 점수 사이의 상관관계를 계산합니다. 이 메서드는 자리표시자이며 특정 지표에 맞게 구현해야 합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1275-L1283)의 소스 코드

### `align_and_validate` {#ragas.metrics.base.SimpleLLMMetric.align_and_validate}

```python
align_and_validate(
    dataset: 'Dataset',
    embedding_model: 'EmbeddingModelType',
    llm: 'BaseRagasLLM',
    test_size: float = 0.2,
    random_state: int = 42,
    **kwargs: t.Dict[str, t.Any],
)
```

인수:  
    dataset: 지표를 정렬할 기준이 되는 실험입니다.  
    embedding_model: 동적 퓨샷 프롬프팅에 사용하는 임베딩 모델입니다.  
    llm: 채점에 사용할 LLM 인스턴스입니다.

지정한 실험에 지표를 정렬하고 골드 표준 실험을 기준으로 검증합니다. 이 메서드는 정렬과 검증을 한 단계로 결합합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1285-L1308)의 소스 코드

### `align` {#ragas.metrics.base.SimpleLLMMetric.align}

```python
align(
    train_dataset: 'Dataset',
    embedding_model: 'EmbeddingModelType',
    **kwargs: t.Dict[str, t.Any],
)
```

인수:  
    train_dataset: 지표를 정렬할 기준이 되는 train_dataset입니다.  
    embedding_model: 동적 퓨샷 프롬프팅에 사용하는 임베딩 모델입니다.

여러 최적화 방법으로 지정한 실험에 지표를 정렬합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1310-L1393)의 소스 코드

### `validate_alignment` {#ragas.metrics.base.SimpleLLMMetric.validate_alignment}

```python
validate_alignment(
    llm: 'BaseRagasLLM',
    test_dataset: 'Dataset',
    mapping: t.Dict[str, str] = {},
)
```

인수:  
    llm: 채점에 사용할 LLM 인스턴스입니다.  
    test_dataset: 골드 표준 점수가 담긴 Dataset 인스턴스입니다.  
    mapping: 지표가 예상하는 변수 이름을 골드 실험의 해당 이름에 매핑하는 딕셔너리입니다.

점수를 골드 표준 실험과 비교해 지표의 정렬을 검증합니다. 이 메서드는 골드 표준 점수와 지표의 예측 점수 사이의 코헨의 카파(Cohen's Kappa) 점수와 일치율을 계산합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1395-L1443)의 소스 코드

## `create_auto_response_model` {#ragas.metrics.base.create_auto_response_model}

```python
create_auto_response_model(name: str, **fields) -> t.Type['BaseModel']
```

응답 모델을 만들고 Ragas가 자동 생성한 것으로 표시합니다.

이 함수는 create_model을 사용해 Pydantic 모델을 만들고, 자동 생성되었음을 나타내는 특별한 어트리뷰트로 표시합니다. 이를 통해 save() 메서드는 자동 생성된 모델(로드할 때 다시 만들어짐)과 사용자 지정 모델을 구별할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 모델 클래스의 이름 | *필수* |
| `**fields` |  | create_model 형식의 필드 정의. 각 필드는 field_name=(type, default_or_field_info)와 같이 지정합니다 | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Type[BaseModel]` | 자동 생성된 것으로 표시된 Pydantic 모델 클래스 |

**예제:**

```pycon
>>> from pydantic import Field
>>> # Simple model with required fields
>>> ResponseModel = create_auto_response_model(
...     "ResponseModel",
...     value=(str, ...),
...     reason=(str, ...)
... )
>>>
>>> # Model with Field validators and descriptions
>>> ResponseModel = create_auto_response_model(
...     "ResponseModel",
...     value=(str, Field(..., description="The predicted value")),
...     reason=(str, Field(..., description="Reasoning for the prediction"))
... )
```

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L799-L842)의 소스 코드

<a id="ragas.metrics"></a>

<a id="ragas.metrics.result.MetricResult"></a>

## `MetricResult` {#ragas.metrics.MetricResult}

```python
MetricResult(
    value: t.Any,
    reason: t.Optional[str] = None,
    traces: t.Optional[t.Dict[str, t.Any]] = None,
)
```

지표 평가의 결과를 담는 클래스입니다.

이 클래스는 내부의 결과 값처럼 동작하면서도 추론 같은 추가 메타데이터에 접근할 수 있게 합니다.

다음과 함께 작동합니다.

- DiscreteMetrics(문자열 결과)
- NumericMetrics(float/int 결과)
- RankingMetrics(리스트 결과)

[`ragas/metrics/result.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/result.py#L23-L39)의 소스 코드

<a id="ragas.metrics.result.MetricResult.value"></a>

### `value` {#ragas.metrics.MetricResult.value}

`property`

```python
value
```

원시 결과 값을 가져옵니다.

<a id="ragas.metrics.result.MetricResult.to_dict"></a>

### `to_dict` {#ragas.metrics.MetricResult.to_dict}

```python
to_dict()
```

결과를 딕셔너리로 변환합니다.

[`ragas/metrics/result.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/result.py#L178-L180)의 소스 코드

<a id="ragas.metrics.result.MetricResult.validate"></a>

### `validate` {#ragas.metrics.MetricResult.validate}

`classmethod`

```python
validate(value: t.Any, info: ValidationInfo)
```

이전 Pydantic 버전과의 호환성을 제공합니다.

[`ragas/metrics/result.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/result.py#L182-L187)의 소스 코드

<a id="ragas.metrics.numeric.NumericMetric"></a>

## `NumericMetric` {#ragas.metrics.NumericMetric}

`dataclass`

```python
NumericMetric(
    name: str,
    allowed_values: t.Union[t.Tuple[float, float], range] = (0.0, 1.0),
    prompt: t.Optional[t.Union[str, 'Prompt']] = None,
)
```

기반 클래스: `SimpleLLMMetric`, `NumericValidator`

지정한 범위 안에서 연속적인 수치 평가를 하기 위한 지표입니다.

이 클래스는 유사도 점수의 0.0에서 1.0까지, 또는 1-10 등급처럼 정의된 범위 안의 수치 점수를 출력하는 지표에 사용합니다. 구조화된 LLM 출력을 위해 instructor 라이브러리를 사용합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `allowed_values` | `Union[Tuple[float, float], range]` | 지표 출력의 유효 범위입니다. (min, max) float 튜플 또는 range 객체일 수 있습니다. 기본값은 (0.0, 1.0)입니다. |
| `llm` | `Optional[BaseRagasLLM]` | 평가에 사용할 언어 모델 인스턴스입니다. llm_factory()를 사용해 만들 수 있습니다. |
| `prompt` | `Optional[Union[str, Prompt]]` | 지표의 프롬프트 템플릿입니다. 런타임에 서식이 지정될 평가 입력의 자리표시자를 포함해야 합니다. |

**예제:**

```pycon
>>> from ragas.metrics import NumericMetric
>>> from ragas.llms import llm_factory
>>> from openai import OpenAI
>>>
>>> # Create an LLM instance
>>> client = OpenAI(api_key="your-api-key")
>>> llm = llm_factory("gpt-4o-mini", client=client)
>>>
>>> # Create a custom numeric metric with 0-10 range
>>> metric = NumericMetric(
...     name="quality_score",
...     llm=llm,
...     prompt="Rate the quality of this response on a scale of 0-10: {response}",
...     allowed_values=(0.0, 10.0)
... )
>>>
>>> # Score with the metric
>>> result = metric.score(
...     llm=llm,
...     response="This is a great response!"
... )
>>> print(result.value)  # Output: a float between 0.0 and 10.0
```

[`ragas/metrics/numeric.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/numeric.py)의 소스 코드

<a id="ragas.metrics.numeric.NumericMetric.get_correlation"></a>

### `get_correlation` {#ragas.metrics.NumericMetric.get_correlation}

```python
get_correlation(gold_labels: t.List[str], predictions: t.List[str]) -> float
```

골드 레이블과 예측 사이의 상관관계를 계산합니다. 이 메서드는 자리표시자이며 특정 지표에 맞게 구현해야 합니다.

[`ragas/metrics/numeric.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/numeric.py#L73-L93)의 소스 코드

<a id="ragas.metrics.numeric.NumericMetric.load"></a>

### `load` {#ragas.metrics.NumericMetric.load}

`classmethod`

```python
load(
    path: str,
    embedding_model: t.Optional[EmbeddingModelType] = None,
) -> NumericMetric
```

JSON 파일에서 NumericMetric을 로드합니다.

!!! parameters "매개변수:"
    path : str  
    로드할 파일 경로입니다. .gz로 압축된 파일을 지원합니다.

    embedding_model : Optional[Any]  
    DynamicFewShotPrompt용 임베딩 모델입니다. 원본에서 사용했다면 필수입니다.

!!! returns "반환:"
    NumericMetric  
    로드된 지표 인스턴스

!!! raises "예외:"
    ValueError  
    파일을 로드할 수 없거나 NumericMetric이 아닌 경우

[`ragas/metrics/numeric.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/numeric.py#L95-L142)의 소스 코드

<a id="ragas.metrics.discrete.DiscreteMetric"></a>

## `DiscreteMetric` {#ragas.metrics.DiscreteMetric}

`dataclass`

```python
DiscreteMetric(
    name: str,
    allowed_values: t.List[str] = lambda: ['pass', 'fail'](),
    prompt: t.Optional[t.Union[str, 'Prompt']] = None,
)
```

기반 클래스: `SimpleLLMMetric`, `DiscreteValidator`

미리 정의된 허용 값을 사용하는 범주형/이산 평가를 위한 지표입니다.

이 클래스는 "pass/fail", "good/bad/excellent" 같은 범주형 값이나 사용자 지정 이산 범주를 출력하는 지표에 사용합니다. 구조화된 LLM 출력을 위해 instructor 라이브러리를 사용합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `allowed_values` | `List[str]` | 지표가 출력할 수 있는, 허용되는 범주형 값의 리스트입니다. 기본값은 ["pass", "fail"]입니다. |
| `prompt` | `Optional[Union[str, Prompt]]` | 지표의 프롬프트 템플릿입니다. 런타임에 서식이 지정될 평가 입력의 자리표시자를 포함해야 합니다. |

**예제:**

```pycon
>>> from ragas.metrics import DiscreteMetric
>>> from ragas.llms import llm_factory
>>> from openai import OpenAI
>>>
>>> # Create an LLM instance
>>> client = OpenAI(api_key="your-api-key")
>>> llm = llm_factory("gpt-4o-mini", client=client)
>>>
>>> # Create a custom discrete metric
>>> metric = DiscreteMetric(
...     name="quality_check",
...     prompt="Check the quality of the response: {response}. Return 'excellent', 'good', or 'poor'.",
...     allowed_values=["excellent", "good", "poor"]
... )
>>>
>>> # Score with the metric
>>> result = metric.score(
...     llm=llm,
...     response="This is a great response!"
... )
>>> print(result.value)  # Output: "excellent" or similar
```

[`ragas/metrics/discrete.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/discrete.py)의 소스 코드

<a id="ragas.metrics.discrete.DiscreteMetric.get_correlation"></a>

### `get_correlation` {#ragas.metrics.DiscreteMetric.get_correlation}

```python
get_correlation(gold_labels: t.List[str], predictions: t.List[str]) -> float
```

골드 레이블과 예측 사이의 상관관계를 계산합니다. 이 메서드는 자리표시자이며 특정 지표에 맞게 구현해야 합니다.

[`ragas/metrics/discrete.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/discrete.py#L75-L89)의 소스 코드

<a id="ragas.metrics.discrete.DiscreteMetric.load"></a>

### `load` {#ragas.metrics.DiscreteMetric.load}

`classmethod`

```python
load(
    path: str,
    embedding_model: t.Optional[EmbeddingModelType] = None,
) -> DiscreteMetric
```

JSON 파일에서 DiscreteMetric을 로드합니다.

!!! parameters "매개변수:"
    path : str  
    로드할 파일 경로입니다. .gz로 압축된 파일을 지원합니다.

    embedding_model : Optional[Any]  
    DynamicFewShotPrompt용 임베딩 모델입니다. 원본에서 사용했다면 필수입니다.

!!! returns "반환:"
    DiscreteMetric  
    로드된 지표 인스턴스

!!! raises "예외:"
    ValueError  
    파일을 로드할 수 없거나 DiscreteMetric이 아닌 경우

[`ragas/metrics/discrete.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/discrete.py#L91-L125)의 소스 코드

<a id="ragas.metrics.ranking.RankingMetric"></a>

## `RankingMetric` {#ragas.metrics.RankingMetric}

`dataclass`

```python
RankingMetric(
    name: str,
    allowed_values: int = 2,
    prompt: t.Optional[t.Union[str, 'Prompt']] = None,
)
```

기반 클래스: `SimpleLLMMetric`, `RankingValidator`

항목의 순위 리스트를 생성하는 평가를 위한 지표입니다.

이 클래스는 검색 결과의 순위 매기기, 기능의 우선순위 지정, 관련성에 따른 응답 정렬처럼 순서가 있는 리스트를 출력하는 지표에 사용합니다. 구조화된 LLM 출력을 위해 instructor 라이브러리를 사용합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `allowed_values` | `int` | 순위 리스트에 있을 것으로 예상되는 항목의 수입니다. 기본값은 2입니다. |
| `llm` | `Optional[BaseRagasLLM]` | 평가에 사용할 언어 모델 인스턴스입니다. llm_factory()를 사용해 만들 수 있습니다. |
| `prompt` | `Optional[Union[str, Prompt]]` | 지표의 프롬프트 템플릿입니다. 런타임에 서식이 지정될 평가 입력의 자리표시자를 포함해야 합니다. |

**예제:**

```pycon
>>> from ragas.metrics import RankingMetric
>>> from ragas.llms import llm_factory
>>> from openai import OpenAI
>>>
>>> # Create an LLM instance
>>> client = OpenAI(api_key="your-api-key")
>>> llm = llm_factory("gpt-4o-mini", client=client)
>>>
>>> # Create a ranking metric that returns top 3 items
>>> metric = RankingMetric(
...     name="relevance_ranking",
...     llm=llm,
...     prompt="Rank these results by relevance: {results}",
...     allowed_values=3
... )
>>>
>>> # Score with the metric
>>> result = metric.score(
...     llm=llm,
...     results="result1, result2, result3"
... )
>>> print(result.value)  # Output: a list of 3 ranked items
```

[`ragas/metrics/ranking.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/ranking.py)의 소스 코드

<a id="ragas.metrics.ranking.RankingMetric.get_correlation"></a>

### `get_correlation` {#ragas.metrics.RankingMetric.get_correlation}

```python
get_correlation(gold_labels: t.List[str], predictions: t.List[str]) -> float
```

골드 레이블과 예측 사이의 상관관계를 계산합니다. 이 메서드는 자리표시자이며 특정 지표에 맞게 구현해야 합니다.

[`ragas/metrics/ranking.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/ranking.py#L76-L96)의 소스 코드

<a id="ragas.metrics.ranking.RankingMetric.load"></a>

### `load` {#ragas.metrics.RankingMetric.load}

`classmethod`

```python
load(
    path: str,
    embedding_model: t.Optional[EmbeddingModelType] = None,
) -> RankingMetric
```

JSON 파일에서 RankingMetric을 로드합니다.

!!! parameters "매개변수:"
    path : str  
    로드할 파일 경로입니다. .gz로 압축된 파일을 지원합니다.

    embedding_model : Optional[Any]  
    DynamicFewShotPrompt용 임베딩 모델입니다. 원본에서 사용했다면 필수입니다.

!!! returns "반환:"
    RankingMetric  
    로드된 지표 인스턴스

!!! raises "예외:"
    ValueError  
    파일을 로드할 수 없거나 RankingMetric이 아닌 경우

[`ragas/metrics/ranking.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/ranking.py#L98-L132)의 소스 코드

## `MetricType` {#ragas.metrics.MetricType}

기반 클래스: `Enum`

Ragas의 지표 유형 열거형입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `SINGLE_TURN` | `str` | 단일 턴 지표 유형을 나타냅니다. |
| `MULTI_TURN` | `str` | 멀티턴 지표 유형을 나타냅니다. |

## `Metric` {#ragas.metrics.Metric}

`dataclass`

```python
Metric(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
)
```

기반 클래스: `ABC`

Ragas 지표의 추상 기반 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. |
| `required_columns` | `Dict[str, Set[str]]` | 지표 유형 이름을 필수 열 이름의 집합에 매핑하는 딕셔너리입니다. 프로퍼티이며, 열이 `VALID_COLUMNS`에 없으면 `ValueError`가 발생합니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `init` {#ragas.metrics.Metric.init}

`abstractmethod`

```python
init(run_config: RunConfig) -> None
```

주어진 실행 구성으로 지표를 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `run_config` | `RunConfig` | 타임아웃과 기타 설정을 포함하는 지표 실행의 구성입니다. | *필수* |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L141-L151)의 소스 코드

## `MetricWithLLM` {#ragas.metrics.MetricWithLLM}

`dataclass`

```python
MetricWithLLM(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
    llm: t.Optional[BaseRagasLLM] = None,
    output_type: t.Optional[MetricOutputType] = None,
)
```

기반 클래스: `Metric`, `PromptMixin`

평가에 언어 모델을 사용하는 지표 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `llm` | `Optional[BaseRagasLLM]` | 지표에 사용하는 언어 모델입니다. 런타임에 덕 타이핑을 통해 BaseRagasLLM과 InstructorBaseRagasLLM을 모두 받습니다(둘 다 호환되는 메서드가 있습니다). |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `init` {#ragas.metrics.MetricWithLLM.init}

```python
init(run_config: RunConfig) -> None
```

실행 구성으로 지표를 초기화하고 LLM이 있는지 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `run_config` | `RunConfig` | 지표 실행의 구성입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 지표에 LLM이 제공되지 않은 경우입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L169-L189)의 소스 코드

### `train` {#ragas.metrics.MetricWithLLM.train}

```python
train(
    path: str,
    demonstration_config: t.Optional[DemonstrationConfig] = None,
    instruction_config: t.Optional[InstructionConfig] = None,
    callbacks: t.Optional[Callbacks] = None,
    run_config: t.Optional[RunConfig] = None,
    batch_size: t.Optional[int] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
) -> None
```

로컬 JSON 데이터를 사용해 지표를 훈련합니다

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `path` | `str` | 로컬 JSON 훈련 데이터 파일의 경로 | *필수* |
| `demonstration_config` | `DemonstrationConfig` | 데모 최적화의 구성 | `None` |
| `instruction_config` | `InstructionConfig` | 지시문 최적화의 구성 | `None` |
| `callbacks` | `Callbacks` | 콜백 함수의 리스트 | `None` |
| `run_config` | `RunConfig` | 실행 구성 | `None` |
| `batch_size` | `int` | 훈련의 배치 크기 | `None` |
| `with_debugging_logs` | `bool` | 디버깅 로그 활성화 | `False` |
| `raise_exceptions` | `bool` | 훈련 중에 예외를 발생시킬지 여부 | `True` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 경로가 제공되지 않았거나 JSON 파일이 아닌 경우 |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L307-L375)의 소스 코드

## `SingleTurnMetric` {#ragas.metrics.SingleTurnMetric}

`dataclass`

```python
SingleTurnMetric(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
)
```

기반 클래스: `Metric`

단일 턴 상호 작용을 평가하는 지표 클래스입니다.

이 클래스는 단일 턴 샘플을 동기 및 비동기로 채점하는 메서드를 제공합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `single_turn_score` {#ragas.metrics.SingleTurnMetric.single_turn_score}

```python
single_turn_score(
    sample: SingleTurnSample,
    callbacks: Callbacks = None,
) -> float
```

단일 턴 샘플을 동기로 채점합니다.

Jupyter와 유사한 환경에서 nest_asyncio가 설치되어 있지 않으면 ImportError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L412-L458)의 소스 코드

### `single_turn_ascore` {#ragas.metrics.SingleTurnMetric.single_turn_ascore}

`async`

```python
single_turn_ascore(
    sample: SingleTurnSample,
    callbacks: Callbacks = None,
    timeout: t.Optional[float] = None,
) -> float
```

단일 턴 샘플을 비동기로 채점합니다. 선택적으로 타임아웃을 지정할 수 있습니다.

채점 과정이 지정한 타임아웃을 초과하면 asyncio.TimeoutError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L460-L502)의 소스 코드

## `MultiTurnMetric` {#ragas.metrics.MultiTurnMetric}

`dataclass`

```python
MultiTurnMetric(
    _required_columns: t.Dict[MetricType, t.Set[str]] = dict(),
    name: str = '',
)
```

기반 클래스: `Metric`

멀티턴 대화를 평가하는 지표 클래스입니다.

이 클래스는 기반 Metric 클래스를 확장해 멀티턴 대화 샘플을 채점하는 기능을 제공합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `multi_turn_score` {#ragas.metrics.MultiTurnMetric.multi_turn_score}

```python
multi_turn_score(sample: MultiTurnSample, callbacks: Callbacks = None) -> float
```

멀티턴 대화 샘플을 동기로 채점합니다.

Jupyter와 유사한 환경에서 nest_asyncio가 설치되어 있지 않으면 ImportError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L537-L582)의 소스 코드

### `multi_turn_ascore` {#ragas.metrics.MultiTurnMetric.multi_turn_ascore}

`async`

```python
multi_turn_ascore(
    sample: MultiTurnSample,
    callbacks: Callbacks = None,
    timeout: t.Optional[float] = None,
) -> float
```

멀티턴 대화 샘플을 비동기로 채점합니다.

채점 과정이 지정한 타임아웃을 초과하면 asyncio.TimeoutError가 발생할 수 있습니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L584-L627)의 소스 코드

## `BaseMetric` {#ragas.metrics.BaseMetric}

`dataclass`

```python
BaseMetric(
    name: str,
    allowed_values: AllowedValuesType = lambda: ['pass', 'fail'](),
)
```

기반 클래스: `ABC`

MetricResult 객체를 반환하는 간단한 지표의 기반 클래스입니다.

이 클래스는 입력을 평가하고 점수와 추론을 담은 구조화된 MetricResult 객체를 반환하는 지표의 기반을 제공합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. |
| `allowed_values` | `AllowedValuesType` | 지표 출력에 허용되는 값입니다. 이산 지표의 경우 문자열 리스트, 수치 지표의 경우 float 튜플, 순위 지표의 경우 정수일 수 있습니다. |

**예제:**

```pycon
>>> from ragas.metrics import discrete_metric
>>>
>>> @discrete_metric(name="sentiment", allowed_values=["positive", "negative"])
>>> def sentiment_metric(user_input: str, response: str) -> str:
...     return "positive" if "good" in response else "negative"
>>>
>>> result = sentiment_metric(user_input="How are you?", response="I'm good!")
>>> print(result.value)  # "positive"
```

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `score` {#ragas.metrics.BaseMetric.score}

`abstractmethod`

```python
score(**kwargs) -> 'MetricResult'
```

지표 점수를 동기로 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `**kwargs` | `dict` | 특정 지표 구현에 필요한 입력 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `MetricResult` | 점수와 추론을 담은 평가 결과입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L720-L735)의 소스 코드

### `ascore` {#ragas.metrics.BaseMetric.ascore}

`abstractmethod` `async`

```python
ascore(**kwargs) -> 'MetricResult'
```

지표 점수를 비동기로 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `**kwargs` | `dict` | 특정 지표 구현에 필요한 입력 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `MetricResult` | 점수와 추론을 담은 평가 결과입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L737-L752)의 소스 코드

### `batch_score` {#ragas.metrics.BaseMetric.batch_score}

```python
batch_score(inputs: t.List[t.Dict[str, t.Any]]) -> t.List['MetricResult']
```

입력 배치의 점수를 동기로 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `inputs` | `List[Dict[str, Any]]` | 입력 딕셔너리의 리스트입니다. 각 딕셔너리에는 지표의 매개변수가 들어 있습니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[MetricResult]` | 입력마다 하나씩 있는 평가 결과의 리스트입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L754-L771)의 소스 코드

### `abatch_score` {#ragas.metrics.BaseMetric.abatch_score}

`async`

```python
abatch_score(inputs: t.List[t.Dict[str, t.Any]]) -> t.List['MetricResult']
```

입력 배치의 점수를 비동기로 병렬 계산합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `inputs` | `List[Dict[str, Any]]` | 입력 딕셔너리의 리스트입니다. 각 딕셔너리에는 지표의 매개변수가 들어 있습니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[MetricResult]` | 입력마다 하나씩 있는 평가 결과의 리스트입니다. |

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L773-L796)의 소스 코드

## `LLMMetric` {#ragas.metrics.LLMMetric}

`dataclass`

```python
LLMMetric(
    name: str,
    allowed_values: AllowedValuesType = lambda: ['pass', 'fail'](),
    prompt: t.Optional[t.Union[str, 'Prompt']] = None,
)
```

기반 클래스: `SimpleBaseMetric`

프롬프트를 사용해 구조화된 응답을 생성하는 LLM 기반 지표입니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py)의 소스 코드

### `save` {#ragas.metrics.LLMMetric.save}

```python
save(path: t.Optional[str] = None) -> None
```

지표 구성을 JSON 파일에 저장합니다.

!!! parameters "매개변수:"
    path : str, 선택 사항  
    저장할 파일 경로입니다. 제공하지 않으면 "./{metric.name}.json"에 저장합니다. 압축하려면 .gz 확장자를 사용하세요.

!!! note "참고:"
    지표에 response_model이 있으면 참고용으로 스키마가 저장되지만 모델 자체는 직렬화할 수 없습니다. 로드할 때 모델을 제공해야 합니다.

!!! examples "예제:"
    다음은 모두 작동합니다.

        >>> metric.save()                      # → ./response_quality.json
        >>> metric.save("custom.json")         # → ./custom.json
        >>> metric.save("/path/to/metrics/")   # → /path/to/metrics/response_quality.json
        >>> metric.save("no_extension")        # → ./no_extension.json
        >>> metric.save("compressed.json.gz")  # → ./compressed.json.gz (compressed)

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L935-L1021)의 소스 코드

### `load` {#ragas.metrics.LLMMetric.load}

`classmethod`

```python
load(
    path: str,
    response_model: t.Optional[t.Type['BaseModel']] = None,
    embedding_model: t.Optional['EmbeddingModelType'] = None,
) -> 'SimpleLLMMetric'
```

JSON 파일에서 지표를 로드합니다.

!!! parameters "매개변수:"
    path : str  
    로드할 파일 경로입니다. .gz로 압축된 파일을 지원합니다.

    response_model : Optional[Type[BaseModel]]  
    응답 유효성 검사에 사용할 Pydantic 모델입니다. 사용자 지정 SimpleLLMMetric에는 필수입니다.

    embedding_model : Optional[Any]  
    DynamicFewShotPrompt용 임베딩 모델입니다. 원본에서 사용했다면 필수입니다.

!!! returns "반환:"
    SimpleLLMMetric  
    로드된 지표 인스턴스

!!! raises "예외:"
    ValueError  
    파일을 로드할 수 없거나, 유효하지 않거나, 필요한 모델이 없는 경우

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1145-L1212)의 소스 코드

### `get_correlation` {#ragas.metrics.LLMMetric.get_correlation}

`abstractmethod`

```python
get_correlation(gold_labels: t.List[str], predictions: t.List[str]) -> float
```

골드 점수와 예측 점수 사이의 상관관계를 계산합니다. 이 메서드는 자리표시자이며 특정 지표에 맞게 구현해야 합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1275-L1283)의 소스 코드

### `align_and_validate` {#ragas.metrics.LLMMetric.align_and_validate}

```python
align_and_validate(
    dataset: 'Dataset',
    embedding_model: 'EmbeddingModelType',
    llm: 'BaseRagasLLM',
    test_size: float = 0.2,
    random_state: int = 42,
    **kwargs: t.Dict[str, t.Any],
)
```

인수:  
    dataset: 지표를 정렬할 기준이 되는 실험입니다.  
    embedding_model: 동적 퓨샷 프롬프팅에 사용하는 임베딩 모델입니다.  
    llm: 채점에 사용할 LLM 인스턴스입니다.

지정한 실험에 지표를 정렬하고 골드 표준 실험을 기준으로 검증합니다. 이 메서드는 정렬과 검증을 한 단계로 결합합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1285-L1308)의 소스 코드

### `align` {#ragas.metrics.LLMMetric.align}

```python
align(
    train_dataset: 'Dataset',
    embedding_model: 'EmbeddingModelType',
    **kwargs: t.Dict[str, t.Any],
)
```

인수:  
    train_dataset: 지표를 정렬할 기준이 되는 train_dataset입니다.  
    embedding_model: 동적 퓨샷 프롬프팅에 사용하는 임베딩 모델입니다.

여러 최적화 방법으로 지정한 실험에 지표를 정렬합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1310-L1393)의 소스 코드

### `validate_alignment` {#ragas.metrics.LLMMetric.validate_alignment}

```python
validate_alignment(
    llm: 'BaseRagasLLM',
    test_dataset: 'Dataset',
    mapping: t.Dict[str, str] = {},
)
```

인수:  
    llm: 채점에 사용할 LLM 인스턴스입니다.  
    test_dataset: 골드 표준 점수가 담긴 Dataset 인스턴스입니다.  
    mapping: 지표가 예상하는 변수 이름을 골드 실험의 해당 이름에 매핑하는 딕셔너리입니다.

점수를 골드 표준 실험과 비교해 지표의 정렬을 검증합니다. 이 메서드는 골드 표준 점수와 지표의 예측 점수 사이의 코헨의 카파(Cohen's Kappa) 점수와 일치율을 계산합니다.

[`ragas/metrics/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/base.py#L1395-L1443)의 소스 코드

<a id="ragas.metrics.discrete.discrete_metric"></a>

## `discrete_metric` {#ragas.metrics.discrete_metric}

```python
discrete_metric(
    *,
    name: t.Optional[str] = None,
    allowed_values: t.Optional[t.List[str]] = None,
    **metric_params: t.Any,
) -> t.Callable[[t.Callable[..., t.Any]], DiscreteMetricProtocol]
```

이산/범주형 지표를 만드는 데코레이터입니다.

이 데코레이터는 일반 함수를, 미리 정의된 범주형 출력을 사용하는 평가에 쓸 수 있는 DiscreteMetric 인스턴스로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. 제공하지 않으면 함수 이름을 사용합니다. | `None` |
| `allowed_values` | `List[str]` | 지표 출력에 허용되는 범주형 값의 리스트입니다. 기본값은 ["pass", "fail"]입니다. | `None` |
| `**metric_params` | `Any` | 지표를 초기화할 때 전달할 추가 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Callable[[Callable[..., Any]], DiscreteMetricProtocol]` | 함수를 DiscreteMetric 인스턴스로 변환하는 데코레이터입니다. |

**예제:**

```pycon
>>> from ragas.metrics import discrete_metric
>>>
>>> @discrete_metric(name="sentiment", allowed_values=["positive", "neutral", "negative"])
>>> def sentiment_analysis(user_input: str, response: str) -> str:
...     '''Analyze sentiment of the response.'''
...     if "great" in response.lower() or "good" in response.lower():
...         return "positive"
...     elif "bad" in response.lower() or "poor" in response.lower():
...         return "negative"
...     return "neutral"
>>>
>>> result = sentiment_analysis(
...     user_input="How was your day?",
...     response="It was great!"
... )
>>> print(result.value)  # "positive"
```

[`ragas/metrics/discrete.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/discrete.py#L128-L178)의 소스 코드

<a id="ragas.metrics.ranking.ranking_metric"></a>

## `ranking_metric` {#ragas.metrics.ranking_metric}

```python
ranking_metric(
    *,
    name: t.Optional[str] = None,
    allowed_values: t.Optional[int] = None,
    **metric_params: t.Any,
) -> t.Callable[[t.Callable[..., t.Any]], RankingMetricProtocol]
```

순위/순서 지표를 만드는 데코레이터입니다.

이 데코레이터는 일반 함수를, 순서가 있는 항목 리스트를 출력하는 RankingMetric 인스턴스로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. 제공하지 않으면 함수 이름을 사용합니다. | `None` |
| `allowed_values` | `int` | 순위 리스트에 있을 것으로 예상되는 항목의 수입니다. 기본값은 2입니다. | `None` |
| `**metric_params` | `Any` | 지표를 초기화할 때 전달할 추가 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Callable[[Callable[..., Any]], RankingMetricProtocol]` | 함수를 RankingMetric 인스턴스로 변환하는 데코레이터입니다. |

**예제:**

```pycon
>>> from ragas.metrics import ranking_metric
>>>
>>> @ranking_metric(name="priority_ranker", allowed_values=3)
>>> def rank_by_urgency(user_input: str, responses: list) -> list:
...     '''Rank responses by urgency keywords.'''
...     urgency_keywords = ["urgent", "asap", "critical"]
...     scored = []
...     for resp in responses:
...         score = sum(kw in resp.lower() for kw in urgency_keywords)
...         scored.append((score, resp))
...     # Sort by score descending and return top items
...     ranked = sorted(scored, key=lambda x: x[0], reverse=True)
...     return [item[1] for item in ranked[:3]]
>>>
>>> result = rank_by_urgency(
...     user_input="What should I do first?",
...     responses=["This is urgent", "Take your time", "Critical issue!"]
... )
>>> print(result.value)  # Ranked list of responses
```

[`ragas/metrics/ranking.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/ranking.py#L135-L187)의 소스 코드

<a id="ragas.metrics.numeric.numeric_metric"></a>

## `numeric_metric` {#ragas.metrics.numeric_metric}

```python
numeric_metric(
    *,
    name: t.Optional[str] = None,
    allowed_values: t.Optional[t.Union[t.Tuple[float, float], range]] = None,
    **metric_params: t.Any,
) -> t.Callable[[t.Callable[..., t.Any]], NumericMetricProtocol]
```

수치/연속 지표를 만드는 데코레이터입니다.

이 데코레이터는 일반 함수를, 지정한 범위 안의 연속적인 값을 출력하는 NumericMetric 인스턴스로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 지표의 이름입니다. 제공하지 않으면 함수 이름을 사용합니다. | `None` |
| `allowed_values` | `Union[Tuple[float, float], range]` | 지표 출력의 유효 범위입니다. (min, max) 튜플 또는 range 객체입니다. 기본값은 (0.0, 1.0)입니다. | `None` |
| `**metric_params` | `Any` | 지표를 초기화할 때 전달할 추가 매개변수입니다. | `{}` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Callable[[Callable[..., Any]], NumericMetricProtocol]` | 함수를 NumericMetric 인스턴스로 변환하는 데코레이터입니다. |

**예제:**

```pycon
>>> from ragas.metrics import numeric_metric
>>>
>>> @numeric_metric(name="relevance_score", allowed_values=(0.0, 1.0))
>>> def calculate_relevance(user_input: str, response: str) -> float:
...     '''Calculate relevance score between 0 and 1.'''
...     # Simple word overlap example
...     user_words = set(user_input.lower().split())
...     response_words = set(response.lower().split())
...     if not user_words:
...         return 0.0
...     overlap = len(user_words & response_words)
...     return overlap / len(user_words)
>>>
>>> result = calculate_relevance(
...     user_input="What is Python?",
...     response="Python is a programming language"
... )
>>> print(result.value)  # Numeric score between 0.0 and 1.0
```

[`ragas/metrics/numeric.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/metrics/numeric.py#L145-L197)의 소스 코드

