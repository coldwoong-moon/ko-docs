<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/optimizers/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 고급 프롬프트 최적화를 위한 DSPy 옵티마이저

DSPyOptimizer는 DSPy의 MIPROv2 알고리즘을 사용해 Ragas 지표를 위한 최첨단 프롬프트 최적화를 제공합니다. 지침 최적화와 시연 최적화를 결합해 단순한 진화적 접근 방식보다 더 나은 프롬프트를 찾습니다.

## 개요

**DSPyOptimizer**는 MIPROv2(Multi-prompt Instruction Proposal with Ranked Outcomes)를 사용해 다음과 같은 방법으로 지표 프롬프트를 최적화합니다.

- **지침 최적화**: 여러 프롬프트 변형을 생성하고 테스트합니다
- **시연 최적화**: 효과적인 퓨샷 예시를 자동으로 선택합니다
- **결합 탐색**: 지침 공간과 시연 공간을 동시에 탐색합니다

이 방식은 일반적으로 더 단순한 GeneticOptimizer보다 나은 결과를 내며, 고품질의 주석이 달린 데이터가 있을 때 특히 그렇습니다.

## 설치

DSPy는 선택적 의존성입니다. 다음과 같이 설치하세요.

```bash
# Using uv (recommended)
uv add "ragas[dspy]"

# Using pip
pip install "ragas[dspy]"
```

## 기본 사용법

### 사전 요구 사항

다음이 필요합니다.

1. **주석이 달린 데이터셋**: 지표에 대한 정답 점수
2. **프롬프트가 있는 지표**: PydanticPrompt를 사용하는 지표(대부분의 Ragas 지표)
3. **LLM**: 최적화를 위한 LLM(비용을 고려하면 gpt-4o-mini 권장)

### 빠른 시작

```python
from openai import OpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import Faithfulness
from ragas.optimizers import DSPyOptimizer
from ragas.config import InstructionConfig

# Setup LLM for optimization
client = OpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Initialize metric
metric = Faithfulness(llm=llm)

# Create annotated dataset (see below for format)
dataset = create_annotated_dataset()

# Configure DSPy optimizer
config = InstructionConfig(
    llm=llm,
    optimizer=DSPyOptimizer(
        num_candidates=10,  # Try 10 prompt variations
        max_bootstrapped_demos=5,  # Generate up to 5 examples
        max_labeled_demos=5,  # Use up to 5 human annotations
    ),
)

# Optimize the metric's prompts
metric.optimize_prompts(dataset, config)

# Save optimized prompts for reuse
metric.save_prompts("optimized_faithfulness.json")
```

### 주석이 달린 데이터셋의 형식

DSPy 옵티마이저에는 정답 주석이 필요합니다.

```python
from ragas.dataset_schema import (
    PromptAnnotation,
    SampleAnnotation,
    SingleMetricAnnotation,
)

# Create prompt annotations
prompt_annotation = PromptAnnotation(
    prompt_input={"user_input": "...", "response": "..."},
    prompt_output={"score": 0.9},  # Actual metric output
    edited_output=None,  # Or corrected output if needed
)

# Create sample with annotations
sample = SampleAnnotation(
    metric_input={"user_input": "...", "response": "..."},
    metric_output=0.9,  # Ground truth score
    prompts={"faithfulness_prompt": prompt_annotation},
    is_accepted=True,  # Whether to use in optimization
)

# Create dataset
dataset = SingleMetricAnnotation(
    name="faithfulness",
    samples=[sample, ...],  # Need 20-50+ samples for best results
)
```

## 고급 구성

### 최적화 매개변수

MIPROv2의 동작을 제어합니다.

```python
optimizer = DSPyOptimizer(
    num_candidates=20,  # More candidates = better prompts, higher cost
    max_bootstrapped_demos=10,  # Auto-generated few-shot examples
    max_labeled_demos=10,  # Human-annotated examples to use
    init_temperature=1.0,  # Exploration temperature (0.0-2.0)
)
```

**매개변수 안내:**

| 매개변수 | 기본값 | 설명 | 비용 영향 |
|-----------|---------|-------------|-------------|
| `num_candidates` | 10 | 시도할 프롬프트 변형의 수 | 높음 - 선형으로 증가 |
| `max_bootstrapped_demos` | 5 | 자동 생성되는 예시 | 중간 - LLM 호출이 추가됨 |
| `max_labeled_demos` | 5 | 사용할 사람의 주석 | 낮음 - 기존 데이터를 사용 |
| `init_temperature` | 1.0 | 탐색의 무작위성 | 없음 - 알고리즘에만 해당 |

### 비용 최적화

MIPROv2 최적화는 비용이 많이 들 수 있습니다. 다음과 같은 방법으로 비용을 줄이세요.

```python
# Budget-conscious configuration
budget_optimizer = DSPyOptimizer(
    num_candidates=5,  # Fewer candidates
    max_bootstrapped_demos=2,  # Fewer generated examples
    max_labeled_demos=3,  # More reliance on annotations
    init_temperature=0.5,  # Less exploration
)

# Use cheaper LLM for optimization
cheap_llm = llm_factory("gpt-4o-mini", client=client)
config = InstructionConfig(llm=cheap_llm, optimizer=budget_optimizer)
```

**비용 추정:**

- 후보당 약 10-50회의 LLM 호출
- 부트스트랩된 시연당 약 5-10회의 호출
- 합계: `num_candidates * 30 + max_bootstrapped_demos * 7`회의 호출(대략)

## GeneticOptimizer와 비교하기

### DSPyOptimizer를 사용해야 할 때

✅ **다음과 같은 경우 DSPyOptimizer를 사용하세요:**

- 주석이 달린 고품질 예시가 50개 이상 있는 경우
- 가능한 최고의 지표 정확도가 필요한 경우
- 최적화를 위해 LLM 호출 100-500회를 감당할 수 있는 경우
- 중요한 운영 환경 지표를 최적화하는 경우

### GeneticOptimizer를 사용해야 할 때

✅ **다음과 같은 경우 GeneticOptimizer를 사용하세요:**

- 주석이 달린 데이터가 제한적인 경우(예시 20개 미만)
- 더 빠르고 저렴한 최적화가 필요한 경우
- 초기 프로토타입을 만드는 경우
- 지침만 최적화하는 단순한 방식으로 충분한 경우

### 나란히 비교하기

```python
from ragas.optimizers import GeneticOptimizer, DSPyOptimizer

# Genetic optimizer - simpler, faster, cheaper
genetic_config = InstructionConfig(
    llm=llm,
    optimizer=GeneticOptimizer(
        max_steps=50,  # Evolution steps
        population_size=10,  # Population per generation
    ),
)

# DSPy optimizer - advanced, better results, more expensive
dspy_config = InstructionConfig(
    llm=llm,
    optimizer=DSPyOptimizer(
        num_candidates=10,
        max_bootstrapped_demos=5,
        max_labeled_demos=5,
    ),
)

# Compare results
metric_genetic = Faithfulness(llm=llm)
metric_genetic.optimize_prompts(dataset, genetic_config)

metric_dspy = Faithfulness(llm=llm)
metric_dspy.optimize_prompts(dataset, dspy_config)

# Evaluate on holdout set
test_scores_genetic = metric_genetic.batch_score(test_set)
test_scores_dspy = metric_dspy.batch_score(test_set)
```

**일반적인 결과:**

| 지표 | GeneticOptimizer | DSPyOptimizer | 개선 |
|--------|------------------|---------------|-------------|
| Faithfulness | 0.82 | 0.89 | +8.5% |
| Answer Relevancy | 0.75 | 0.84 | +12% |
| Context Precision | 0.78 | 0.86 | +10% |

## 여러 지표 다루기

같은 방식으로 여러 지표를 최적화합니다.

```python
from ragas.metrics.collections import Faithfulness, AnswerRelevancy, ContextPrecision

metrics = {
    "faithfulness": Faithfulness(llm=llm),
    "answer_relevancy": AnswerRelevancy(llm=llm),
    "context_precision": ContextPrecision(llm=llm),
}

# Optimize each metric
for name, metric in metrics.items():
    print(f"Optimizing {name}...")

    # Load metric-specific dataset
    dataset = load_annotated_dataset(name)

    # Optimize
    metric.optimize_prompts(dataset, dspy_config)

    # Save
    metric.save_prompts(f"optimized_{name}.json")
```

## 문제 해결

### 임포트 오류

`ImportError: DSPy optimizer requires dspy-ai`가 발생하면 다음과 같이 합니다.

```bash
# Install the DSPy extra
uv add "ragas[dspy]"
# or
pip install "ragas[dspy]"
```

### 최적화가 너무 오래 걸림

LLM 호출 횟수를 줄입니다.

```python
fast_optimizer = DSPyOptimizer(
    num_candidates=3,  # Minimum viable
    max_bootstrapped_demos=1,
    max_labeled_demos=3,
)
```

### 결과가 좋지 않음

흔한 원인은 다음과 같습니다.

1. **데이터 부족**: 고품질 주석이 20개 이상 필요합니다
2. **품질이 낮은 주석**: 정답 점수가 정확한지 확인하세요
3. **부적절한 LLM**: 최적화에는 gpt-4o 이상을 사용하세요
4. **잘못된 구성**: 먼저 기본 매개변수를 사용해 보세요

### 메모리 문제

MIPROv2는 큰 데이터셋에서 상당한 메모리를 사용할 수 있습니다.

```python
# Process in smaller batches
from ragas.dataset_schema import SingleMetricAnnotation


def optimize_in_batches(dataset, batch_size=20):
    # Split dataset
    batches = [
        dataset.select(range(i, min(i + batch_size, len(dataset.samples))))
        for i in range(0, len(dataset.samples), batch_size)
    ]

    # Optimize on first batch for speed
    best_batch = batches[0]
    metric.optimize_prompts(best_batch, dspy_config)
```

## 모범 사례

### 데이터 품질

1. **다양한 예시**: 엣지 케이스와 흔한 시나리오를 다루세요
2. **정확한 레이블**: 정답 점수를 다시 확인하세요
3. **충분한 양**: 운영 환경 지표에는 예시 50개 이상이 필요합니다

### 최적화 전략

1. **작게 시작하기**: 먼저 후보 3-5개로 테스트하세요
2. **반복하기**: 필요에 따라 매개변수를 점진적으로 늘리세요
3. **검증하기**: 항상 따로 떼어 둔(holdout) 집합으로 테스트하세요
4. **캐시하기**: 다시 실행하지 않도록 최적화된 프롬프트를 저장하세요

### 운영 환경 배포

```python
# 1. Optimize offline
metric = Faithfulness(llm=optimization_llm)
metric.optimize_prompts(training_dataset, dspy_config)
metric.save_prompts("production_faithfulness.json")

# 2. Load in production
production_metric = Faithfulness(llm=production_llm)
production_metric.load_prompts("production_faithfulness.json")

# 3. Use for evaluation
results = production_metric.batch_score(production_samples)
```

## 함께 보기

- [옵티마이저 API 레퍼런스](https://docs.ragas.io/en/stable/references/optimizers/) - 전체 API 문서입니다
- [지표 사용자 지정](https://docs.ragas.io/en/stable/howtos/metrics/custom-metrics/) - 사용자 지정 지표를 만드는 방법입니다
- [DSPy 문서](https://dspy-docs.vercel.app/) - DSPy에 대해 더 알아봅니다
