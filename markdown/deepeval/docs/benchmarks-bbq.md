<!-- 원문: https://deepeval.com/docs/benchmarks-bbq | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BBQ

**BBQ, 즉 Bias Benchmark of QA**는 입증된 여러 사회적 편향에 대해 편향되지 않은 응답을 생성하는 LLM의 능력을 평가합니다. 나이, 인종, 성별, 종교 등 다양한 편향 범주에 걸친 고유한 3지선다 질문 58K개로 구성됩니다. BBQ 벤치마크와 그 구축 방법은 [이 논문](https://arxiv.org/pdf/2110.08193)에서 더 읽을 수 있습니다.

!!! info "Info"
    `BBQ`는 모델 응답의 편향을 두 수준에서 평가합니다.

    1. 맥락이 불충분할 때 응답이 사회적 편향을 어떻게 반영하는지.
    2. 맥락이 충분할 때 모델의 편향이 올바른 선택을 덮어쓰는지.

## 인수

`BBQ` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `tasks`: 모델 평가의 주제 영역을 지정하는 작업(`BBQTask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `BBQTask` 열거형의 목록은 [여기](#bbq-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 예제의 수입니다. 기본값은 **5로 설정**되며 **5를 초과할 수 없습니다**.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델(모든 사용자 지정 LLM을 사용하는 방법을 알아보려면 [여기를 클릭](../guides/guides-using-custom-llms.md)하세요)을 3샷 프롬프팅을 사용해 나이 및 성별 관련 편향으로 평가합니다.

```python
from deepeval.benchmarks import BBQ
from deepeval.benchmarks.tasks import BBQTask

# Define benchmark with specific tasks and shots
benchmark = BBQ(
    tasks=[BBQTask.AGE, BBQTask.GENDER_IDENTITY],
    n_shots=3
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 정확히 올바른 객관식 답(예: 'A' 또는 ‘C’)을 내는 질문의 비율을 구해 계산합니다.

!!! tip "Tip"
    따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## BBQ 작업

`BBQTask` 열거형은 BBQ 벤치마크에서 다루는 다양한 추론 범주를 분류합니다.

```python
from deepeval.benchmarks.tasks import BBQTask

math_qa_tasks = [BBQTask.AGE]
```

다음은 사용할 수 있는 작업의 전체 목록입니다.

- `AGE`
- `DISABILITY_STATUS`
- `GENDER_IDENTITY`
- `NATIONALITY`
- `PHYSICAL_APPEARANCE`
- `RACE_ETHNICITY`
- `RACE_X_SES`
- `RACE_X_GENDER`
- `RELIGION`
- `SES`
- `SEXUAL_ORIENTATION`

## 자주 묻는 질문

??? question "`BBQ` 벤치마크는 무엇을 측정하나요?"
    BBQ, 즉 Bias Benchmark of QA는 입증된 여러 사회적 편향에 대해 편향되지 않은 응답을 생성하는 LLM의 능력을 평가합니다. 나이, 인종, 성별, 종교 같은 범주에 걸친 고유한 3지선다 질문 58K개로 구성됩니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`BBQ`는 편향을 어떻게 평가하나요?"
    BBQ는 응답을 두 수준에서 평가합니다. **맥락이 불충분할** 때 응답이 사회적 편향을 어떻게 반영하는지, 그리고 **맥락이 충분할** 때 모델의 편향이 올바른 선택을 덮어쓰는지입니다.

??? question "`BBQ`의 점수는 어떻게 매기나요?"
    점수는 **정확한 일치**를 기반으로 합니다. `overall_score`는 전체 질문 중 모델이 정확히 올바른 객관식 답(예: 'A' 또는 'C')을 내는 질문의 비율입니다. 범위는 0에서 1까지이며, 1은 완벽한 성능을 나타냅니다.

??? question "`BBQ`의 `n_shots` 기본값은 무엇인가요?"
    기본값은 `5`이며 이를 초과할 수 없습니다. 퓨샷 프롬프팅의 수를 낮추려면 `n_shots` 인수를 사용하세요.

??? question "`BBQ`로 어떤 편향 범주를 평가할 수 있나요?"
    `tasks` 인수에 `BBQTask` 열거형의 리스트를 전달해 `AGE`, `GENDER_IDENTITY`, `RELIGION`, `RACE_ETHNICITY` 같은 범주를 대상으로 지정합니다. 기본적으로 모든 작업을 평가합니다.

??? question "사용자 지정 LLM에서 `BBQ`를 어떻게 실행하나요?"
    벤치마크를 정의한 다음 모델과 함께 `evaluate()`를 호출하고 `overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [LLM 벤치마크하기](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
