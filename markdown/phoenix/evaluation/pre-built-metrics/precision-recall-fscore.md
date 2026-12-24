<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/precision-recall-fscore | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 정밀도 / 재현율 / F-점수

분류 작업의 정밀도, 재현율, F-베타 점수를 계산합니다

## 개요

**PrecisionRecallFScore** 평가자는 예측 레이블을 예상 레이블과 비교하기 위해 정밀도, 재현율, F-베타 점수를 계산합니다. 다양한 평균 전략으로 이진 분류와 다중 클래스 분류를 모두 지원하며, Python과 TypeScript에서 사용할 수 있습니다.

### 사용 시기

다음이 필요할 때 PrecisionRecallFScore 평가자를 사용합니다.

- **분류 성능 평가** - 모델이 올바른 레이블을 얼마나 잘 예측하는지 측정합니다
- **레이블 시퀀스 비교** - 여러 항목 출력의 예측 레이블과 예상 레이블을 비교해 평가합니다
- **이진 분류 지표** - 스팸/정상, 긍정/부정 등의 지표를 계산합니다
- **다중 클래스 평가** - 서로 다른 평균 전략으로 여러 범주에 걸쳐 평가합니다

!!! info

    이 평가자는 표준 분류 지표를 계산하는 코드 기반 평가자입니다. `expected`와 `output`은 모두 레이블(문자열 또는 정수)의 시퀀스여야 합니다. 단일 행의 레이블이 아니라 데이터셋 전체의 시퀀스입니다.

## 지표의 동작 방식

주어진 클래스에 대한 모든 예측은 네 가지 중 하나에 속합니다. **참 양성**(TP, 해당 클래스를 올바르게 예측), **거짓 양성**(FP, 해당 클래스로 예측했지만 아니었음), **거짓 음성**(FN, 해당 클래스였지만 다른 것으로 예측), 참 음성(해당 클래스가 아니고 그렇게 예측하지도 않음)입니다. 정밀도, 재현율, F-베타는 모두 TP, FP, FN으로 구성됩니다.

| 지표 | 공식 | 답하는 질문 |
|--------|---------|---------|
| **정밀도** | `TP / (TP + FP)` | 이 클래스로 예측한 것 중 실제로 맞은 비율은 얼마입니까? |
| **재현율** | `TP / (TP + FN)` | 실제로 이 클래스인 것 중 모델이 찾아낸 비율은 얼마입니까? |
| **F-베타** | `(1 + beta^2) * precision * recall / (beta^2 * precision + recall)` | 정밀도와 재현율의 가중 조화 평균. |

정밀도와 재현율은 서로 상충합니다. 양성 클래스를 더 적극적으로 예측하는 모델은 정밀도를 희생하면서(잘못된 경보가 더 많음) 재현율을 높이는(참 양성을 더 많이 포착) 경향이 있고, 그 반대도 마찬가지입니다. 어느 쪽이 더 중요한지는 모델이 아니라 작업의 특성입니다.

- **스팸 필터링**: 거짓 양성(스팸으로 표시된 실제 이메일)이 보통 거짓 음성(빠져나간 스팸)보다 나쁘므로 정밀도가 더 중요합니다.
- **의료 선별 검사 / 사기 감지**: 거짓 음성(놓친 질병이나 사기 거래)이 보통 거짓 양성(불필요한 후속 조치)보다 나쁘므로 재현율이 더 중요합니다.

**F-베타**(Van Rijsbergen이 도입한 F-척도, [참고 자료](#references) 참고)는 둘을 하나의 숫자로 결합하며, `beta`는 재현율에 정밀도보다 얼마나 더 큰 가중치를 줄지 설정합니다. `beta = 1`(F1, 기본값)은 둘에 같은 가중치를 주고, `beta > 1`(예: F2)은 재현율을, `beta < 1`(예: F0.5)은 정밀도를 우선합니다. 조화 평균이므로 정밀도나 재현율 중 *어느 하나*라도 낮으면 F-베타는 낮게 유지됩니다.

### 평균 전략

정밀도, 재현율, F-베타는 본질적으로 클래스별 지표입니다. 다중 클래스 분류에서 `average`는 클래스별 점수를 하나의 숫자로 결합하는 방식을 제어합니다.

| 전략 | 설명 | 적합한 용도 |
|----------|-------------|----------|
| `macro` | 각 클래스의 지표를 독립적으로 계산한 다음 가중치 없는 평균을 구합니다. | 드문 클래스가 무시되고 있는지 드러낼 때. 얼마나 자주 나타나는지와 관계없이 모든 클래스가 똑같이 반영됩니다. |
| `weighted` | `macro`와 같지만 각 클래스의 지표에 지지도(실제로 나타나는 빈도)로 가중치를 줍니다. | 클래스 빈도가 의미 있고 불균형이 예상될 때 전체 성능을 반영합니다. |
| `micro` | 먼저 모든 클래스의 TP, FP, FN을 합친 다음, 그 합계에서 정밀도/재현율/F-베타를 하나씩 계산합니다. | 하나의 집계 숫자가 필요할 때. 단일 레이블 다중 클래스 문제(예제마다 예측 레이블과 예상 레이블이 정확히 하나씩)에서는 마이크로 정밀도, 재현율, F1이 모두 전체 정확도와 같습니다. |

`macro`와 `weighted`는 먼저 클래스별로 F-베타를 계산한 다음 클래스별 F-베타 값의 평균을 구합니다. 평균 정밀도와 평균 재현율에서 F-베타를 도출하지 않습니다. 이는 [scikit-learn의 `precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html) 의미 체계와 일치하므로([참고 자료](#references) 참고) 결과를 동등한 `sklearn.metrics` 호출과 직접 비교할 수 있습니다.

!!! note

    숫자 레이블이 `{0, 1}`이고 기본 `"macro"` 평균을 사용하며 `positive_label`/`positiveLabel`을 설정하지 않았으면, 평가자는 자동으로 `1`을 양성 클래스로 취급하고 다중 클래스 평균 대신 이진(일대다) 지표를 계산합니다. 기본값이 아닌 `average`를 설정하면 이 자동 감지를 건너뛰므로, 명시적으로 요청한 평균 전략이 데이터의 형태 때문에 조용히 재정의되는 일은 없습니다.

## 지원되는 수준

이 평가자는 특정 추적 수준에 묶여 있지 않습니다. 예측 레이블과 예상 레이블의 목록에서 동작하므로 다음에 유용합니다.

- 모델 예측을 정답 레이블과 비교하기
- 쌍을 이루는 레이블 시퀀스가 있는 모든 수준에서 분류 출력 평가하기
- 실험에서 분류 작업을 일괄 평가하기

## 입력 요구 사항

평가자에는 두 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `expected` | `List[str \| int]` | 예상/실제 레이블의 목록 |
| `output` | `List[str \| int]` | 예측 레이블의 목록 |

두 시퀀스는 길이가 같아야 하며 요소가 하나 이상 있어야 합니다.

### 생성자 인수

=== "Python"

    | 인수 | 타입 | 기본값 | 설명 |
    |----------|------|---------|-------------|
    | `beta` | `float` | `1.0` | 정밀도에 대한 재현율의 가중치(기본값은 F1) |
    | `average` | `str` | `"macro"` | 평균 전략: `"macro"`, `"micro"` 또는 `"weighted"` |
    | `positive_label` | `str \| int` | `None` | 이진 분류에서 양성 클래스를 지정합니다 |
    | `zero_division` | `float` | `0.0` | 지표가 정의되지 않을 때(0/0) 사용할 값 |

## 출력 해석

=== "Python"

    평가자는 `Score` 객체 세 개를 반환합니다.

    | 점수 이름 | 설명 |
    |------------|-------------|
    | `precision` | 예측 양성에 대한 참 양성의 비율 |
    | `recall` | 실제 양성에 대한 참 양성의 비율 |
    | `f1`(또는 `f{beta}`) | 정밀도와 재현율의 조화 평균 |

    모든 점수는 `direction = "maximize"`(높을수록 좋음)이고 `kind = "code"`(코드 기반 평가자)입니다.

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals.metrics import PrecisionRecallFScore

    # Create evaluator with default settings (F1, macro averaging)
    evaluator = PrecisionRecallFScore()

    # Inspect the evaluator's requirements
    print(evaluator.describe())

    # Multi-class evaluation
    eval_input = {
        "expected": ["cat", "dog", "cat", "bird", "dog"],
        "output": ["cat", "cat", "cat", "bird", "dog"]
    }

    scores = evaluator.evaluate(eval_input)
    for score in scores:
        print(f"{score.name}: {score.score:.3f}")
    # precision: 0.889
    # recall: 0.833
    # f1: 0.822
    ```

### 이진 분류

이진 분류에서는 양성 레이블을 지정합니다.

=== "Python"

    ```python
    from phoenix.evals.metrics import PrecisionRecallFScore

    # Binary classification for spam detection
    evaluator = PrecisionRecallFScore(positive_label="spam")

    eval_input = {
        "expected": ["spam", "ham", "spam", "ham", "spam"],
        "output": ["spam", "spam", "ham", "ham", "spam"]
    }

    scores = evaluator.evaluate(eval_input)
    for score in scores:
        print(f"{score.name}: {score.score:.3f}")
    # precision: 0.667  (2 TP / 3 predicted spam)
    # recall: 0.667     (2 TP / 3 actual spam)
    # f1: 0.667
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)

### 실험 실행하기

Phoenix 실험에서 PrecisionRecallFScore 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

!!! note

    PrecisionRecallFScore 평가자는 행별이 아니라 데이터셋 수준(일괄)입니다. `expected`/`output`은 함께 채점하려는 모든 예제에 걸친 전체 레이블 시퀀스입니다. 먼저 모든 행의 예상 레이블과 예측 레이블을 모은 다음 전체 배열에 대해 평가자를 한 번 호출하세요. 행별 실험 평가자로 연결하지 마세요.

## 참고 자료

- Van Rijsbergen, C.J. (1979). *Information Retrieval* (2nd ed.). Butterworth-Heinemann. F-척도와 `beta` 매개변수의 기원입니다.
- [Precision and recall](https://en.wikipedia.org/wiki/Precision_and_recall): 기본 개념과 용어에 대한 Wikipedia 개요입니다.
- [`sklearn.metrics.precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html): scikit-learn의 참조 구현입니다. 여기의 `average` 전략은 같은 의미 체계를 따릅니다.

## API 레퍼런스

- **Python**: [PrecisionRecallFScore](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [분류 지표](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification-metrics)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
