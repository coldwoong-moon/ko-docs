<!-- 원문: https://arize.com/docs/phoenix/learn/find-failures | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 트레이스와 피드백 사용하기

Phoenix에서 쇼핑 요청을 검토하고, 무엇이 잘못되었는지 기록하고, 조사할 문제를 선택합니다.

요청 하나를 살펴보는 방법을 배웠습니다. 이제 쇼핑 도우미 에이전트인 [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone)의 여러 요청을 검토하고 답변이 쇼핑객의 요구 사항을 충족하는지 확인합니다. 마치면 조사할 동작을 선택하는 데 쓸 수 있는 검토 노트가 생깁니다.

## 시작하기 전에

[에이전트 스팬](add-context-to-traces.md)이 있는 상태로 Phoenix와 Wonder Toys를 계속 실행하세요. 그 스팬으로 추적한 공룡 요청을 첫 번째 케이스로 사용하세요.

아래 예는 기록된 실행을 보여 줍니다. 답변이 다를 수 있으므로, 자신의 에이전트가 실제로 하는 일에 대해 노트를 작성하세요.

## 1단계: 다양한 요청 시도하기

Wonder Toys 에이전트에서 요청을 보내기 전마다 로고를 선택해 새 채팅을 시작하세요.

![왼쪽 상단의 로고가 테두리로 강조 표시된 Wonder Toys 앱.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_wonder-toys-new-chat-2026-12.webp)

*왼쪽 상단의 강조 표시된 로고를 선택해 새 채팅을 시작하세요.*

다음 요청을 시도하세요.

```text
Find dinosaur toys for a 6-year-old under $35. Recommend at most 3 options.
```

```text
Find dinosaur toys for a 6-year-old under $1. Recommend at most 3 options.
```

앞서 보낸 \$25 요청과 함께, 이 요청들은 검토할 서로 다른 조건을 제공합니다. 구할 수 있는 상품이 있는 경우와 적합한 결과가 없을 수 있는 검색을 도우미가 어떻게 처리하는지 확인하세요.

## 2단계: Phoenix에서 요청 찾기

싫어요 평가 같은 쇼핑객 피드백은 살펴볼 요청을 고르는 데 도움이 됩니다. 검토 노트에는 그 트레이스에서 발견한 내용을 기록합니다. 이 실습에서 Wonder Toys는 쇼핑객의 평가를 수집하지 않으므로 방금 실행한 요청으로 시작합니다.

- **wonder-toys → Traces**를 열고 요청이 포함된 시간 범위를 선택하세요.
- 필터 표시줄에 다음 [필터 표현식](../tracing/how-to-tracing/filter-expressions.md)을 입력하고 **Enter**를 누르세요.

```python
'dinosaur' in input
```

이 필터는 요청 텍스트를 검색합니다. 일치하는 각 실행을 열고 트레이스 트리 맨 위의 **Wonder Toys**를 선택해 **Input**과 **Output**을 읽으세요.

!['dinosaur' in input으로 필터링되어 공룡 요청 네 개와 그 입력 및 기록된 답변이 표시된 Phoenix Traces 테이블](../../../phoenix/img/assets_images_phoenix-docs-images_learn_find-failures-traces-2026-12.webp)

*Traces 테이블을 필터링해 검토하려는 쇼핑 요청을 찾으세요.*

## 3단계: 각 답변을 요청과 비교하기

각 답변에 대해 다음을 확인하세요.

- **예산:** 추천한 상품의 가격이 쇼핑객의 한도보다 낮은가요?
- **적합성:** 상품과 표시된 연령 범위가 요청과 일치하나요?
- **일치하는 상품 없음:** 적합한 상품을 찾지 못했다면 답변이 그 사실을 분명히 알리나요?

기록된 한 실행에서 쇼핑객은 \$25 미만의 장난감을 요청했지만 도우미는 \$27.99 키트를 추천했습니다. 요청이 성공적으로 완료되었으므로 트레이스 상태는 **OK**였습니다. 그 상태는 추천이 좋았는지는 알려 주지 않습니다.

**Wonder Toys** 스팬을 선택한 상태에서 **Info** 패널의 **Notes**로 스크롤해 **[Take notes](../tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui.md#adding-annotations)** 버튼을 선택하세요.

![Wonder Toys 에이전트 스팬이 선택되어 있고 Notes 섹션의 Take notes 버튼이 테두리로 표시된 Phoenix.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_find-failures-take-notes-2026-12.webp)

*에이전트 스팬의 Notes 섹션에 있는 Take notes 버튼.*

관찰한 내용을 쓰고 **Add Note**를 선택하세요. 기록된 예산 문제의 경우 다음과 같습니다.

> 쇼핑객은 \$25 미만의 장난감을 요청했습니다. 답변은 예산을 초과한다고 인정하면서 \$27.99의 Dinosaur Explorer Kit를 추천했습니다.

![쇼핑객의 요청과 예산을 초과한 추천을 설명하는 검토 노트가 있는 Wonder Toys 루트 스팬](../../../phoenix/img/assets_images_phoenix-docs-images_learn_find-failures-note-2026-12.webp)

*요청과 답변이 담긴 스팬에 구체적인 관찰 내용을 저장하세요.*

요구 사항을 충족하는 예도 보관하세요. 나중에 수정이 이미 잘 되던 동작을 바꾸는지 확인하는 데 도움이 됩니다.

## 4단계: 조사할 문제 선택하기

노트를 함께 읽으며 같은 문제를 설명하는 관찰 내용을 찾으세요. 기록된 예에서 에이전트는 예산을 인정한 뒤 더 비싼 장난감을 추천했습니다. 여기서 조사할 구체적인 동작, 즉 쇼핑객의 한도를 넘는 상품을 추천하는 동작이 나옵니다.

문제의 영향과, 검토한 요청에서 얼마나 자주 나타나는지를 바탕으로 문제를 선택하세요. 이 작은 연습용 집합으로는 문제가 전체 사용자에게 얼마나 흔한지 알 수 없습니다. 답변이 요구 사항을 충족한다면 실패를 지어내지 말고 통과한 케이스로 보관하세요.

다음으로 [실패한 실행을 조사하고 레이블을 지정](investigate-failure.md)하며 예산 준수를 확인하는 연습을 하세요. 요청이 통과했든 실패했든 같은 단계를 따를 수 있습니다.
