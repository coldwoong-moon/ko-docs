<!-- 원문: https://deepeval.com/docs/benchmarks-winogrande | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Winogrande

**Winogrande**는 상식 추론을 위한 원본 WinoGrad Schema Challenge(WSC) 벤치마크에서 영감을 받은, 양자택일 문제 44K개로 구성된 데이터셋입니다. 규모와 난이도를 모두 높이도록 조정되었습니다.

!!! info "Info"
    WinoGrande의 구축 방법은 [여기](https://arxiv.org/pdf/1907.10641)에서 더 알아보세요.

## 인수

`Winogrande` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `n_problems`: 모델 평가에 사용할 문제의 수입니다. 기본적으로 1267(모든 문제)로 설정됩니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 예제의 수입니다. 기본값은 **5로 설정**되며 **5를 초과할 수 없습니다**.

## 사용법

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 3샷 CoT 프롬프팅을 사용해 `Winogrande`의 문제 10개로 평가합니다.

```python
from deepeval.benchmarks import Winogrande

# Define benchmark with n_problems and shots
benchmark = Winogrande(
    n_problems=10,
    n_shots=3,
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 정확히 올바른 답(즉, 'A' 또는 'B')을 내는 질문의 비율을 구해 계산합니다.

!!! tip "Tip"
    따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## 자주 묻는 질문

??? question "`Winogrande` 벤치마크는 무엇을 측정하나요?"
    Winogrande는 원본 WinoGrad Schema Challenge에서 영감을 받았지만 규모와 난이도를 모두 높이도록 조정된 양자택일 문제 44K개로 상식 추론을 측정합니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`Winogrande`의 점수는 어떻게 매기나요?"
    점수는 **정확한 일치**를 기반으로 합니다. `overall_score`는 전체 질문 중 모델이 정확히 올바른 답(즉, 'A' 또는 'B')을 내는 질문의 비율입니다. 범위는 0에서 1까지이며, 1은 완벽한 성능을 나타냅니다.

??? question "`Winogrande`의 `n_shots` 기본값은 무엇인가요?"
    기본값은 `5`이며 이를 초과할 수 없습니다. 더 많은 퓨샷 프롬프트를 사용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성과 전체 점수를 높일 수 있습니다.

??? question "`Winogrande`는 기본적으로 몇 개의 문제를 평가하나요?"
    기본적으로 `n_problems`는 1267으로 설정되어 모든 문제를 평가합니다. 더 적은 문제를 평가하려면 `n_problems`에 더 작은 값을 전달하면 됩니다.

??? question "`Winogrande` 벤치마크는 어떤 인수를 받나요?"
    선택적 인수는 `n_problems`(평가할 문제의 수)와 `n_shots`(퓨샷 학습에 사용할 예제의 수) 2개입니다.

??? question "사용자 지정 LLM에서 `Winogrande`를 어떻게 실행하나요?"
    벤치마크를 정의한 다음 모델과 함께 `evaluate()`를 호출하고 `overall_score`를 읽습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [LLM 벤치마크하기](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
