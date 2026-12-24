<!-- 원문: https://arize.com/docs/phoenix/evaluation/concepts-evals/llm-as-a-judge | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 심사자로서의 LLM(LLM as a judge)

LLM이 수행한 작업은 복잡하고 관련 기준이 다양해 평가하기 어려울 수 있습니다. 규칙 기반 평가나 유사도 지표(예: ROUGE, BLEU) 같은 전통적인 방법은 LLM의 미묘하고 다양한 출력에 적용하면 부족한 경우가 많습니다.

!!! note

    LLM as a Judge는 Phoenix의 두 가지 평가 방법에 모두 적용되는 일반적인 평가 개념입니다. SDK 평가자로 작성하거나 Phoenix에서 서버 평가자로 설정할 수 있습니다.

예를 들어 질문에 대한 AI 어시스턴트의 답변은 다음과 같을 수 있습니다.

* 컨텍스트에 근거하지 않음
* 반복적임, 반복적임, 반복적임
* 문법적으로 틀림
* 지나치게 길고 단어가 과도하게 많은 것이 특징임
* 일관성이 없음

기준의 목록은 끝이 없습니다. 목록이 한정되어 있다고 해도 각 기준을 측정하기는 어렵습니다

이 어려움을 극복하기 위해 "LLM as a Judge" 개념은 LLM을 사용해 다른 LLM의 출력을 평가하며, 사람과 비슷한 평가와 기계의 효율성을 결합합니다.

LLM 심사자는 스팬의 입력과 출력 같은 데이터의 값으로 프롬프트 템플릿의 변수를 채웁니다. 심사 LLM은 렌더링된 프롬프트를 읽고 레이블과 설명을 반환합니다. 평가자의 선택지가 레이블을 점수에 매핑합니다.

[다이어그램: LLM 심사자가 스팬을 주석으로 바꾸는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/llm-judge.html?theme=light&layout=wide&v=94bbdfc50d464464)

예를 들어 내장 correctness 평가자는 `correct`를 1.0에, `incorrect`를 0.0에 매핑합니다. 서버 평가자는 레이블, 점수, 설명을 스팬의 주석으로 저장합니다. SDK 평가자는 이를 `Score`로 반환하며, 같은 주석으로 Phoenix에 기록할 수 있습니다.

Phoenix는 심사자로 **결정 모델**도 지원합니다. 결정 모델은 텍스트를 생성하는 대신 분류 질문에 직접 답하며, 설명 없이 레이블과 레이블별 확률을 반환합니다. [심사자로서의 결정 모델](decision-models-as-a-judge.md)을 참고하세요.

## 동작 방식

다음은 LLM을 심사자로 사용하는 단계별 과정입니다.

1. **평가 기준 정하기**

    먼저 충실도, 유해성, 정확도 또는 다른 특성 중 무엇을 평가할지 정합니다. 평가할 수 있는 항목의 예는 [미리 만들어진 평가자](../pre-built-metrics.md)를 참고하세요.

2. **평가 프롬프트 작성하기**

    평가를 이끌 프롬프트 템플릿을 작성합니다. 이 템플릿은 출력을 효과적으로 평가하기 위해 원래 프롬프트와 LLM의 응답 양쪽에서 어떤 변수가 필요한지 명확히 정의해야 합니다.

3. **평가 LLM 선택하기**

    사용 가능한 옵션 중에서 특정 평가를 수행하기에 가장 알맞은 LLM을 선택합니다.

4. **평가를 생성하고 결과 보기**

    데이터 전체에 평가를 실행합니다. 이 과정으로 수동 주석 없이도 포괄적으로 테스트할 수 있어 빠르게 반복하며 LLM의 프롬프트를 다듬을 수 있습니다.

LLM을 심사자로 사용하면 평가 과정의 확장성과 효율성이 크게 높아집니다. 이 방법을 사용하면 사람의 주석 없이도 선별한 데이터에 대해 수천 건의 평가를 실행할 수 있습니다.

이 기능은 LLM의 프롬프트를 다듬는 반복 과정을 빠르게 할 뿐만 아니라, 자신 있게 모델을 프로덕션에 배포할 수 있게 해 줍니다.

## Phoenix에서 LLM as a Judge 사용하기

- **[SDK 평가](../how-to-evals/custom-llm-evaluators.md)**

    Python이나 TypeScript로 사용자 지정 LLM 평가자를 작성합니다. 모델 선택과 프롬프트 설정은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)도 참고하세요.

- **[서버 평가자](../server-evals/llm-evaluators.md)**

    Phoenix UI에서 LLM 평가자를 설정합니다. 로컬 코드나 API 키 설정이 필요하지 않습니다.

## 다음 단계

- [LLM 평가자](../server-evals/llm-evaluators.md): Phoenix에서 LLM 심사자를 만듭니다.
- [LLM 심사자 작성하기](../how-to-evals/custom-llm-evaluators.md): 코드로 LLM 심사자를 작성합니다.
