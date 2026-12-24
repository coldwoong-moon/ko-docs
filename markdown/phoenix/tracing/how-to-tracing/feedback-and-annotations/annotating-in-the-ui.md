<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# UI에서 주석 달기

분석과 데이터셋 선별을 위해 UI에서 트레이스에 주석을 다는 방법

## 주석 설정하기

주석을 달기 전에 **Settings** → **Annotations**에서 주석 설정을 만드세요. 설정은 **Categorical**, **Continuous**, **Freeform** 중 하나의 루브릭을 정의합니다.

각 유형과 방향의 의미는 [주석 유형](../../concepts-tracing/annotations-concepts.md#annotation-types)을 참고하세요.

![Settings, Annotations의 New Annotation Config 대화 상자. 이름 helpfulness, 설명, Categorical 유형, Maximize 방향, 그리고 점수가 1인 helpful과 점수가 0인 unhelpful 범주가 있습니다](../../../../../phoenix/img/docs-images_tracing_how-to-tracing_feedback-and-annotations_annotation-config-2026-12.webp)

*사용자가 주석을 입력하는 방식을 안내하도록 주석을 설정합니다*

!!! note

    모든 Phoenix 인스턴스에는 `positive`(점수 `1.0`)와 `negative`(점수 `0.0`) 레이블이 있는 **Categorical** 설정인 내장 `user_feedback` 주석 설정이 포함됩니다. 이 설정은 시작할 때 자동으로 만들어지며 어시스턴트의 좋아요/싫어요 피드백에 사용되므로, 새 배포에서 주석 설정을 나열해도 이미 나타납니다.

## 주석 추가하기

![루트 스팬 옆에 Edit Annotations 패널이 열린 support-agent 트레이스. 패널에는 프로젝트의 각 주석 설정에 대한 필드가 있습니다. resolution, 5로 설정된 customer-satisfaction, violates로 설정된 policy-adherence, 의견이 작성된 reviewer-feedback입니다.](../../../../../phoenix/img/nix-docs-images_tracing_how-to-tracing_feedback-and-annotations_annotate-form-2026-12.webp)

*주석을 설정한 뒤 프로젝트에 추가해 사용자 지정 주석 양식을 만들 수 있습니다*

**Annotate**를 선택하고 양식을 작성합니다.

스팬, 트레이스, 세션에 주석을 달 수 있습니다. 전체 대화에 주석을 달려면 세션을 열고 **Annotate**를 선택하세요.

레이블이나 점수를 설명하려면 필드 옆의 **explain**을 선택하세요. 스팬에 자유 형식 메모를 추가하려면 **Notes** 카드를 열고 **Take notes**를 선택하거나 `N`을 누르세요.

나중에 주석을 편집하고 삭제할 수 있습니다. 주석 하나를 삭제하려면 **Annotations** 탭 아래의 테이블 보기를 사용하세요. 프로젝트에서 특정 이름의 모든 주석을 삭제하려면 관리자가 [이름으로 주석 삭제하기](../../llm-traces/projects.md#delete-annotations-by-name)를 사용할 수 있습니다.

!!! note

    주석을 제공한 뒤에는 이 레이블이나 점수를 준 이유도 추가할 수 있습니다. 주석에 컨텍스트를 더할 때 유용합니다.

## 주석 보기

여러 출처(주석자, 평가)에서 주석이 들어오면 `Annotations` 탭에서 전체 주석 목록을 볼 수 있습니다. 여기에서 작성자, 주석자 종류(예: 사람, LLM, 코드 중 누가 주석을 달았는지) 등을 확인할 수 있습니다. 서로 다른 주석자의 의견이 다른지 확인하고 싶을 때 특히 유용합니다.

![Table 보기로 표시한 스팬의 Annotations 구역. 사람이 단 customer-satisfaction과 reviewer-feedback, LLM이 violates로 레이블을 붙인 policy-adherence가 각각 종류, 레이블, 점수, 설명과 함께 표시됩니다](../../../../../phoenix/img/docs-images_tracing_how-to-tracing_feedback-and-annotations_annotations-table-2026-12.webp)

*서로 다른 사용자, LLM, 주석자의 주석을 볼 수 있습니다*

## 주석으로 필터링하고 데이터셋 만들기

주석 형태로 피드백을 수집한 뒤에는 주석 값으로 트레이스를 [필터링](../filter-expressions.md)해 흥미로운 샘플(예: 잘못된 LLM 스팬)로 좁힐 수 있습니다. 스팬 샘플로 좁힌 다음에는 선택 항목을 데이터셋으로 내보낼 수 있으며, 이 데이터셋은 실험, 파인튜닝, 사람의 판단에 맞춘 평가 구축 등에 사용할 수 있습니다.

![annotations['policy-adherence'].label == 'violates'로 필터링한 support-agent 프로젝트의 Spans 탭. policy-adherence 주석이 위반으로 레이블을 붙인 루트 스팬만 나열됩니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/phoenix-docs-images/tracing/how-to-tracing/feedback-and-annotations/annotation-filter-2026-12.webp)

*더 주의하거나 개선해야 하는 영역으로 데이터를 좁힙니다*

## 다음 단계

- [프로젝트 평가자](../../../evaluation/project-evaluators/overview.md): 평가자가 새 트레이스에 대신 주석을 달게 합니다.
- [데이터셋 만들기](../../../datasets-and-experiments/how-to-datasets/creating-datasets.md): 필터링한 스팬을 데이터셋에 추가합니다.
