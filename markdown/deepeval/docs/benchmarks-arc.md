<!-- 원문: https://deepeval.com/docs/benchmarks-arc | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ARC

**ARC 또는 AI2 Reasoning Challenge**는 언어 모델의 추론 능력을 벤치마크하는 데 사용하는 데이터셋입니다. 이 벤치마크는 3학년부터 9학년까지의 과학 시험에서 가져온 객관식 질문 8,000개로 구성됩니다. 데이터셋에는 *easy*와 *challenge* 두 가지 모드가 있으며, 후자에는 고급 추론이 필요한 더 어려운 질문이 들어 있습니다.

!!! tip "Tip"
    데이터셋과 그 구축 방법을 더 알아보려면 [여기에서 원본 논문을 읽을 수 있습니다](https://arxiv.org/pdf/1803.05457v1).

## 인수

`ARC` 벤치마크를 사용할 때 선택적 인수는 **3개**입니다.

- [선택 사항] `n_problems`: 모델 평가에 사용할 문제의 수입니다. 기본적으로 각 벤치마크 모드에서 사용할 수 있는 모든 문제로 설정됩니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 예제의 수입니다. 기본값은 **5로 설정**되며 **5를 초과할 수 없습니다**.
- [선택 사항] mode: 평가 모드를 선택하는 `ARCMode` 열거형입니다. 기본값은 `ARCMode.EASY`로 설정됩니다. `deepeval`은 현재 **EASY와 CHALLENGE** 두 가지 모드를 지원합니다.

!!! info "Info"
    `EASY`와 `CHALLENGE` 모드 모두 **객관식** 질문으로 구성됩니다. 그러나 `CHALLENGE` 질문이 더 어렵고 더 고급의 추론을 요구합니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 EASY 모드의 `ARC` 문제 100개로 평가합니다.

```python
from deepeval.benchmarks import ARC
from deepeval.benchmarks.modes import ARCMode

# Define benchmark with specific n_problems and n_shots in easy mode
benchmark = ARC(
    n_problems=100,
    n_shots=3,
    mode=ARCMode.EASY
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

`overall_score`의 범위는 0에서 1까지이며, 전체 작업에서 정확한 예측이 차지하는 비율을 나타냅니다. 두 모드의 성능은 모두 정답의 수에 초점을 둔 **정확한 일치** 채점기로 측정합니다.

## 자주 묻는 질문

??? question "`ARC` 벤치마크는 무엇을 측정하나요?"
    ARC(AI2 Reasoning Challenge)는 3학년부터 9학년까지의 과학 시험에서 뽑은 객관식 질문 8,000개를 사용해 LLM의 **추론 능력**을 벤치마크합니다.

??? question "EASY와 CHALLENGE 모드는 무엇인가요?"
    `mode` 인수는 `ARCMode` 열거형을 받으며 기본값은 `ARCMode.EASY`입니다. `EASY`와 `CHALLENGE` 모두 객관식 질문으로 구성되지만, `CHALLENGE` 질문이 더 어렵고 더 고급의 추론을 요구합니다.

??? question "`ARC`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지이며, 전체 작업에서 정확한 예측이 차지하는 비율을 나타냅니다. 두 모드 모두 정답의 수에 초점을 둔 **정확한 일치** 채점기로 측정합니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`ARC`의 `n_shots` 기본값은 무엇인가요?"
    `n_shots` 인수는 기본적으로 `5`로 설정되며 **5를 초과할 수 없습니다**. 퓨샷 학습에 사용하는 예제의 수를 제어합니다.

??? question "`ARC`는 기본적으로 몇 개의 문제를 평가하나요?"
    `n_problems` 인수의 기본값은 각 벤치마크 모드에서 사용할 수 있는 모든 문제입니다. 더 빠르게 평가하려면 `n_problems=100`처럼 값을 낮출 수 있습니다.

??? question "사용자 지정 LLM에서 `ARC`를 어떻게 실행하나요?"
    모델을 `DeepEvalBaseLLM`으로 감싸고, `ARC(n_problems=100, n_shots=3, mode=ARCMode.EASY)`로 벤치마크를 만든 다음, `benchmark.evaluate(model=mistral_7b)`를 호출하고 `benchmark.overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
