<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/language-detection | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 언어 감지

대화 세션 같은 주어진 원본 텍스트 전체에서 사용된 주요 자연어를 감지합니다.

## 개요

**언어 감지** 평가자는 대화 세션의 주요 자연어를 분류합니다. 비중이 절반에 못 미치더라도 실질적인 내용을 가장 많이 담은 언어를 선택한 다음, 고정된 레이블 집합에 매핑합니다.

지원되는 레이블은 `english`, `mandarin_chinese`, `hindi`, `spanish`, `french`, `arabic`, `portuguese`, `russian`, `japanese`, `german`, `korean`, `italian`, `indonesian`, `bengali`, `turkish`와 `mixed`, `other`입니다. `mixed`는 여러 언어가 거의 비슷한 비중으로 쓰이고 어느 것도 뚜렷하게 우세하지 않을 때 적용됩니다. `other`는 지원 목록에 없는 언어가 우세한 경우와 식별 가능한 자연어가 없는 세션에 적용됩니다.

!!! info

    이 평가자는 서술적입니다. 어떤 언어가 주요 언어인지 기록합니다. 그 언어가 올바르거나 예상한 것이었는지, 사용자와 어시스턴트 사이에 일관되었는지는 판단하지 않습니다.

## 지원되는 수준

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 분류할 전체 대화가 스팬에 있을 때 적용합니다. |
| **트레이스** | 예 | 트레이스에 완전한 대화 하나가 있을 때 유용합니다. |
| **세션** | 예 | 의도된 수준입니다. 사용자 턴과 어시스턴트 턴을 하나의 문자열로 전달하세요. |

**관련 스팬 종류:** 사용자와 어시스턴트 사이의 대화를 보존하는 AGENT, CHAIN, LLM 스팬. 도구 호출, 도구 결과, 검색된 텍스트는 입력에서 제외하세요.

## 입력 요구 사항

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `session` | `string` | 시간순으로 된 사용자 턴과 어시스턴트 턴을 읽을 수 있는 텍스트로 나타낸 것. |

양쪽 당사자를 모두 전달하세요. 도구 호출, 도구 결과, 검색된 문서는 제외하세요. 주석 안의 자연어 문장은 포함됩니다. 코드, JSON, 마크업, 고유 명사, 단독 외래어만으로는 언어가 결정되지 않습니다.

## 출력 해석

평가자는 레이블이 하나 있는 `Score`를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"english"`, `"mandarin_chinese"`, `"hindi"`, `"spanish"`, `"french"`, `"arabic"`, `"portuguese"`, `"russian"`, `"japanese"`, `"german"`, `"korean"`, `"italian"`, `"indonesian"`, `"bengali"`, `"turkish"`, `"mixed"` 또는 `"other"` | 세션의 주요 언어 |
| `score` | `None` | 결과는 레이블이며 점수는 없습니다 |
| `explanation` | `string` | 심사자의 추론. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"neutral"` | 점수가 높거나 낮다고 더 좋은 것은 아닙니다 |

`label`을 읽으세요. `score`는 `None`입니다.

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import LanguageDetectionEvaluator

    evaluator = LanguageDetectionEvaluator(
        llm=LLM(provider="openai", model="gpt-6-luna"),
        temperature=0.0,
    )

    scores = evaluator.evaluate({
        "session": (
            "User: My deploy keeps failing with an out-of-memory error.\n"
            "Assistant: Lower the build parallelism or raise the memory limit."
        ),
    })

    print(scores[0])
    # Score(name='language_detection', score=None, label='english', ...)
    ```

## 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import LanguageDetectionEvaluator

    evaluator = LanguageDetectionEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    scores = evaluator.evaluate({
        "session": (
            "User: My deploy keeps failing with an out-of-memory error.\n"
            "Assistant: Lower the build parallelism or raise the memory limit."
        ),
    })
    print(scores[0])
    ```

## 프롬프트 보기와 수정하기

기본 프롬프트는
[분류 평가자 설정](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/LANGUAGE_DETECTION_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 관리합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM, ClassificationEvaluator
    from phoenix.evals.metrics import LanguageDetectionEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = LanguageDetectionEvaluator(llm=llm)

    print(evaluator.prompt_template)

    custom_evaluator = ClassificationEvaluator(
        name="language_detection",
        prompt_template=evaluator.prompt_template,
        llm=llm,
        choices=LanguageDetectionEvaluator.CHOICES,
        direction="neutral",
    )
    ```

## 설정

모델과 제공자 옵션은
[LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

## Phoenix와 함께 사용하기

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## 벤치마크

EVAL_MODEL=gpt-4o로 재정의한 47개 예제의 합성 벤치마크에서 기본 프롬프트는 정확도 0.96, 매크로 정밀도 0.97, 매크로 재현율 0.95, 매크로 F1 0.95를 달성합니다. 범주로 나뉜 예제 집합은 [language_detection.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/language_detection.eval.ts)를 참고하세요.

[candradhipa/Language-Detection](https://huggingface.co/datasets/candradhipa/Language-Detection)에서 표본 추출한 50개 구절(영어, 프랑스어, 스페인어, 힌디어 각 10개, 포르투갈어, 이탈리아어, 러시아어, 아랍어, 튀르키예어, 독일어 각 1개, `other`로 보고되는 스웨덴어, 네덜란드어, 그리스어, 타밀어 각 1개)에서 같은 모델과 프롬프트는 정확도 1.00, 매크로 정밀도 1.00, 매크로 재현율 1.00, 매크로 F1 1.00을 달성합니다. 이 데이터셋에는 표준 중국어가 없습니다. [language_detection_candradhipa.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/language_detection_candradhipa.eval.ts)를 참고하세요.

## API 레퍼런스

- **Python:** [LanguageDetectionEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/en/latest/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript:** [createLanguageDetectionEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
