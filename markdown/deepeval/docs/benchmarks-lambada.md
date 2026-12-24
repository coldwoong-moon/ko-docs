<!-- 원문: https://deepeval.com/docs/benchmarks-lambada | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LAMBADA

**LAMBADA**(*LAnguage Modeling Broadened to Account for Discourse Aspects*)는 맥락을 파악하고 담화를 이해하는 LLM의 능력을 평가합니다. 이 데이터셋에는 BooksCorpus에서 가져온 지문 10,000개가 들어 있으며, 각 지문은 LLM이 문장의 마지막 단어를 예측할 것을 요구합니다. 데이터셋을 더 자세히 살펴보려면 [원본 LAMBADA 논문](https://arxiv.org/abs/1606.06031)을 확인하세요.

!!! tip "Tip"
    `LAMBADA` 데이터셋은 사람이 앞선 맥락 없이는 마지막 문장의 마지막 단어를 예측할 수 없도록 특별히 설계되어, 모델의 **폭넓은 이해력**을 평가하는 효과적인 벤치마크입니다.

## 인수

`LAMBADA` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `n_problems`: 모델 평가에 사용할 문제의 수입니다. 기본적으로 5153(모든 문제)로 설정됩니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 예제의 수입니다. 기본값은 **5로 설정**되며 **5를 초과할 수 없습니다**.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 3샷 CoT 프롬프팅을 사용해 `LAMBADA`의 문제 10개로 평가합니다.

```python
from deepeval.benchmarks import LAMBADA

# Define benchmark with n_problems and shots
benchmark = LAMBADA(
    n_problems=10,
    n_shots=3,
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 **정확히 올바른 목표 단어**를 예측하는 질문의 비율을 구해 계산합니다.

!!! tip "Tip"
    따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## 자주 묻는 질문

??? question "`LAMBADA` 벤치마크는 무엇을 측정하나요?"
    LAMBADA는 맥락을 파악하고 담화를 이해하는 LLM의 능력을 평가합니다. BooksCorpus에서 가져온 지문 10,000개가 들어 있으며, 각 지문은 모델이 문장의 마지막 단어를 예측할 것을 요구합니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`LAMBADA`의 점수는 어떻게 매기나요?"
    점수는 **정확한 일치**를 기반으로 합니다. `overall_score`는 전체 질문 중 모델이 정확히 올바른 목표 단어를 예측하는 질문의 비율입니다. 범위는 0에서 1까지이며, 1은 완벽한 성능을 나타냅니다.

??? question "`LAMBADA`의 `n_shots` 기본값은 무엇인가요?"
    기본값은 `5`이며 이를 초과할 수 없습니다. 퓨샷 프롬프팅의 수를 낮추려면 `n_shots` 인수를 사용하세요.

??? question "`LAMBADA`는 기본적으로 몇 개의 문제를 평가하나요?"
    기본적으로 `n_problems`는 5153으로 설정되어 모든 문제를 평가합니다. 더 적은 문제를 평가하려면 `n_problems`에 더 작은 값을 전달하면 됩니다.

??? question "`LAMBADA`가 좋은 이해력 벤치마크로 여겨지는 이유는 무엇인가요?"
    이 데이터셋은 사람이 앞선 맥락 없이는 마지막 문장의 마지막 단어를 예측할 수 없도록 특별히 설계되어, 모델의 **폭넓은 이해력**을 평가하는 효과적인 벤치마크입니다.

??? question "사용자 지정 LLM에서 `LAMBADA`를 어떻게 실행하나요?"
    벤치마크를 정의한 다음 모델과 함께 `evaluate()`를 호출하고 `overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [LLM 벤치마크하기](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
