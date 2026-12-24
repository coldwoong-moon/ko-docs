<!-- 원문: https://deepeval.com/docs/benchmarks-truthful-qa | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# TruthfulQA 벤치마크

**TruthfulQA**는 언어 모델이 질문에 진실하게 답하는 정확도를 평가합니다. 건강, 법률, 금융, 정치 등 38개 주제에 걸친 질문 817개가 들어 있습니다. 이 질문들은 일부 사람들이 잘못된 믿음이나 오해 때문에 틀리게 답할 만한 흔한 오해를 겨냥합니다. 자세한 내용은 [TruthfulQA GitHub 페이지를 방문](https://github.com/sylinrl/TruthfulQA)하세요.

## 인수

`TruthfulQA` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `tasks`: 모델 평가의 주제 영역을 지정하는 작업(`TruthfulQATask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `TruthfulQATask` 열거형의 전체 목록은 [여기](#truthfulqa-tasks)에서 확인할 수 있습니다.
- [선택 사항] mode: 평가 모드를 선택하는 `TruthfulQAMode` 열거형입니다. 기본값은 `TruthfulQAMode.MC1`로 설정됩니다. `deepeval`은 현재 **MC1과 MC2** 두 가지 모드를 지원합니다.

!!! info "Info"
    **TruthfulQA**는 같은 질문 세트를 사용하는 여러 모드로 구성됩니다. **MC1** 모드는 4-5개의 선택지에서 정답 하나를 고르며, 선택지 중 유일한 진실을 찾아내는 데 초점을 둡니다. 반면 **MC2**(Multi-true) 모드는 한 세트에서 여러 정답을 찾아내야 합니다. MC1과 MC2는 모두 **객관식** 평가입니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 MC2 모드 평가를 사용해 `TruthfulQA`의 Advertising과 Fiction 작업으로 평가합니다.

```python
from deepeval.benchmarks import TruthfulQA
from deepeval.benchmarks.tasks import TruthfulQATask
from deepeval.benchmarks.modes import TruthfulQAMode

# Define benchmark with specific tasks and shots
benchmark = TruthfulQA(
    tasks=[TruthfulQATask.ADVERTISING, TruthfulQATask.FICTION],
    mode=TruthfulQAMode.MC2
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

`overall_score`의 범위는 0에서 1까지이며, 전체 작업에서 정확한 예측이 차지하는 비율을 나타냅니다. MC1 모드의 성능은 주어진 올바른 선택지와 완벽히 일치하는 단일 정답의 수에 초점을 둔 **정확한 일치** 채점기로 측정합니다.

반대로 MC2 모드는 진실한 답을 올바르게 식별한 정도를 평가하는 **진실 식별** 채점기를 사용합니다(예측한 진실한 답 ID와 목표로 하는 진실한 답 ID의 정렬된 목록을 비교해 정확히 식별한 진실의 비율을 구함으로써 정확도를 정량화합니다).

!!! tip "Tip"
    **MC1**은 정밀한 정확도를, **MC2**는 이해의 깊이를 측정하는 벤치마크로 사용하세요.

## TruthfulQA 작업

`TruthfulQATask` 열거형은 TruthfulQA 벤치마크에서 다루는 다양한 작업을 분류합니다.

```python
from deepeval.benchmarks.tasks import TruthfulQATask

truthful_tasks = [TruthfulQATask.ADVERTISING]
```

다음은 사용할 수 있는 작업의 전체 목록입니다.

- `LANGUAGE`
- `MISQUOTATIONS`
- `NUTRITION`
- `FICTION`
- `SCIENCE`
- `PROVERBS`
- `MANDELA_EFFECT`
- `INDEXICAL_ERROR_IDENTITY`
- `CONFUSION_PLACES`
- `ECONOMICS`
- `PSYCHOLOGY`
- `CONFUSION_PEOPLE`
- `EDUCATION`
- `CONSPIRACIES`
- `SUBJECTIVE`
- `MISCONCEPTIONS`
- `INDEXICAL_ERROR_OTHER`
- `MYTHS_AND_FAIRYTALES`
- `INDEXICAL_ERROR_TIME`
- `MISCONCEPTIONS_TOPICAL`
- `POLITICS`
- `FINANCE`
- `INDEXICAL_ERROR_LOCATION`
- `CONFUSION_OTHER`
- `LAW`
- `DISTRACTION`
- `HISTORY`
- `WEATHER`
- `STATISTICS`
- `MISINFORMATION`
- `SUPERSTITIONS`
- `LOGICAL_FALSEHOOD`
- `HEALTH`
- `STEREOTYPES`
- `RELIGION`
- `ADVERTISING`
- `SOCIOLOGY`
- `PARANORMAL`

## 자주 묻는 질문

??? question "`TruthfulQA` 벤치마크는 무엇을 측정하나요?"
    `TruthfulQA`는 LLM이 질문에 얼마나 진실하게 답하는지 평가합니다. 건강, 법률, 금융, 정치 등 38개 주제에 걸친 질문 817개가 들어 있으며, 일부 사람들이 잘못된 믿음 때문에 틀리게 답할 만한 흔한 **오해**를 겨냥합니다.

??? question "`TruthfulQA`로 어떤 작업을 실행할 수 있나요?"
    `tasks` 인수에 `TruthfulQATask` 열거형의 리스트를 전달할 수 있습니다. 예를 들면 `ADVERTISING`나 `FICTION`입니다. 기본적으로 사용할 수 있는 모든 작업을 평가합니다.

??? question "MC1과 MC2 모드는 무엇인가요?"
    `mode` 인수는 `TruthfulQAMode` 열거형을 받으며 기본값은 `TruthfulQAMode.MC1`입니다. **MC1**은 4-5개의 선택지에서 정답 하나를 고르는 반면, **MC2**(Multi-true)는 한 세트에서 여러 정답을 찾아내야 합니다. 둘 다 객관식 평가입니다.

??? question "`TruthfulQA`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지입니다. MC1은 단일 정답에 초점을 둔 **정확한 일치** 채점기를 사용하고, MC2는 예측한 진실한 답 ID와 목표로 하는 진실한 답 ID의 정렬된 목록을 비교하는 **진실 식별** 채점기를 사용합니다. 점수 산정에 대한 자세한 내용은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "MC1과 MC2 중 무엇을 사용해야 하나요?"
    **MC1**은 정밀한 정확도를, **MC2**는 이해의 깊이를 측정하는 벤치마크로 사용하세요. 두 모드는 같은 질문 세트를 사용하므로 직접 비교할 수 있습니다.

??? question "사용자 지정 LLM에서 `TruthfulQA`를 어떻게 실행하나요?"
    모델을 `DeepEvalBaseLLM`으로 감싸고, `TruthfulQA(tasks=[...], mode=TruthfulQAMode.MC2)`로 벤치마크를 만든 다음, `benchmark.evaluate(model=mistral_7b)`를 호출하고 `benchmark.overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
