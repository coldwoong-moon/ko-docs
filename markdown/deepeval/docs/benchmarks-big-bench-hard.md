<!-- 원문: https://deepeval.com/docs/benchmarks-big-bench-hard | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BIG-Bench Hard

**BIG-Bench Hard(BBH)** 벤치마크는 이전 언어 모델 평가가 평균적인 인간 평가자를 능가하지 못한 까다로운 BIG-Bench 작업 23개로 구성됩니다. BBH는 퓨샷 프롬프팅 기법과 사고의 사슬(CoT) 프롬프팅 기법을 모두 사용해 모델을 평가합니다. 자세한 내용은 [BIG-Bench Hard GitHub 페이지를 방문](https://github.com/suzgunmirac/BIG-Bench-Hard)하세요.

## 인수

`BigBenchHard` 벤치마크를 사용할 때 선택적 인수는 **3개**입니다.

- [선택 사항] `tasks`: 모델 평가의 주제 영역을 지정하는 작업(`BigBenchHardTask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `BigBenchHardTask` 열거형의 목록은 [여기](#big-bench-hard-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 "샷"의 수입니다. 이 수의 범위는 엄격하게 0-3이며, **기본값은 3으로 설정**됩니다.
- [선택 사항] `enable_cot`: 평가에 CoT 프롬프팅을 사용할지 결정하는 불리언입니다. 기본값은 `True`로 설정됩니다.

!!! info "Info"
    **사고의 사슬(Chain-of-Thought, CoT) 프롬프팅**은 모델이 답에 도달하기까지의 추론 과정을 말로 표현하도록 프롬프트를 주는 접근 방식입니다. 한편 **퓨샷 프롬프팅**은 모델이 예측하기 전에 학습할 수 있는 몇 가지 예제(또는 "샷")를 제공하는 방법입니다. 퓨샷 프롬프팅과 CoT를 함께 사용하면 성능을 크게 높일 수 있습니다. CoT는 [여기](https://arxiv.org/abs/2201.11903)에서 더 알아볼 수 있습니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 3샷 CoT 프롬프팅을 사용해 `BigBenchHard`의 Boolean Expressions와 Causal Judgement로 평가합니다.

```python
from deepeval.benchmarks import BigBenchHard
from deepeval.benchmarks.tasks import BigBenchHardTask

# Define benchmark with specific tasks and shots
benchmark = BigBenchHard(
    tasks=[BigBenchHardTask.BOOLEAN_EXPRESSIONS, BigBenchHardTask.CAUSAL_JUDGEMENT],
    n_shots=3,
    enable_cot=True
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 각 작업의 목표 레이블에 따른 전체 정답 예측의 비율입니다. BIG-Bench Hard에는 **정확한 일치** 채점기를 사용합니다.

BBH의 작업마다 필요한 출력 유형이 다르기 때문에(예: 불리언 표현식 작업의 불리언 값과 산술 작업의 숫자) BBH의 답은 객관식 질문을 사용하는 벤치마크보다 훨씬 다양합니다. 벤치마크 성능을 높이는 데 **CoT** 프롬프팅을 사용하는 것이 매우 유용합니다.

!!! tip "Tip"
    더 많은 퓨샷 예제(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## BIG-Bench Hard 작업

`BigBenchHardTask` 열거형은 BIG-Bench Hard 벤치마크에서 다루는 다양한 작업을 분류합니다.

```python
from deepeval.benchmarks.tasks import BigBenchHardTask

big_tasks = [BigBenchHardTask.BOOLEAN_EXPRESSIONS]
```

다음은 사용할 수 있는 작업의 전체 목록입니다.

- `BOOLEAN_EXPRESSIONS`
- `CAUSAL_JUDGEMENT`
- `DATE_UNDERSTANDING`
- `DISAMBIGUATION_QA`
- `DYCK_LANGUAGES`
- `FORMAL_FALLACIES`
- `GEOMETRIC_SHAPES`
- `HYPERBATON`
- `LOGICAL_DEDUCTION_FIVE_OBJECTS`
- `LOGICAL_DEDUCTION_SEVEN_OBJECTS`
- `LOGICAL_DEDUCTION_THREE_OBJECTS`
- `MOVIE_RECOMMENDATION`
- `MULTISTEP_ARITHMETIC_TWO`
- `NAVIGATE`
- `OBJECT_COUNTING`
- `PENGUINS_IN_A_TABLE`
- `REASONING_ABOUT_COLORED_OBJECTS`
- `RUIN_NAMES`
- `SALIENT_TRANSLATION_ERROR_DETECTION`
- `SNARKS`
- `SPORTS_UNDERSTANDING`
- `TEMPORAL_SEQUENCES`
- `TRACKING_SHUFFLED_OBJECTS_FIVE_OBJECTS`
- `TRACKING_SHUFFLED_OBJECTS_SEVEN_OBJECTS`
- `TRACKING_SHUFFLED_OBJECTS_THREE_OBJECTS`
- `WEB_OF_LIES`
- `WORD_SORTING`

## 자주 묻는 질문

??? question "`BigBenchHard` 벤치마크는 무엇을 측정하나요?"
    BIG-Bench Hard는 이전 언어 모델 평가가 평균적인 인간 평가자를 능가하지 못한 **까다로운** BIG-Bench 작업 **23개**로 구성됩니다. `BigBenchHard`는 퓨샷 프롬프팅 기법과 사고의 사슬(CoT) 프롬프팅 기법을 모두 사용해 모델을 평가합니다.

??? question "`BigBenchHard`로 어떤 작업을 실행할 수 있나요?"
    `tasks` 인수에 `BigBenchHardTask` 열거형의 리스트를 전달할 수 있습니다. 예를 들면 `BOOLEAN_EXPRESSIONS`나 `CAUSAL_JUDGEMENT`입니다. 기본적으로 작업 23개를 모두 평가합니다.

??? question "`BigBenchHard`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지이며, 각 작업의 목표 레이블에 따른 전체 정답 예측의 비율입니다. BBH의 답은 매우 다양하지만(예: 불리언 표현식 작업의 불리언과 산술 작업의 숫자) **정확한 일치** 채점기를 사용합니다. 점수 산정에 대한 자세한 내용은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`BigBenchHard`의 `n_shots` 기본값은 무엇인가요?"
    `n_shots` 인수의 범위는 엄격하게 0-3이며 기본값은 `3`으로 설정됩니다. 더 많은 퓨샷 예제를 사용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성을 높일 수 있습니다.

??? question "`BigBenchHard`는 사고의 사슬 프롬프팅을 지원하나요?"
    네. `enable_cot` 인수는 CoT 프롬프팅을 사용할지 결정하는 불리언이며, 기본값은 `True`로 설정됩니다. CoT 프롬프팅을 사용하면 BBH의 벤치마크 성능을 높이는 데 매우 유용합니다.

??? question "사용자 지정 LLM에서 `BigBenchHard`를 어떻게 실행하나요?"
    모델을 `DeepEvalBaseLLM`으로 감싸고, `BigBenchHard(tasks=[...], n_shots=3, enable_cot=True)`로 벤치마크를 만든 다음, `benchmark.evaluate(model=mistral_7b)`를 호출하고 `benchmark.overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
