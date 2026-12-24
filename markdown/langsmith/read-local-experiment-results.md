<!-- 원문: https://docs.langchain.com/langsmith/read-local-experiment-results | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 로컬에서 실험 결과 읽기

[평가](evaluation-concepts.md)를 실행할 때 [LangSmith UI](https://smith.langchain.com)에서 결과를 보는 대신 스크립트에서 프로그램으로 처리하고 싶을 수 있습니다. 다음과 같은 상황에 유용합니다.

- **CI/CD 파이프라인**: 평가 점수가 임계값 아래로 떨어지면 빌드를 실패시키는 품질 게이트를 구현합니다.
- **로컬 디버깅**: API 호출 없이 결과를 살펴보고 분석합니다.
- **사용자 지정 집계**: 직접 작성한 로직으로 지표와 통계를 계산합니다.
- **통합 테스트**: 평가 결과로 병합이나 배포 여부를 결정합니다.

이 안내에서는 [`Client.evaluate()`](https://reference.langchain.com/python/langsmith/client/Client/evaluate)가 반환하는 [`ExperimentResults`](https://reference.langchain.com/python/langsmith/schemas/ExperimentResults) 객체에서 [실험](evaluation-concepts.md#experiment) 결과를 순회하고 처리하는 방법을 보여 줍니다.

!!! note

    이 페이지는 결과를 LangSmith에 업로드하면서 프로그램으로 처리하는 데 초점을 둡니다.

    (빠른 테스트나 검증을 위해) LangSmith에 아무것도 기록하지 **않고** 로컬에서 평가를 실행하려면 `upload_results=False`를 사용하는 [로컬에서 평가 실행하기](local.md)를 참고하세요.

## 평가 결과 순회하기

[`evaluate()`](https://reference.langchain.com/python/langsmith/client/Client/evaluate) 함수는 순회할 수 있는 [`ExperimentResults`](https://reference.langchain.com/python/langsmith/schemas/ExperimentResults) 객체를 반환합니다. `blocking` 매개변수는 결과를 사용할 수 있게 되는 시점을 제어합니다.

- `blocking=False`: 결과가 생성되는 대로 내놓는 이터레이터를 즉시 반환합니다. 평가가 실행되는 동안 실시간으로 결과를 처리할 수 있습니다.
- `blocking=True`(기본값): 모든 평가가 완료될 때까지 블로킹한 뒤 반환합니다. 결과를 순회할 때는 모든 데이터를 이미 사용할 수 있습니다.

두 모드 모두 같은 `ExperimentResults` 타입을 반환합니다. 차이는 함수가 반환하기 전에 완료를 기다리는지 여부입니다. 스트리밍과 실시간 디버깅에는 `blocking=False`를, 전체 데이터셋이 필요한 일괄 처리에는 `blocking=True`를 사용하세요.

다음 예제는 `blocking=False`를 보여 줍니다. 스트리밍되는 결과를 순회하며 리스트에 모은 다음 별도의 반복문에서 처리합니다.

```python
from langsmith import Client
import random

client = Client()

def target(inputs):
    """Your application or LLM chain"""
    return {"output": "MY OUTPUT"}

def evaluator(run, example):
    """Your evaluator function"""
    return {"key": "randomness", "score": random.randint(0, 1)}

# Run evaluation with blocking=False to get an iterator
streamed_results = client.evaluate(
    target,
    data="MY_DATASET_NAME",
    evaluators=[evaluator],
    blocking=False
)

# Collect results as they stream in
aggregated_results = []
for result in streamed_results:
    aggregated_results.append(result)

# Separate loop to avoid logging at the same time as logs from evaluate()
for result in aggregated_results:
    print("Input:", result["run"].inputs)
    print("Output:", result["run"].outputs)
    print("Evaluation Results:", result["evaluation_results"]["results"])
    print("--------------------------------")
```

다음과 같은 출력이 생성됩니다.

```
Input: {'input': 'MY INPUT'}
Output: {'output': 'MY OUTPUT'}
Evaluation Results: [EvaluationResult(key='randomness', score=1, value=None, comment=None, correction=None, evaluator_info={}, feedback_config=None, source_run_id=UUID('7ebb4900-91c0-40b0-bb10-f2f6a451fd3c'), target_run_id=None, extra=None)]
--------------------------------
```

## 결과 구조 이해하기

이터레이터의 각 결과에는 다음이 들어 있습니다.

- `result["run"]`: 대상 함수의 실행.

    - `result["run"].inputs`: [데이터셋](evaluation-concepts.md#datasets) 예제의 입력.
    - `result["run"].outputs`: 대상 함수가 생성한 출력.
    - `result["run"].id`: 이 실행의 고유 ID.

- `result["evaluation_results"]["results"]`: 평가자마다 하나씩 있는 `EvaluationResult` 객체의 리스트.

    - `key`: 지표 이름(평가자의 반환값에서 가져옴).
    - `score`: 숫자 점수(보통 0-1 또는 불리언).
    - `comment`: 선택적 설명 텍스트.
    - `source_run_id`: 평가자 실행의 ID.

- `result["example"]`: 평가된 데이터셋 예제.

    - `result["example"].inputs`: 입력값.
    - `result["example"].outputs`: 참조 출력(있는 경우).

## 예제

### 품질 게이트 구현하기

이 예제는 평가 결과를 사용해 품질 임계값에 따라 CI/CD 빌드를 자동으로 통과시키거나 실패시킵니다. 스크립트는 결과를 순회하며 평균 정확도 점수를 계산하고, 정확도가 85% 아래로 떨어지면 0이 아닌 상태 코드로 종료합니다. 이렇게 하면 품질 기준을 충족하는 코드 변경을 배포할 수 있습니다.

```python
from langsmith import Client
import sys

client = Client()

def my_application(inputs):
    # Your application logic
    return {"response": "..."}

def accuracy_evaluator(run, example):
    # Your evaluation logic
    is_correct = run.outputs["response"] == example.outputs["expected"]
    return {"key": "accuracy", "score": 1 if is_correct else 0}

# Run evaluation
results = client.evaluate(
    my_application,
    data="my_test_dataset",
    evaluators=[accuracy_evaluator],
    blocking=False
)

# Calculate aggregate metrics
total_score = 0
count = 0

for result in results:
    eval_result = result["evaluation_results"]["results"][0]
    total_score += eval_result.score
    count += 1

average_accuracy = total_score / count

print(f"Average accuracy: {average_accuracy:.2%}")

# Fail the build if accuracy is too low
if average_accuracy < 0.85:
    print("❌ Evaluation failed! Accuracy below 85% threshold.")
    sys.exit(1)

print("✅ Evaluation passed!")
```

### blocking=True로 일괄 처리하기

전체 데이터셋이 필요한 작업(백분위수 계산, 점수순 정렬, 요약 보고서 생성 등)을 수행해야 한다면 `blocking=True`를 사용해 모든 평가가 완료될 때까지 기다린 뒤 처리하세요.

```python
# Run evaluation and wait for all results
results = client.evaluate(
    target,
    data=dataset,
    evaluators=[evaluator],
    blocking=True  # Wait for all evaluations to complete
)

# Process all results after evaluation completes
for result in results:
    print("Input:", result["run"].inputs)
    print("Output:", result["run"].outputs)

    # Access individual evaluation results
    for eval_result in result["evaluation_results"]["results"]:
        print(f"  {eval_result.key}: {eval_result.score}")
```

`blocking=True`를 사용하면 모든 평가가 완료된 뒤에만 처리 코드가 실행되므로 출력이 평가 로그와 섞이지 않습니다.

결과를 업로드하지 않고 평가를 실행하는 방법에 대한 자세한 내용은 [로컬에서 평가 실행하기](local.md)를 참고하세요.

## 관련 문서

- [LLM 애플리케이션 평가하기](evaluate-llm-application.md)
- [로컬에서 평가 실행하기](local.md)
- [실험의 성능 지표 가져오기](fetch-perf-metrics-experiment.md)
