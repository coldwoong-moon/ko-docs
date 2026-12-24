<!-- 원문: https://deepeval.com/docs/benchmarks-ifeval | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# IFEval 벤치마크

**IFEval(Instruction-Following Evaluation for Large Language Models)**은 언어 모델의 지시 이행 능력을 평가하는 벤치마크입니다. 형식 준수, 제약 조건 준수, 출력 구조 요구 사항, 특정 지시 유형 등 지시 이행의 다양한 측면을 테스트합니다.

!!! tip "Tip"
    `deepeval`의 `IFEval` 구현은 Google의 [원본 연구 논문](https://arxiv.org/abs/2311.07911)을 기반으로 합니다.

## 인수

`IFEval` 벤치마크를 사용할 때 선택적 인수는 **1개**입니다.

- [선택 사항] `n_problems`: 벤치마크가 평가할 테스트 케이스의 수를 제한합니다. 기본값은 `None`입니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 평가하며, 3샷 학습을 사용해 High School Computer Science와 Astronomy의 성능을 측정합니다.

```python
from deepeval.benchmarks import IFEval

# Define benchmark with 'n_problems'
benchmark = IFEval(n_problems=5)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

## 자주 묻는 질문

??? question "`IFEval` 벤치마크는 무엇을 측정하나요?"
    IFEval은 언어 모델의 지시 이행 능력을 평가합니다. 형식 준수, 제약 조건 준수, 출력 구조 요구 사항, 특정 지시 유형을 비롯한 다양한 측면을 테스트합니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`IFEval` 벤치마크는 어떤 인수를 받나요?"
    선택적 인수는 벤치마크가 평가할 테스트 케이스의 수를 제한하는 `n_problems` 하나입니다. 기본값은 `None`입니다.

??? question "`n_problems` 인수는 어떤 역할을 하나요?"
    `n_problems`는 벤치마크가 평가할 테스트 케이스의 수를 제한합니다. 기본값은 `None`이므로, 더 작은 부분 집합을 평가하려면 정수(예: `5`)로 설정하세요.

??? question "deepeval의 `IFEval` 구현은 어떤 연구를 기반으로 하나요?"
    deepeval의 `IFEval` 구현은 Google의 원본 연구 논문을 기반으로 합니다. [벤치마크 소개](benchmarks-introduction.md)에서 더 읽을 수 있습니다.

??? question "`IFEval`은 `tasks`나 `n_shots` 인수를 지원하나요?"
    아니요. `IFEval`은 선택적 인수로 `n_problems` 하나만 제공합니다. `tasks` 리스트나 `n_shots` 인수는 받지 않습니다.

??? question "`IFEval` 실행 결과는 어떻게 읽나요?"
    `evaluate()`를 호출한 뒤 `overall_score` 어트리뷰트를 읽으면 평가한 지시 이행 테스트 케이스에서 모델이 어떤 성능을 보였는지 확인할 수 있습니다.

??? question "사용자 지정 LLM에서 `IFEval`을 어떻게 실행하나요?"
    벤치마크를 정의한 다음 모델과 함께 `evaluate()`를 호출하고 `overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [LLM 벤치마크하기](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
