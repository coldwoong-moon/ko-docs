<!-- 원문: https://deepeval.com/docs/benchmarks-logi-qa | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LogiQA

**LogiQA**는 정언적 추론과 선언적 추론을 비롯한 다양한 유형의 연역적 추론을 아우르며, LLM의 논리적 추론 능력을 평가하도록 설계된 포괄적인 데이터셋입니다. 각각 독해 지문이 함께 제공되는 객관식 질문 8,678개가 들어 있습니다. 데이터셋과 그 구축 방법을 더 알아보려면 [여기에서 원본 논문을 읽을 수 있습니다](https://arxiv.org/pdf/2007.08124).

!!! info "Info"
    LogiQA는 중국 **국가공무원 시험**에서 공개된 논리 이해 질문을 바탕으로 합니다. 이 질문들은 응시자의 비판적 사고와 문제 해결 능력을 평가하도록 설계되었습니다.

## 인수

`LogiQA` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `tasks`: 모델 평가의 주제 영역을 지정하는 작업(`LogiQATask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `LogiQATask` 열거형의 목록은 [여기](#logiqa-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 예제의 수입니다. 기본값은 **5로 설정**되며 **5를 초과할 수 없습니다**.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델(모든 사용자 지정 LLM을 사용하는 방법을 알아보려면 [여기를 클릭](../guides/guides-using-custom-llms.md)하세요)을 3샷 프롬프팅을 사용해 정언적 추론과 충분조건 추론으로 평가합니다.

```python
from deepeval.benchmarks import LogiQA
from deepeval.benchmarks.tasks import LogiQATask

# Define benchmark with specific tasks and shots
benchmark = LogiQA(
    tasks=[LogiQATask.CATEGORICAL_REASONING, LogiQATask.SUFFICIENT_CONDITIONAL_REASONING],
    n_shots=3
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 정확히 올바른 객관식 답(예: 'A' 또는 ‘C’)을 내는 질문의 비율을 구해 계산합니다.

!!! tip "Tip"
    따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## LogiQA 작업

`LogiQATask` 열거형은 LogiQA 벤치마크에서 다루는 다양한 추론 범주를 분류합니다.

```python
from deepeval.benchmarks.tasks import LogiQATask

math_qa_tasks = [LogiQATask.CATEGORICAL_REASONING]
```

다음은 사용할 수 있는 작업의 전체 목록입니다.

- `CATEGORICAL_REASONING`
- `SUFFICIENT_CONDITIONAL_REASONING`
- `NECESSARY_CONDITIONAL_REASONING`
- `DISJUNCTIVE_REASONING`
- `CONJUNCTIVE_REASONING`

## 자주 묻는 질문

??? question "`LogiQA` 벤치마크는 무엇을 측정하나요?"
    LogiQA는 정언적 추론과 선언적 추론을 비롯한 다양한 유형의 연역적 추론에 걸쳐 LLM의 논리적 추론을 평가합니다. 각각 독해 지문이 함께 제공되는 객관식 질문 8,678개가 들어 있습니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`LogiQA`의 점수는 어떻게 매기나요?"
    점수는 **정확한 일치**를 기반으로 합니다. `overall_score`는 전체 질문 중 모델이 정확히 올바른 객관식 답(예: 'A' 또는 'C')을 내는 질문의 비율입니다. 범위는 0에서 1까지이며, 1은 완벽한 성능을 나타냅니다.

??? question "`LogiQA`의 `n_shots` 기본값은 무엇인가요?"
    기본값은 `5`이며 이를 초과할 수 없습니다. 퓨샷 프롬프팅의 수를 낮추려면 `n_shots` 인수를 사용하세요.

??? question "`LogiQA`로 어떤 추론 작업을 평가할 수 있나요?"
    `tasks` 인수에 `LogiQATask` 열거형의 리스트를 전달합니다. 사용할 수 있는 작업은 `CATEGORICAL_REASONING`, `SUFFICIENT_CONDITIONAL_REASONING`, `NECESSARY_CONDITIONAL_REASONING`, `DISJUNCTIVE_REASONING`, `CONJUNCTIVE_REASONING`입니다. 기본적으로 모든 작업을 평가합니다.

??? question "더 많은 퓨샷 프롬프트를 사용하면 `LogiQA` 점수를 높일 수 있나요?"
    네. `n_shots`로 더 많은 퓨샷 프롬프트를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 `overall_score`를 높일 수 있습니다.

??? question "사용자 지정 LLM에서 `LogiQA`를 어떻게 실행하나요?"
    벤치마크를 정의한 다음 모델과 함께 `evaluate()`를 호출하고 `overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [LLM 벤치마크하기](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
