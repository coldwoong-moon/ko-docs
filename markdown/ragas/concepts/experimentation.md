<!-- 원문: https://docs.ragas.io/en/stable/concepts/experimentation/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 실험

## 실험이란 무엇인가요?

실험은 가설이나 아이디어를 검증하기 위해 애플리케이션에 의도적으로 가하는 변경입니다. 예를 들어 검색 증강 생성(RAG) 시스템에서는 검색기 모델을 교체해 새 임베딩 모델이 챗봇 응답에 어떤 영향을 주는지 평가할 수 있습니다.

### 좋은 실험의 원칙

1. **측정 가능한 지표 정의하기**: 정확도, 정밀도, 재현율 같은 지표를 사용해 변경의 영향을 정량화하세요.
2. **체계적인 결과 저장**: 쉽게 비교하고 추적할 수 있도록 결과를 정돈된 방식으로 저장하세요.
3. **변경 격리하기**: 구체적인 영향을 파악할 수 있도록 한 번에 하나만 변경하세요. 여러 변경을 동시에 하면 결과가 불분명해질 수 있으므로 피하세요.
4. **반복적인 과정**: 구조화된 접근 방식을 따르세요: *변경하기 → 평가 실행하기 → 결과 관찰하기 →

```mermaid
graph LR
    A[Make a change] --> B[Run evaluations]
    B --> C[Observe results]
    C --> D[Hypothesize next change]
    D --> A
```

## Ragas의 실험

### 실험의 구성 요소

1. **테스트 데이터셋**: 시스템을 평가하는 데 사용하는 데이터입니다.
2. **애플리케이션 엔드포인트**: 테스트 대상인 애플리케이션, 구성 요소, 모델입니다.
3. **지표**: 성능을 평가하는 정량적 척도입니다.

### 실행 과정

1. **설정**: 실험 매개변수를 정의하고 테스트 데이터셋을 불러옵니다.
2. **실행**: 데이터셋의 각 샘플에 대해 애플리케이션을 실행합니다.
3. **평가**: 지표를 적용해 성능을 측정합니다.
4. **저장**: 분석과 비교를 위해 결과를 저장합니다.

## Ragas로 실험 만들기

Ragas는 실험을 만드는 과정을 간소화하는 `@experiment` 데코레이터를 제공합니다. 먼저 직접 해 보는 입문서를 원한다면 [빠른 시작 안내서](../getstarted/quickstart.md)를 참고하세요.

### 기본적인 실험 구조

```python
from ragas import experiment
import asyncio


@experiment()
async def my_experiment(row):
    # Process the input through your system
    response = await asyncio.to_thread(my_system_function, row["input"])

    # Return results for evaluation
    return {
        **row,  # Include original data
        "response": response,
        "experiment_name": "baseline_v1",
        # Add any additional metadata
        "model_version": "gpt-4o",
        "timestamp": datetime.now().isoformat(),
    }
```

### 실험 실행하기

```python
from ragas import Dataset

# Load your test dataset
dataset = Dataset.load(name="test_data", backend="local/csv", root_dir="./data")

# Run the experiment
results = await my_experiment.arun(dataset)
```

### 매개변수화된 실험

여러 구성을 테스트하기 위해 매개변수화된 실험을 만들 수 있습니다.

```python
@experiment()
async def model_comparison_experiment(row, model_name: str, temperature: float):
    # Configure your system with the parameters
    response = await my_system_function(
        row["input"], model=model_name, temperature=temperature
    )

    return {
        **row,
        "response": response,
        "experiment_name": f"{model_name}_temp_{temperature}",
        "model_name": model_name,
        "temperature": temperature,
    }


# Run with different parameters
results_gpt4 = await model_comparison_experiment.arun(
    dataset, model_name="gpt-4o", temperature=0.1
)

results_gpt35 = await model_comparison_experiment.arun(
    dataset, model_name="gpt-3.5-turbo", temperature=0.1
)
```

## 실험 관리 모범 사례

### 1. 일관된 이름 지정

다음을 포함하는 설명적인 이름을 사용하세요.

- 변경된 내용(모델, 프롬프트, 매개변수)
- 버전 번호
- 관련이 있다면 날짜/시간

```python
experiment_name = "gpt4o_v2_prompt_temperature_0.1_20241201"
```

### 2. 결과 저장

실험은 결과를 타임스탬프와 함께 `experiments/` 디렉터리의 CSV 파일로 자동 저장합니다.

```
experiments/
├── 20241201-143022-baseline_v1.csv
├── 20241201-143515-gpt4o_improved_prompt.csv
└── 20241201-144001-comparison.csv
```

### 3. 메타데이터 추적

실험 결과에 관련 메타데이터를 포함하세요.

```python
return {
    **row,
    "response": response,
    "experiment_name": "baseline_v1",
    "git_commit": "a1b2c3d",
    "environment": "staging",
    "model_version": "gpt-4o-2024-08-06",
    "total_tokens": response.usage.total_tokens,
    "response_time_ms": response_time,
}
```

## 고급 실험 패턴

### A/B 테스트

서로 다른 두 접근 방식을 동시에 테스트합니다.

```python
@experiment()
async def ab_test_experiment(row, variant: str):
    if variant == "A":
        response = await system_variant_a(row["input"])
    else:
        response = await system_variant_b(row["input"])

    return {
        **row,
        "response": response,
        "variant": variant,
        "experiment_name": f"ab_test_variant_{variant}",
    }


# Run both variants
results_a = await ab_test_experiment.arun(dataset, variant="A")
results_b = await ab_test_experiment.arun(dataset, variant="B")
```

### 다단계 실험

여러 구성 요소가 있는 복잡한 시스템의 경우:

```python
@experiment()
async def multi_stage_experiment(row):
    # Stage 1: Retrieval
    retrieved_docs = await retriever(row["query"])

    # Stage 2: Generation
    response = await generator(row["query"], retrieved_docs)

    return {
        **row,
        "retrieved_docs": retrieved_docs,
        "response": response,
        "num_docs_retrieved": len(retrieved_docs),
        "experiment_name": "multi_stage_v1",
    }
```

### 실험의 오류 처리

부분 결과를 잃지 않도록 오류를 매끄럽게 처리하세요.

```python
@experiment()
async def robust_experiment(row):
    try:
        response = await my_system_function(row["input"])
        error = None
    except Exception as e:
        response = None
        error = str(e)

    return {
        **row,
        "response": response,
        "error": error,
        "success": error is None,
        "experiment_name": "robust_v1",
    }
```

## 지표와 통합하기

실험은 Ragas 지표와 매끄럽게 함께 동작합니다.

```python
from ragas.metrics import FactualCorrectness


@experiment()
async def evaluated_experiment(row):
    response = await my_system_function(row["input"])

    # Calculate metrics inline
    factual_score = FactualCorrectness().score(
        response=response, reference=row["expected_output"]
    )

    return {
        **row,
        "response": response,
        "factual_correctness": factual_score.value,
        "factual_reason": factual_score.reason,
        "experiment_name": "evaluated_v1",
    }
```

이 통합을 사용하면 실험 결과와 함께 지표 점수를 자동으로 계산하고 저장할 수 있어, 시간에 따른 성능 개선을 쉽게 추적할 수 있습니다.
