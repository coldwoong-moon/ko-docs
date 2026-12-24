<!-- 원문: https://deepeval.com/docs/benchmarks-gsm8k | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GSM8K 벤치마크

**GSM8K** 벤치마크는 전문 문제 출제자가 하나하나 만든 초등학교 수학 문장제 1,319개로 구성됩니다. 이 문제들은 기본 산술 연산(+ − ×÷)을 포함하며 푸는 데 2~8단계가 필요합니다. 이 데이터셋은 여러 단계의 수학적 추론을 수행하는 LLM의 능력을 평가하도록 설계되었습니다. 자세한 내용은 [여기에서 원본 GSM8K 논문을 읽을 수 있습니다](https://arxiv.org/abs/2110.14168).

## 인수

`GSM8K` 벤치마크를 사용할 때 선택적 인수는 **3개**입니다.

- [선택 사항] `n_problems`: 모델 평가에 사용할 문제의 수입니다. 기본적으로 1319(벤치마크의 모든 문제)로 설정됩니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 "샷"의 수입니다. 이 수의 범위는 엄격하게 0-3이며, **기본값은 3으로 설정**됩니다.
- [선택 사항] `enable_cot`: 평가에 CoT 프롬프팅을 사용할지 결정하는 불리언입니다. 기본값은 `True`로 설정됩니다.

!!! info "Info"
    **사고의 사슬(Chain-of-Thought, CoT) 프롬프팅**은 모델이 답에 도달하기까지의 추론 과정을 말로 표현하도록 프롬프트를 주는 접근 방식입니다. CoT는 [여기](https://arxiv.org/abs/2201.11903)에서 더 알아볼 수 있습니다.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 3샷 CoT 프롬프팅을 사용해 `GSM8K`의 문제 10개로 평가합니다.

```python
from deepeval.benchmarks import GSM8K

# Define benchmark with n_problems and shots
benchmark = GSM8K(
    n_problems=10,
    n_shots=3,
    enable_cot=True
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 정확히 올바른 정답 숫자(예: '56')를 내는 수학 문장제의 비율을 구해 계산합니다.

따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## 자주 묻는 질문

??? question "`GSM8K` 벤치마크는 무엇을 측정하나요?"
    `GSM8K`는 **여러 단계의 수학적 추론**을 수행하는 LLM의 능력을 평가합니다. 푸는 데 2~8단계가 필요한 기본 산술 연산이 포함된 초등학교 수학 문장제 1,319개로 구성됩니다.

??? question "`GSM8K`는 기본적으로 몇 개의 문제를 평가하나요?"
    `n_problems` 인수는 사용할 문제의 수를 제어하며 기본값은 `1319`(벤치마크의 모든 문제)입니다. 더 빠르게 평가하려면 `n_problems=10`처럼 값을 낮출 수 있습니다.

??? question "`GSM8K`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지이며 **정확한 일치**를 기반으로 합니다. 즉, 모델이 정확히 올바른 정답 숫자(예: '56')를 내는 수학 문장제의 비율입니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`GSM8K`의 `n_shots` 기본값은 무엇인가요?"
    `n_shots` 인수의 범위는 엄격하게 0-3이며 기본값은 `3`으로 설정됩니다. 더 많은 퓨샷 프롬프트를 사용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성을 높일 수 있습니다.

??? question "`GSM8K`는 사고의 사슬 프롬프팅을 지원하나요?"
    네. `enable_cot` 인수는 CoT 프롬프팅을 사용할지 결정하는 불리언입니다. 기본값은 `True`로 설정되며, 모델이 답하기 전에 추론을 말로 표현하도록 프롬프트를 줍니다.

??? question "사용자 지정 LLM에서 `GSM8K`를 어떻게 실행하나요?"
    모델을 `DeepEvalBaseLLM`으로 감싸고, `GSM8K(n_problems=10, n_shots=3, enable_cot=True)`로 벤치마크를 만든 다음, `benchmark.evaluate(model=mistral_7b)`를 호출하고 `benchmark.overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
