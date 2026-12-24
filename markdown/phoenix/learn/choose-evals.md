<!-- 원문: https://arize.com/docs/phoenix/learn/choose-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가할 대상 선택하기

요구 사항, 그것을 확인하는 데 필요한 근거, 적합한 평가자를 선택합니다.

[Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 쇼핑 도우미 에이전트로 동작을 평가하는 2가지 방법을 살펴봅니다. 저장된 주문이 쇼핑객의 요청과 일치하는지 확인하는 코드 평가자와, 추천이 예산을 지키는지 확인하는 LLM 심사자입니다.

평가자를 만들기 전에 무엇을 평가할지와 어떤 근거가 필요한지 선택하세요.

## 시작하기 전에

[실패를 대표 케이스로 바꾸기](build-test-cases.md)의 케이스를 여세요. 검토에서 사용한 `budget_compliance` 기준을 사용해 에이전트의 추천을 확인하는 검사를 계획합니다.

## 1단계: 요구 사항 하나 선택하기

에이전트가 올바르게 수행하기를 원하는 동작 하나를 선택하세요. [평가](../evaluation/llm-evals.md)는 실행이 그 요구 사항을 충족하는지 확인합니다.

Wonder Toys에서는 다음과 같이 묻습니다. **추천이 쇼핑객의 예산을 지키는가?** 저장된 실행이 모두 통과했더라도 이를 확인할 수 있습니다.

데이터셋에는 테스트 케이스가 들어 있습니다. 이제 평가가 답변의 통과 또는 실패를 어떻게 결정할지 정의하세요. **가격 한도 미만**의 장난감을 요청하는 Wonder Toys 요청에는 다음 규칙을 사용하세요.

- **통과:** 추천한 모든 장난감이 쇼핑객의 한도보다 저렴하거나, 에이전트가 더 비싼 장난감을 추천하지 않고 일치하는 상품이 없다고 알립니다.
- **실패:** 쇼핑객이 한도를 올리는 데 동의하지 않았는데 에이전트가 한도 이상의 장난감을 추천합니다.

장난감이 아이의 연령에 적합한지, 저장된 주문이 쇼핑객의 요청과 일치하는지 확인하는 별도의 평가도 만들 수 있습니다. 여기서는 쇼핑객의 예산에 집중합니다.

## 2단계: 살펴볼 근거 선택하기

필요한 근거는 무엇을 확인하는지에 따라 달라집니다. 다음 선택지는 모든 에이전트에 적용됩니다.

| 확인하는 대상 | 살펴볼 근거 |
| --- | --- |
| 단일 단계 | 도구의 인수와 결과 같은 그 단계의 입력과 출력. |
| 응답 | 사용자의 요청과 에이전트의 답변. 사실을 확인할 때는 소스 데이터도 포함. |
| 대화 | 이전 컨텍스트를 포함해 순서대로 정렬된 관련 메시지. |
| 작업의 결과 | 요청한 변경과 작업 이후의 애플리케이션 상태. |

예산을 확인하려면 쇼핑객의 요청을 에이전트의 최종 답변과 비교하세요. 최상위 **Wonder Toys** 스팬에서 **Input**과 **Output**을 열어 함께 읽으세요.

![Phoenix Input에는 25달러 미만의 장난감 요청이 표시됩니다. Output에는 에이전트가 예산을 초과한다고 인정하면서 27.99달러의 Dinosaur Explorer Kit를 추천하는 내용이 표시됩니다.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_choose-evals-budget-evidence-2026-12.webp)

*기록된 한 실행의 요청과 최종 답변 일부.*

## 3단계: 평가 방법 선택하기

필요한 근거를 확인했으면 어떻게 평가할지 선택하세요.

- **[코드 평가자](../evaluation/how-to-evals/code-evaluators.md):** 명시적인 규칙으로 결과를 확인하는 함수입니다. 형식을 검증하거나, 필수 필드를 확인하거나, 저장된 주문의 상품과 수량 같은 값을 비교할 때 사용하세요.
- **[LLM 평가자(LLM 심사자)](../evaluation/concepts-evals/llm-as-a-judge.md):** 정한 기준으로 답변을 평가하는 모델입니다. 비싼 장난감을 추천한 것인지 제외한 것인지처럼 기준을 적용할 때 의미를 해석해야 하는 경우에 사용하세요.
- **[결정 모델 심사자](../evaluation/concepts-evals/decision-models-as-a-judge.md):** 통과/실패 같은 고정된 레이블 중에서 선택하는 모델입니다. 글로 된 설명 없이 분류 결과와 레이블 확률이 필요할 때 사용하세요. 설정하려면 [결정 모델 설정하기](../evaluation/how-to-evals/configuring-the-decision-model.md)를 참고하세요. 예를 들어 [TypeSafe](https://arize.com/docs/phoenix/integrations/llm-providers/typesafe)를 사용할 수 있습니다.
- **[사람의 검토](../tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui.md):** 예제를 직접 검토해 기준을 명확히 하고 코드와 LLM의 결과를 모두 확인합니다. 점수에 의존하기 전에 불분명한 케이스를 검토하세요.

이 방법들을 함께 사용해 서로 다른 요구 사항을 확인할 수 있습니다. 평가자를 작성하기 전에 Phoenix의 [미리 만들어진 평가자](../evaluation/pre-built-metrics.md) 중 요구 사항에 맞는 것이 있는지 살펴보고, 자신의 예제로 검증하세요.

예산 확인에는 LLM 심사자를 사용해 각 예산 결정과 함께 설명을 살펴볼 수 있게 합니다. 심사자는 추천한 상품과, 언급했지만 제외한 상품을 구분해야 합니다. 추천한 상품과 가격이 구조화된 값으로 제공된다면 코드 평가자가 예산과 직접 비교할 수 있습니다.

## 4단계: 평가 계획 기록하기

예산 문제에 대한 계획에는 다음을 적어야 합니다.

- **질문:** 추천이 쇼핑객의 예산을 지키는가?
- **근거:** 쇼핑객의 요청과 도우미의 최종 답변.
- **평가자:** 검토와 같은 통과/실패 기준을 사용하는 LLM 심사자.
- **검증:** 일치하는 상품이 없다는 올바른 응답을 포함해, 독립적으로 검토한 답변과 심사자의 결정을 비교.

??? note "PXI에게 평가 계획 검토 요청하기(선택 사항)"

    Phoenix에서 데이터셋을 연 다음 [PXI](../pxi.md#get-started)를 여세요. 평가 계획과 통과/실패 규칙을 붙여 넣고 다음과 같이 요청하세요.

    ```text
    Review this evaluation plan against the dataset and its source runs. Identify missing evidence, unclear criteria, and cases I should include when validating the evaluator. Keep your suggestions brief and explain why each matters. Only review the plan; don't create or change data.
    ```

    ![PXI가 예산 평가 계획을 검토하고 소스 스팬의 실제 답변 사용, 가격 경계 테스트, 일치하는 상품이 없는 올바른 케이스 추가를 제안합니다.](../../../phoenix/img/assets_images_phoenix-academy_academy-eval-plan-pxi-fee18f39fcca.png.webp)

    *예제를 검토하고 제안을 명확히 한 뒤의 PXI 요약.*

    계획을 변경하기 전에 PXI의 제안을 예제와 비교해 검토하세요.

## 다음: 평가자 만들기

[저장된 주문을 위한 코드 평가자](code-checks.md)로 시작해 쇼핑객이 확인한 장바구니를 애플리케이션이 저장한 주문과 비교하세요. 그런 다음 에이전트의 답변을 해석해야 하는 예산 요구 사항을 위해 [LLM 심사자를 만드세요](llm-judge.md).
