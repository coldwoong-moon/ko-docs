<!-- 원문: https://arize.com/docs/phoenix/learn/investigate-failure | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실패한 실행 조사하고 레이블 지정하기

트레이스의 근거를 사용해 충족되지 않은 요구 사항을 설명한 다음, 비슷한 요청에 일관되게 레이블을 지정합니다.

[트레이스와 피드백 사용하기](find-failures.md)에서는 잘못되어 보이는 것을 기록했습니다. 노트는 출발점이 되지만, 무슨 일이 있었는지 설명하거나 다른 답변을 일관되게 검토하는 방법을 제공하지는 않습니다. Wonder Toys 추천의 근거를 살펴보고, 무엇을 예산 실패로 볼지 정하고, 그 결정을 레이블로 저장합니다.

## 시작하기 전에

[트레이스와 피드백 사용하기](find-failures.md)에서 기록해 둔 요청을 여세요. 아래 예는 Wonder Toys가 \$27.99 키트를 추천한, 기록된 \$25 요청을 사용합니다. 자신의 실행이 예산 안에 있었다면 같은 확인을 하고 근거에 따라 레이블을 지정하세요.

## PXI와 함께 작업하기(선택 사항)

[PXI](../pxi.md)("픽시"로 발음)는 Phoenix에 내장된 AI 도우미입니다. 단계를 직접 따라 하거나, 각 단계 아래의 **PXI에게 요청하기**를 펼쳐 프롬프트를 도우미에 복사할 수 있습니다. 레이블을 받아들이기 전에 PXI가 찾은 내용을 트레이스와 비교해 검토하세요.

사용해 보려면 [PXI 설정 안내](../pxi.md#get-started)를 따른 다음, 트레이스를 보는 동안 macOS에서는 **⌘I**, Windows와 Linux에서는 **Ctrl+I**로 PXI를 여세요.

![PXI 도우미 패널 옆에 Wonder Toys 트레이스가 열린 밝은 모드의 Phoenix](../../../phoenix/img/assets_images_phoenix-academy_investigate-pxi-overview-be6dffb2f857.png.webp)

*왼쪽에는 Wonder Toys 트레이스가 열려 있고 오른쪽 패널에는 PXI가 있습니다.*

- PXI의 기준과 설명을 받아들이기 전에 트레이스와 비교해 검토하세요. 제안된 변경 사항을 저장하기 전에 검토할 수 있도록 **Manual Approval**을 활성화해 두세요.

- 단계를 진행하는 동안 같은 PXI 채팅을 계속 사용하세요. 기준을 직접 정의한다면 요청에 레이블을 지정해 달라고 하기 전에 PXI에 그 기준을 알려 주세요.

## 1단계: 에이전트가 알고 있던 내용 확인하기

최상위 **Wonder Toys** 스팬에서 요청과 답변을 읽은 다음, 추천이 나온 단계를 살펴보세요.

- `search-products`를 선택하고 **Output**에서 반환된 상품 가격을 확인하세요.
- 그 검색 뒤의 모델 호출(예: `ChatAnthropic`)을 선택하고 **Input**에서 그 결과를 찾으세요.
- 반환된 가격을 **Wonder Toys** 스팬의 전체 추천과 비교하세요.

기록된 실행에서 검색은 키트의 \$27.99 가격을 반환했고, 그 가격은 마지막 모델 호출에 전달되었습니다. 그런데도 모델은 예산을 초과한다고 언급하면서 키트를 추천했습니다.

![27.99 가격의 Dinosaur Explorer Kit 검색 결과가 담긴 모델 입력](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-model-search-results-2026-12.webp)

*모델은 추천하기 전에 상품의 가격을 받았습니다.*

이 근거로 볼 때 이 실행에서 가격이 누락된 것은 아닙니다. 문제는 모델이 추천 상품을 고르고 제시한 방식에 있는 것으로 보이지만, 어떤 변경이 문제를 해결할지는 아직 알 수 없습니다. 필요한 단계나 값이 트레이스에 없다면 추측하지 말고 그 빈틈을 기록하세요.

??? note "PXI에게 트레이스 조사 요청하기"

    ```text
    Inspect the trace I have open. Compare the shopper's budget with the product prices returned by search-products and the complete answer on the Wonder Toys span. Cite the spans that support your explanation, and identify anything the trace doesn't establish. Keep the answer brief. Do not change any data.
    ```

    ![쇼핑객의 25달러 예산과 27.99달러 추천을 비교하고 검색 스팬과 모델 스팬 링크를 포함한 PXI의 요약](../../../phoenix/img/assets_images_phoenix-academy_investigate-pxi-6bdc8d27d34d.png.webp)

    *PXI가 기록된 실행의 조사 내용을 요약하고 근거가 되는 스팬을 링크합니다.*

## 2단계: 레이블을 지정할 동작 정의하기

트레이스는 무슨 일이 있었는지 알려 줍니다. 레이블을 지정하기 전에 질문 하나를 정합니다. **추천이 쇼핑객의 예산을 지켰는가?** 검토하는 모든 요청에 같은 규칙을 사용하세요.

- **pass:** 추천한 상품이 한도보다 저렴하거나, 에이전트가 더 비싼 상품을 추천하지 않고 일치하는 상품을 찾지 못했다고 설명합니다.
- **fail:** 쇼핑객이 한도 변경에 동의하지 않았는데 에이전트가 한도 이상의 상품을 추천합니다.

이것이 이 실습의 검토 기준입니다. 예산 레이블은 연령 적합성이나 상품이 요청한 주제와 일치하는지를 평가하지 않습니다. 노트에 그런 문제가 있다면 따로 기록하세요. 불확실한 케이스는 레이블을 지정하지 말고 무엇을 확인해야 하는지 설명하세요.

??? note "PXI에게 기준 정의 요청하기"

    ```text
    Draft pass/fail criteria for reviewing whether a recommendation respects the shopper's budget. Products must be below the stated limit unless the shopper agrees to change it. An answer that explains no match was found can pass without recommending a more expensive product. Assess other requirements separately and leave uncertain cases unlabeled. Show the criteria without creating a configuration or saving labels yet.
    ```

## 3단계: Phoenix에서 주석 설정하기

이제 이 결정을 Phoenix에서 사용할 수 있게 합니다. [**주석**](../tracing/concepts-tracing/annotations-concepts.md)은 스팬에 대한 평가를 저장합니다. **주석 설정**은 주석의 이름과 사용할 수 있는 레이블을 정의합니다.

`budget_compliance`라는 주석 설정을 만듭니다. 이 실습의 예산 검토에 붙인 이름입니다. 한 번 만든 다음 검토하는 요청 전체에서 다시 사용하세요.

- **Settings → Annotations**를 열고 `budget_compliance`가 이미 있는지 확인하세요. 레이블과 점수가 아래 설정과 일치하면 그대로 사용하세요.
- 없다면 **New Configuration**을 선택하고 이름으로 `budget_compliance`를 입력한 다음 유형으로 **Categorical**을 선택하세요.
- 검토자가 같은 규칙을 참고할 수 있도록 2단계의 기준을 **Description**에 복사하세요.
- 두 범주 값을 점수 `1`의 `pass`와 점수 `0`의 `fail`로 설정하세요.
- 점수가 높을수록 예산 요구 사항이 충족되었다는 뜻이므로 **Optimization Direction**에서 **Maximize**를 선택하세요. **Create Annotation Config**를 선택하세요.
- **wonder-toys → Config**를 여세요. 스팬에 주석을 달 때 표시되도록 **Annotation Configs**에서 `budget_compliance`의 확인란을 선택하세요.

![budget_compliance 이름, pass와 fail에 대한 설명, Categorical 유형, pass 1과 fail 0 범주가 있는 New Annotation Config 대화 상자](../../../phoenix/img/assets_images_phoenix-docs-images_learn_investigate-budget-config-2026-12.webp)

*이 요구 사항을 검토하는 모든 사람을 위해 같은 레이블을 정의하세요.*

주석 설정에 대한 자세한 내용은 [UI에서 주석 달기](../tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui.md)를 참고하세요.

??? note "PXI에게 주석 설정 요청하기"

    ```text
    Using the budget criteria we just agreed on, check for a categorical annotation configuration named budget_compliance. Reuse it if its labels are pass = 1 and fail = 0, with optimization direction Maximize. If it is missing or differs, show the proposed changes for approval. Associate the configuration with this trace's project. Do not label any spans yet.
    ```

## 4단계: 요청에 레이블을 지정하고 결정 설명하기

- 트레이스로 돌아가 최상위 **Wonder Toys** 스팬을 선택하세요.
- **Annotate this span**을 선택하세요. `budget_compliance` 필드에서 검토 결과에 따라 `pass`나 `fail`을 선택하세요. Phoenix는 선택하는 즉시 레이블을 저장합니다.
- 필드 옆의 **explain**을 선택하고, 요청과 관련 가격을 포함해 이유를 추가한 다음 **Save**를 선택하세요.

기록된 \$25 요청의 레이블은 `fail`입니다. 마지막 모델이 \$27.99 가격을 받고도 키트를 추천했기 때문입니다.

![HUMAN으로 표시된 budget_compliance fail 주석과 25달러 한도 및 27.99달러 추천을 언급하는 설명이 있는 Wonder Toys 스팬](../../../phoenix/img/assets_images_phoenix-docs-images_learn_investigate-budget-label-2026-12.webp)

*주석에 마우스를 올리면 레이블과 설명을 읽을 수 있습니다. UI에서 추가한 주석은 HUMAN으로 표시됩니다.*

??? note "PXI에게 이 요청의 레이블 지정 요청하기"

    ```text
    Apply our budget criteria to the request in this open trace. Propose a pass/fail label and an explanation citing the shopper's limit, returned prices, and final recommendation. After approval, save budget_compliance on the top-level Wonder Toys span with annotator kind LLM. Preserve existing reviews and leave uncertain cases unlabeled.
    ```

[트레이스와 피드백을 사용](find-failures.md)할 때 **검토한 각 요청, 즉 \$25, \$35, \$1 요청에 대해 반복하세요.** 결정하기 전에 각 트레이스를 읽으세요. 예산이 다르면 결과도 다를 수 있습니다.

- 모든 모델 스팬과 도구 스팬에 레이블을 지정하는 대신, 요청마다 최상위 **Wonder Toys** 스팬에 예산 평가를 하나씩 저장하세요.
- 실패뿐 아니라 통과한 요청도 포함하세요. 근거가 충분하지 않으면 요청에 레이블을 지정하지 말고 무엇이 빠졌는지 노트를 추가하세요.
- 3단계의 설정을 다시 사용하세요. 다시 만들 필요가 없습니다.

실패한 요청을 다시 찾으려면 **wonder-toys → Spans**를 열고 다음을 입력하세요.

```python
parent_span is None and annotations['budget_compliance'].label == 'fail'
```

첫 번째 조건은 최상위 스팬을 선택하고, 두 번째 조건은 추가한 레이블을 선택합니다. 노트와 레이블은 이 스팬에 붙어 있으므로 여기서는 **Spans** 필터를 사용하세요.

이제 노트와 레이블에 각 요청이 예산을 어떻게 처리했는지 기록되었습니다. 다음으로 [이 실행을 테스트 케이스로 바꿔](build-test-cases.md), 변경이 이미 잘 되던 답변을 유지하면서 문제를 해결하는지 확인할 수 있게 하세요.
