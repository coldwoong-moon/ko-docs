<!-- 원문: https://arize.com/docs/phoenix/learn/read-agent-run | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 모델, 검색, 도구 단계 읽기

요청이 모델 호출과 상품 검색을 거치는 과정을 따라가며 Wonder Toys가 추천을 만든 방식을 이해합니다.

Phoenix 트레이스는 에이전트가 받은 정보를 보여 주므로, 그 정보가 최종 답변을 뒷받침하는지 확인할 수 있습니다. 쇼핑 도우미 에이전트인 [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone)의 상품 검색 결과를 추천과 비교하며 연습합니다.

## 시작하기 전에

[에이전트 스팬 추가하기](add-context-to-traces.md)에서 보낸, 6세 아이를 위한 \$25 미만의 공룡 장난감을 묻는 요청으로 계속하세요. Wonder Toys가 이 요청을 어떻게 처리했는지 살펴보려면 Phoenix에서 **wonder-toys → Traces**를 열고 그 요청의 트레이스를 선택하세요.

스크린샷에서 Wonder Toys는 \$25보다 비싼 장난감을 추천합니다. 결과가 다를 수 있지만 자신의 트레이스로 같은 단계를 따라 할 수 있습니다.

## 1단계: 모델의 검색 요청 읽기

- 왼쪽에서 첫 번째 `ChatAnthropic` 모델 호출을 선택하세요.
- 오른쪽의 **Info**에서 **Input**에 있는 쇼핑객의 메시지를 읽으세요.

![왼쪽에서 첫 번째 ChatAnthropic 행이 선택되어 있고 오른쪽 Info 탭에 Input과 쇼핑객의 공룡 장난감 요청이 표시된 Phoenix 트레이스](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-model-input-2026-12.webp)

*선택한 모델 호출의 Input에 쇼핑객의 요청이 표시됩니다.*

그런 다음 **Output**으로 스크롤해 `search-products`를 찾으세요. 이 예에서 모델은 도구에 6세용 공룡 장난감을 요청합니다.

![쿼리는 dinosaur toys이고 min_age와 max_age가 모두 6으로 설정된 search-products가 표시된 첫 번째 모델 호출 출력](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-model-search-call-2026-12.webp)

*모델의 검색 요청은 Output에 표시됩니다.*

- `search-products`가 보이지 않으면 다음 `ChatAnthropic` 스팬을 확인하세요.
- 검색을 요청한 모델 호출이 없으면 4단계로 건너뛰세요.

## 2단계: 검색 결과 읽기

- `search-products` 행을 선택하고 **Input**이 1단계의 검색과 일치하는지 확인하세요.
- 그런 다음 **Output**을 읽어 반환된 상품을 확인하세요.

이 예에서 도구는 가격이 \$27.99인 Dinosaur Explorer Kit를 반환했습니다. 이처럼 상품 레코드를 가져오는 것을 **검색(retrieval)** 이라고 합니다.

![공룡 쿼리, 연령 필터, 그리고 반환된 27.99 가격의 Dinosaur Explorer Kit가 표시된 Phoenix search-products 스팬](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-search-span-2026-12.webp)

*도구의 Output에는 검색이 반환한 상품이 표시됩니다.*

다음으로 모델이 이 결과를 받았는지 확인하세요.

## 3단계: 추천을 결과와 비교하기

다음 `ChatAnthropic` 모델 호출을 선택하고 **Input**에서 `tool: search-products`를 찾으세요. 이 예에서 그 메시지에는 키트의 \$27.99 가격이 들어 있습니다.

![마지막 모델 호출의 입력에서 Dinosaur Explorer Kit와 27.99 가격을 보여 주는 도구 메시지](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-model-search-results-2026-12.webp)

*검색 결과가 다음 모델 호출의 Input에 포함되어 있습니다.*

**Output**으로 스크롤해 추천을 상품 정보 및 쇼핑객의 요구 사항과 비교하세요. 여기서 모델은 예산을 초과한다고 언급하면서도 키트를 추천했습니다.

![27.99의 Dinosaur Explorer Kit를 추천하며 예산을 초과한다고 언급하는 마지막 모델 호출 출력](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-model-recommendation-2026-12.webp)

*답변은 $27.99의 키트를 추천하며 예산을 초과한다고 언급합니다.*

- 검색이 더 있으면 최종 답변에 이를 때까지 이 비교를 반복하세요.
- 반환된 상품이 없으면 답변이 이를 어떻게 설명하는지 확인하세요.

## 4단계: 추천 설명하기

스크린샷의 예에 대해 이제 다음과 같이 설명할 수 있습니다.

> 모델은 도구에 6세용 공룡 장난감을 요청했고, 가격이 \$27.99인 Dinosaur Explorer Kit가 포함된 결과를 받았습니다. 그런 다음 예산을 초과한다고 언급하면서 그 키트를 추천했습니다. 모델은 가격 정보를 가지고 있었지만 쇼핑객의 \$25 한도를 넘는 장난감을 포함했습니다.

답변이 올바르든 아니든, 자신의 트레이스를 사용해 무슨 일이 있었는지 설명해 보세요. 검색이 실행되지 않았다면 모델의 입력과 답변을 비교하세요.

## 5단계: 요청의 비용 확인하기

에이전트가 답변에 도달한 과정을 살펴보았습니다. 이제 모델 호출에 비용이 얼마나 들었는지 확인합니다.

- **요청의 총비용을 찾으세요.** 트레이스 상단의 **Total Cost**를 읽으세요. 아래에서 **1**로 표시되어 있습니다.
- **모델 호출을 비교하세요.** `ChatAnthropic` 같은 각 모델 스팬을 선택하세요. 이름 아래의 토큰 수나 비용(**2**로 표시)에 마우스를 올리면 입력과 출력의 세부 내역을 볼 수 있습니다. 토큰은 모델이 읽거나 생성하는 내용의 조각입니다.
- **가장 비싼 호출을 찾으세요.** **Input**과 **Output**을 읽어 어떤 정보를 받았고 무엇을 만들었는지 확인하세요.

![요청의 Total Cost가 1로, 선택한 모델 호출의 토큰과 비용이 2로 표시된 Phoenix 트레이스. 열린 툴팁이 입력과 출력의 토큰과 비용을 구분해 보여 줍니다.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_read-cost-breakdown-2026-12.webp)

*1: Total Cost는 요청 전체의 비용입니다. 2: 모델 호출의 토큰 수나 비용에 마우스를 올리면 세부 내역을 살펴볼 수 있습니다.*

Phoenix는 기록된 토큰 사용량과 [모델 가격](../tracing/how-to-tracing/cost-tracking.md)으로 모델 호출 비용을 계산합니다. 요청 전체에는 **Total Cost**를 사용하세요.

??? note "요청에 걸린 시간 확인하기"

    **Latency**는 트레이스 상단에 표시되는 경과 시간입니다. 개별 모델 호출과 도구 호출을 비교해 에이전트가 어디에 시간을 썼는지 찾으세요. 상위와 하위의 소요 시간은 겹치므로 요청 전체에는 트레이스 지연 시간을 사용하세요.

## 대화 이어 가기

요청 하나의 동작과 비용을 검토했습니다. Wonder Toys 채팅을 열어 둔 채로, [세션으로 대화 따라가기](sessions.md)에서 에이전트가 후속 질문에 이전 답변을 어떻게 사용하는지 확인하세요.
