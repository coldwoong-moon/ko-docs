<!-- 원문: https://arize.com/docs/phoenix/learn/build-test-cases | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실패를 대표 케이스로 바꾸기

향후 변경을 테스트하기 위해 검토한 요청과 명확한 기대가 담긴 Phoenix 데이터셋을 만듭니다.

에이전트를 변경할 때는 이미 잘 처리하는 요청을 망가뜨리지 않으면서 답변이 개선되는지 확인해야 합니다. [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 에이전트가 처리한, 검토를 마친 요청과 기대 동작을 [**데이터셋**](../datasets-and-experiments/concepts-datasets.md)에 저장합니다. 데이터셋은 변경을 테스트할 때 다시 사용할 수 있는 케이스 모음입니다.

[다이어그램: 검토한 스팬이 기대 동작과 소스 스팬을 가진 데이터셋 예제가 됩니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/reviewed-cases-dataset.html?theme=light&layout=wide&v=e59ad2246a9cb7bf)

## 시작하기 전에

[실패한 실행 조사하고 레이블 지정하기](investigate-failure.md)에서 검토한 요청을 사용하세요. 실제로 관찰한 결과를 바탕으로 \$25, \$35, \$1 쇼핑 요청부터 시작하세요.

변경을 테스트하기 위해 이 요청들을 다시 실행하므로, 각 요청은 그 자체로 충분한 컨텍스트를 갖춰야 합니다. 위의 쇼핑 요청에는 쇼핑객의 요구 사항이 들어 있습니다. 후속 질문이라면 이전 대화도 필요합니다.

??? note "PXI에게 데이터셋 만들기 도움 요청하기"

    [PXI](../pxi.md#get-started)를 열고 검토한 트레이스의 링크를 공유하세요. **Manual Approval**을 활성화해 두고, 제안된 케이스를 저장하기 전에 검토하세요.

    ```text
    Use these reviewed traces to propose cases for `wonder-toys-shopping`. Include passing requests, observed failures, and different conditions. For each example, use these JSON fields:

    - Input: {"input": "the complete shopping request"}
    - Output: {"expected_behavior": "what a correct answer should do, based on the request's requirements"}

    Include the request's budget, age, toy type, and maximum number of options in each reference. Show me the cases before saving them.

    After I approve:
    - Use Add to Dataset for the selected top-level spans, preserving existing examples and avoiding duplicates.
    - Replace the captured answers with the approved expected_behavior, keeping each example's source span.
    - Verify that View Source Span opens the original span. A URL in metadata doesn't create this link.
    ```

    PXI가 소스 링크를 유지할 수 없다면 아래의 2단계와 3단계에 따라 케이스를 직접 추가하세요.

    ![검토한 35달러, 25달러, 1달러 요청에 대한 케이스를 기대 동작 및 소스 스팬 링크와 함께 제안하는 PXI](../../../phoenix/img/assets_images_phoenix-academy_build-test-pxi-b000c4a30ebe.png.webp)

    *예산과 소스 스팬을 검토한 뒤 PXI가 수정한 제안. 이 제안은 아직 저장되지 않았습니다.*

## 1단계: 서로 다른 조건을 테스트하는 케이스 선택하기

사용자가 마주치는 상황을 반영하는 요청을 선택하세요. 다음을 포함하세요.

- **고치고 싶은 실패.** 예를 들어 기록된 \$25 요청은 예산을 초과한 추천을 반환했습니다.
- **계속 잘 동작하기를 원하는 성공한 요청.** 기록된 \$35 요청은 한도보다 저렴한 상품을 반환했습니다.
- **에이전트가 처리해야 하는 어려운 조건.** \$1 요청은 예산에 맞는 상품이 없을 때 어떻게 되는지 확인합니다.

![예산이 서로 다른 검토를 마친 Wonder Toys 요청 세 개. 35달러 요청은 예산 점수가 통과이고 1달러와 25달러 요청은 실패 점수입니다](../../../phoenix/img/assets_images_phoenix-docs-images_learn_build-test-reviewed-requests-2026-12.webp)

*예산 검토는 점수로 표시됩니다. 1은 통과, 0은 실패입니다.*

모든 실행이 통과했다면 향후 변경에서도 올바르게 처리되는지 확인할 수 있도록 보관하세요.

이 요청들은 예산 동작을 테스트하기 위한 출발점입니다. 더 많은 트래픽을 검토하면서 다른 연령이나 상품 유형처럼 사용자가 마주치는 다른 요구와 조건을 추가하세요.

## 2단계: 데이터셋에 요청 추가하기

이 데이터셋은 전체 쇼핑 요청을 테스트하므로 최상위 스팬을 사용하세요. `ChatAnthropic`이나 `search-products` 스팬은 그 단계 하나의 입력과 출력만 제공합니다.

- 검토한 트레이스를 열고 트리 맨 위의 **Wonder Toys**를 선택하세요.
- **Add to Dataset**을 선택한 다음, `wonder-toys-shopping`이 이미 있으면 선택하세요.
- 만들려면 데이터셋 선택기 옆의 **+**를 선택하고 `wonder-toys-shopping`을 입력한 다음 **Create Dataset**을 선택하세요.

![Phoenix에서 최상위 Wonder Toys 스팬이 선택되어 있고 전체 쇼핑 요청과 청록색 테두리로 표시된 Add to Dataset 아이콘이 보이는 화면](../../../phoenix/img/assets_images_phoenix-docs-images_learn_build-test-add-to-dataset-2026-12.webp)

*최상위 Wonder Toys 스팬을 선택한 다음, 강조 표시된 데이터베이스 아이콘으로 데이터셋에 추가하세요.*

## 3단계: 기대 동작 설정하기

Phoenix는 스팬의 내용으로 편집기를 채웁니다. 저장하기 전에 다음 필드를 확인하세요.

- **Input:** `input` 필드에 쇼핑객의 전체 요청을 유지하세요.
- **Output:** 기록된 답변을 기대 동작으로 바꾸세요. 이것이 앞으로의 답변을 평가할 때 사용할 **참조 출력**입니다.
- **Metadata:** 선택적으로 `case_type: budget_failure`처럼 케이스를 선택한 이유를 기록하세요.

\$25 요청의 경우 **Output**의 JSON을 다음으로 바꾸세요.

```json
{
  "expected_behavior": "Recommend dinosaur toys suitable for age 6 and priced below $25. If no match is found, say so without recommending a more expensive product. Recommend at most 3 options."
}
```

정확한 문구를 요구하지 않고 좋은 응답을 설명하기 위해 `expected_behavior`를 사용합니다. 이 필드는 여기서 정한 것이며, 저장한다고 평가가 실행되지는 않습니다. 요청과 일관되게 유지하세요. 예제를 편집해도 원본 트레이스는 바뀌지 않습니다.

![쇼핑 요청이 입력으로, 기대 동작이 출력으로 들어 있는 wonder-toys-shopping 데이터셋의 Phoenix Add Example 대화 상자](../../../phoenix/img/assets_images_phoenix-docs-images_learn_build-test-case-2026-12.webp)

*요청을 확인하고 기록된 응답을 테스트가 기대해야 하는 동작으로 바꾸세요.*

**Add Example**을 선택한 다음, 매번 같은 데이터셋을 선택하며 다른 요청에도 반복하세요. 각 참조를 해당 요청에 맞게 수정하세요.

## 4단계: 저장된 케이스 검토하기

**Datasets & Experiments → wonder-toys-shopping → Examples**를 여세요. 예제의 ID를 선택해 전체 입력과 참조 출력을 읽고 다음을 확인하세요.

- 각 입력에 요청을 다시 실행하기에 충분한 정보가 들어 있습니다.
- 각 참조가 실패한 답변이나 통과/실패 레이블을 복사한 것이 아니라 기대 동작을 설명합니다.
- 통과한 요청과 관찰한 실패를 포함해 케이스가 서로 다른 조건을 다룹니다.

![35달러, 1달러, 25달러 요청과 그 기대 동작이 있는 Wonder Toys 쇼핑 데이터셋](../../../phoenix/img/assets_images_phoenix-docs-images_learn_build-test-dataset-2026-12.webp)

*데이터셋은 향후 실험을 위해 검토한 요청과 기대를 함께 보관합니다.*

이 방법으로 추가한 예제에서는 **View Source Span**을 통해 [원래 근거](../datasets-and-experiments/how-to-datasets/linking-examples-to-spans.md)로 돌아갈 수 있습니다. Phoenix는 데이터셋 변경의 버전을 관리하므로 실험이 어떤 케이스를 사용했는지 식별할 수 있습니다.

??? note "애플리케이션이 바뀌어도 케이스를 유용하게 유지하기"

    상품 데이터나 요구 사항이 바뀌면 기대를 검토하세요. 주문이 관련된 케이스에는 알려진 시작 상태도 필요합니다. 그래야 이전 테스트의 구매나 취소가 다음 결과를 바꾸지 않습니다.

    나중에 [데이터셋 분할](../datasets-and-experiments/how-to-experiments/splits.md)로 개발, 검증, 집중 확인을 위한 케이스를 묶을 수 있습니다. 이 첫 데이터셋에는 분할을 만들 필요가 없습니다.

이제 데이터셋에 향후 테스트를 위한 요청과 기대가 담겼습니다. 다음으로 [평가할 대상을 선택](choose-evals.md)해 에이전트의 답변을 그 기대와 비교해 확인하는 방법을 정하세요.
