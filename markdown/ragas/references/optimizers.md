<!-- 원문: https://docs.ragas.io/en/stable/references/optimizers/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 옵티마이저 API 레퍼런스

Ragas는 자동화된 최적화로 지표 프롬프트를 개선하는 옵티마이저를 제공합니다. 이 페이지는 사용할 수 있는 옵티마이저 클래스와 그 구성을 설명합니다.

## 개요

옵티마이저는 정답 점수가 포함된 주석 데이터셋을 사용해 지표 프롬프트를 다듬으며, 다음을 통해 정확도를 높입니다.

- **지시문 최적화**: 더 나은 프롬프트 문구 찾기
- **데모 최적화**: 효과적인 퓨샷 예시 선택하기
- **탐색 전략**: 프롬프트 공간을 효율적으로 탐색하기

## 핵심 클래스

<a id="ragas.optimizers"></a>

<a id="ragas.optimizers.base.Optimizer"></a>

## `Optimizer` {#ragas.optimizers.Optimizer}

`dataclass`

```python
Optimizer(
    metric: t.Optional[MetricWithLLM] = None,
    llm: t.Optional[BaseRagasLLM] = None,
)
```

기반 클래스: `ABC`

모든 옵티마이저의 추상 기반 클래스입니다.

[`ragas/optimizers/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/optimizers/base.py)의 소스 코드

<a id="ragas.optimizers.base.Optimizer.optimize"></a>

### `optimize` {#ragas.optimizers.Optimizer.optimize}

`abstractmethod`

```python
optimize(
    dataset: SingleMetricAnnotation,
    loss: Loss,
    config: t.Dict[t.Any, t.Any],
    run_config: t.Optional[RunConfig] = None,
    batch_size: t.Optional[int] = None,
    callbacks: t.Optional[Callbacks] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
) -> t.Dict[str, str]
```

주어진 지표의 프롬프트를 최적화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `metric` | `MetricWithLLM` | 최적화할 지표입니다. | *필수* |
| `train_data` | `Any` | 훈련 데이터입니다. | *필수* |
| `config` | `InstructionConfig` | 훈련 구성입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, str]` | 주어진 체인에 대해 최적화된 프롬프트입니다. |

[`ragas/optimizers/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/optimizers/base.py#L23-L52)의 소스 코드

<a id="ragas.optimizers.genetic.GeneticOptimizer"></a>

## `GeneticOptimizer` {#ragas.optimizers.GeneticOptimizer}

`dataclass`

```python
GeneticOptimizer(
    metric: t.Optional[MetricWithLLM] = None,
    llm: t.Optional[BaseRagasLLM] = None,
)
```

기반 클래스: `Optimizer`

탐색(exploration)과 활용(exploitation)의 균형을 맞추는 유전 알고리즘 옵티마이저입니다.

[`ragas/optimizers/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/optimizers/base.py)의 소스 코드

<a id="ragas.optimizers.dspy_optimizer.DSPyOptimizer"></a>

## `DSPyOptimizer` {#ragas.optimizers.DSPyOptimizer}

`dataclass`

```python
DSPyOptimizer(
    metric: t.Optional[MetricWithLLM] = None,
    llm: t.Optional[BaseRagasLLM] = None,
    num_candidates: int = 10,
    max_bootstrapped_demos: int = 5,
    max_labeled_demos: int = 5,
    init_temperature: float = 1.0,
    auto: t.Optional[t.Literal['light', 'medium', 'heavy']] = 'light',
    num_threads: t.Optional[int] = None,
    max_errors: t.Optional[int] = None,
    seed: int = 9,
    verbose: bool = False,
    track_stats: bool = True,
    log_dir: t.Optional[str] = None,
    metric_threshold: t.Optional[float] = None,
    cache: t.Optional[CacheInterface] = None,
)
```

기반 클래스: `Optimizer`

DSPy의 MIPROv2를 사용하는 고급 프롬프트 옵티마이저입니다.

MIPROv2는 다음을 결합해 정교한 프롬프트 최적화를 수행합니다.

- 지시문 최적화(프롬프트 엔지니어링)
- 데모 최적화(퓨샷 예시)
- 두 공간에 대한 결합 탐색

필요 사항: pip install dspy-ai 또는 uv add ragas[dspy]

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `num_candidates` | `int` | 최적화 중에 시도할 프롬프트 변형의 수입니다. | `10` |
| `max_bootstrapped_demos` | `int` | 사용할 자동 생성 예시의 최대 개수입니다. | `5` |
| `max_labeled_demos` | `int` | 사용할, 사람이 주석을 단 예시의 최대 개수입니다. | `5` |
| `init_temperature` | `float` | 최적화를 위한 탐색 온도입니다. | `1.0` |
| `auto` | `str` | 자동 구성 수준입니다. 'light', 'medium', 'heavy' 중 하나입니다. 최적화 탐색의 깊이를 제어합니다. | `'light'` |
| `num_threads` | `int` | 최적화에 사용할 병렬 스레드의 수입니다. | `None` |
| `max_errors` | `int` | 최적화를 중단하기 전까지 허용하는 최대 오류 수입니다. | `None` |
| `seed` | `int` | 재현성을 위한 난수 시드입니다. | `9` |
| `verbose` | `bool` | 최적화 중에 상세 로깅을 활성화합니다. | `False` |
| `track_stats` | `bool` | 최적화 통계를 추적하고 보고합니다. | `True` |
| `log_dir` | `str` | 최적화 로그와 진행 상황을 저장할 디렉터리입니다. | `None` |
| `metric_threshold` | `float` | 달성해야 하는, 허용 가능한 최소 지표 값입니다. | `None` |
| `cache` | `CacheInterface` | 최적화 결과를 저장하기 위한 캐시 백엔드입니다. | `None` |

[`ragas/optimizers/dspy_optimizer.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/optimizers/dspy_optimizer.py)의 소스 코드

<a id="ragas.optimizers.dspy_optimizer.DSPyOptimizer.optimize"></a>

### `optimize` {#ragas.optimizers.DSPyOptimizer.optimize}

```python
optimize(
    dataset: SingleMetricAnnotation,
    loss: Loss,
    config: t.Dict[t.Any, t.Any],
    run_config: t.Optional[RunConfig] = None,
    batch_size: t.Optional[int] = None,
    callbacks: t.Optional[Callbacks] = None,
    with_debugging_logs: bool = False,
    raise_exceptions: bool = True,
) -> t.Dict[str, str]
```

DSPy MIPROv2를 사용해 지표 프롬프트를 최적화합니다.

단계:

1. Ragas PydanticPrompt를 DSPy Signature로 변환합니다
2. 시그니처로 DSPy Module을 만듭니다
3. 데이터셋을 DSPy Example로 변환합니다
4. MIPROv2 최적화를 실행합니다
5. 최적화된 프롬프트를 추출합니다
6. 다시 Ragas 형식으로 변환합니다

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dataset` | `SingleMetricAnnotation` | 정답 점수가 포함된 주석 데이터셋입니다. | *필수* |
| `loss` | `Loss` | 최적화할 손실 함수입니다. | *필수* |
| `config` | `Dict[Any, Any]` | 추가 구성 매개변수입니다. | *필수* |
| `run_config` | `RunConfig` | 런타임 구성입니다. | `None` |
| `batch_size` | `int` | 평가의 배치 크기입니다. | `None` |
| `callbacks` | `Callbacks` | 추적을 위한 Langchain 콜백입니다. | `None` |
| `with_debugging_logs` | `bool` | 디버그 로깅을 활성화합니다. | `False` |
| `raise_exceptions` | `bool` | 최적화 중에 예외를 발생시킬지 여부입니다. | `True` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, str]` | 각 프롬프트 이름에 대한 최적화된 프롬프트입니다. |

[`ragas/optimizers/dspy_optimizer.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/optimizers/dspy_optimizer.py#L117-L237)의 소스 코드

## GeneticOptimizer

프롬프트 지시문을 위한 간단한 진화형 옵티마이저입니다.

### 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `max_steps` | `int` | 50 | 최대 진화 단계 수 |
| `population_size` | `int` | 10 | 세대당 개체군 크기 |
| `mutation_rate` | `float` | 0.2 | 변이 확률 |

### 사용법

```python
from ragas.optimizers import GeneticOptimizer
from ragas.config import InstructionConfig

optimizer = GeneticOptimizer(
    max_steps=50,
    population_size=10,
)

config = InstructionConfig(llm=llm, optimizer=optimizer)
metric.optimize_prompts(dataset, config)
```

### 작동 방식

1. 프롬프트 변형의 개체군을 생성합니다
2. 주석 데이터셋에서 각각을 평가합니다
3. 가장 성능이 좋은 것을 선택합니다
4. 교차와 변이를 통해 다음 세대를 만듭니다
5. max_steps번 반복합니다

**장점**: 간단하며 제한된 데이터로도 작동합니다  
**단점**: 수렴이 더 느리고 지시문만 최적화합니다

## DSPyOptimizer

DSPy의 [MIPROv2](https://dspy.ai/api/optimizers/MIPROv2/) 알고리즘을 사용하는 고급 옵티마이저입니다.

### 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `num_candidates` | `int` | 10 | 시도할 프롬프트 변형의 수 |
| `max_bootstrapped_demos` | `int` | 5 | 자동 생성 예시의 최대 개수 |
| `max_labeled_demos` | `int` | 5 | 사람이 주석을 단 예시의 최대 개수 |
| `init_temperature` | `float` | 1.0 | 탐색 온도(0.0-2.0) |

### 사용법

```python
from ragas.optimizers import DSPyOptimizer
from ragas.config import InstructionConfig

optimizer = DSPyOptimizer(
    num_candidates=10,
    max_bootstrapped_demos=5,
    max_labeled_demos=5,
)

config = InstructionConfig(llm=llm, optimizer=optimizer)
metric.optimize_prompts(dataset, config)
```

### 작동 방식

1. 후보 프롬프트 지시문을 생성합니다
2. 데이터에서 퓨샷 데모를 부트스트랩합니다
3. 사람이 주석을 단 예시 중 가장 좋은 것을 선택합니다
4. 데이터셋에서 모든 조합을 평가합니다
5. 가장 성능이 좋은 구성을 반환합니다

DSPy 개념에 대해 더 알아보세요.

- [시그니처](https://dspy.ai/learn/programming/signatures/) - 입력/출력 명세를 정의하는 DSPy의 접근 방식
- [옵티마이저](https://dspy.ai/learn/optimization/optimizers/) - 프롬프트와 LM 가중치를 개선하는 알고리즘
- [모듈](https://dspy.ai/learn/programming/modules/) - LLM 프로그램의 구성 요소

**장점**: 결과가 더 좋으며 지시문과 데모를 결합합니다  
**단점**: DSPy를 설치해야 하며 LLM 호출이 더 많습니다

### 설치

[DSPy](https://dspy.ai/)는 선택적 의존성입니다.

```bash
# Using uv (recommended)
uv add "ragas[dspy]"

# Using pip
pip install "ragas[dspy]"
```

### 비용 추정

최적화당 대략적인 LLM 호출 수는 다음과 같습니다.

```
Total calls ≈ num_candidates × 30 + max_bootstrapped_demos × 7
```

예:

- 기본 구성(10, 5, 5): 약 335회 호출
- 절약형 구성(5, 2, 3): 약 164회 호출
- 공격적 구성(20, 10, 10): 약 670회 호출

## 옵티마이저 기반 클래스

<a id="ragas.optimizers.base.Optimizer"></a>

기반 클래스: `ABC`

모든 옵티마이저의 추상 기반 클래스입니다.

## `optimize` {#ragas.optimizers.base.Optimizer.optimize}

`abstractmethod`

```python
optimize(
    dataset: SingleMetricAnnotation,
    loss: Loss,
    config: t.Dict[t.Any, t.Any],
    run_config: t.Optional[RunConfig] = None,
    batch_size: t.Optional[int] = None,
    callbacks: t.Optional[Callbacks] = None,
    with_debugging_logs=False,
    raise_exceptions: bool = True,
) -> t.Dict[str, str]
```

주어진 지표의 프롬프트를 최적화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `metric` | `MetricWithLLM` | 최적화할 지표입니다. | *필수* |
| `train_data` | `Any` | 훈련 데이터입니다. | *필수* |
| `config` | `InstructionConfig` | 훈련 구성입니다. | *필수* |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, str]` | 주어진 체인에 대해 최적화된 프롬프트입니다. |

## 구성

두 옵티마이저는 모두 `InstructionConfig`와 함께 사용합니다.

```python
from ragas.config import InstructionConfig

config = InstructionConfig(
    llm=llm,  # LLM for optimization
    optimizer=optimizer_instance,  # Optimizer to use
)

# Use with metric
metric.optimize_prompts(dataset, config)
```

## 데이터셋 형식

옵티마이저에는 정답 점수가 포함된 주석 데이터셋이 필요합니다.

```python
from ragas.dataset_schema import (
    PromptAnnotation,
    SampleAnnotation,
    SingleMetricAnnotation,
)

# Create annotated sample
prompt_annotation = PromptAnnotation(
    prompt_input={"user_input": "...", "response": "..."},
    prompt_output={"score": 0.9},
    edited_output=None,  # Optional: corrected output
)

sample = SampleAnnotation(
    metric_input={"user_input": "...", "response": "..."},
    metric_output=0.9,  # Ground truth score
    prompts={"metric_prompt": prompt_annotation},
    is_accepted=True,  # Include in optimization
)

# Create dataset
dataset = SingleMetricAnnotation(
    name="metric_name",
    samples=[sample, ...],  # 20-50+ samples recommended
)
```

## 손실 함수

옵티마이저는 손실 함수를 사용해 프롬프트 품질을 평가합니다.

```python
from ragas.losses import MSELoss, HuberLoss

# Mean Squared Error (default)
loss = MSELoss()

# Huber Loss (robust to outliers)
loss = HuberLoss(delta=1.0)

# Use with config
config = InstructionConfig(llm=llm, optimizer=optimizer, loss=loss)
```

## 비교

| 기능 | GeneticOptimizer | DSPyOptimizer |
|---|---|---|
| 설치 | 내장 | `ragas[dspy]` 필요 |
| 최적화 대상 | 지시문만 | 지시문 + 데모 |
| 최소 데이터셋 크기 | 샘플 10개 이상 | 샘플 20개 이상 |
| 일반적인 LLM 호출 수 | 100-500 | 200-700 |
| 정확도 향상 | +5-8% | +8-12% |
| 적합한 용도 | 빠른 최적화 | 프로덕션 지표 |

## 함께 보기

- [DSPy 옵티마이저 안내](../howtos/customizations/optimizers/dspy-optimizer.md) - 자세한 사용법
- [지표 사용자 지정](../howtos/customizations/metrics/custom-metrics.md) - 지표 만들기
- [프롬프트 API 레퍼런스](prompt.md) - 프롬프트 이해하기

## 추가 자료

**DSPy 문서:**

- [DSPy 공식 문서](https://dspy.ai/) - DSPy 전체 안내서
- [MIPROv2 API 레퍼런스](https://dspy.ai/api/optimizers/MIPROv2/) - 자세한 MIPROv2 문서
- [DSPy 옵티마이저 개요](https://dspy.ai/learn/optimization/optimizers/) - 모든 DSPy 옵티마이저 안내
- [DSPy GitHub 저장소](https://github.com/stanfordnlp/dspy) - 소스 코드와 예제

**연구 논문:**

- [Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs](https://arxiv.org/abs/2406.11695) - MIPROv2 논문
