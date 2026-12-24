<!-- 원문: https://arize.com/docs/phoenix/learn | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Phoenix Academy에 오신 것을 환영합니다

Phoenix로 AI 애플리케이션을 이해하고 개선하기 위한 실용적인 안내입니다.

AI 에이전트는 잘못된 도구를 호출하거나 사용자의 요청을 완료하는 데 필요한 단계를 빠뜨릴 수 있습니다. 이런 실패를 고치기 위해 프롬프트를 변경하면 다른 응답에도 영향을 줄 수 있으므로, 변경이 도움이 되는지 테스트해야 합니다.

Phoenix Academy가 이때 도움이 됩니다. 추적, 평가, 실험을 사용해 에이전트의 동작을 이해하고 변경을 테스트하는 방법을 배웁니다. 쇼핑 도우미 에이전트인 Wonder Toys를 사용해 이러한 변경이 품질, 비용, 응답 시간에 어떤 영향을 주는지 살펴봅니다.

## 팀이 에이전트를 개선하는 방법

응답 하나를 고친다고 해서 에이전트가 다른 요청을 더 잘 처리하는지 알 수 있는 것은 아닙니다. 에이전트 개선 주기는 실패를 이해하는 일을, 변경을 테스트하고 릴리스한 뒤 새 요청을 검토하는 일과 연결합니다. Wonder Toys로 각 단계를 연습합니다.

[다이어그램: Wonder Toys로 따라가는 에이전트 개선 주기](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/improvement-cycle.html?theme=light&layout=wide&v=663bd4c8760740bd)

각 단계는 이전 단계에서 배운 내용을 바탕으로 합니다.

- **[동작 이해하기](learn/capture-first-run.md):** 에이전트가 수행한 단계의 기록인 트레이스를 살펴보고 결과에 어떻게 도달했는지 이해합니다. 관련된 요청을 하나의 대화로 묶어 따라갑니다.
- **[실패 찾기](learn/find-failures.md):** 트레이스와 피드백을 검토해 반복되는 문제를 찾습니다. 대표적인 요청을 테스트 케이스로 저장합니다.
- **[평가 설계하기](learn/choose-evals.md):** 요구 사항을 검사로 바꾼 다음, 그 검사가 신뢰할 수 있는 결과를 내는지 확인합니다.
- **[변경 테스트하기](learn/playground-evals.md):** 같은 테스트 케이스와 평가를 사용해 버전을 비교합니다. 무엇이 좋아지고 무엇이 나빠지는지, 비용과 응답 시간이 어떻게 바뀌는지 확인합니다.
- **[출시하고 반복하기](learn/ship-decision.md):** 그 근거를 사용해 변경이 준비되었는지 결정합니다. 릴리스한 뒤 새 요청을 검토하고 유용한 케이스를 테스트에 추가합니다.

수업을 순서대로 따라가거나 자신의 작업과 관련된 단계를 선택할 수 있습니다. 더 배워 가면서 실패를 조사하거나 평가를 다듬기 위해 이전 단계로 돌아갈 수도 있습니다.

## Wonder Toys 살펴보기

[Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone)는 장난감을 검색하고, 데모 주문을 하고, 주문 상태를 확인합니다. 이 1분짜리 영상은 도우미와 Phoenix에 기록된 요청을 보여 줍니다.

[동영상](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/phoenix-academy/meet-wonder-toys.mp4)

## 학습 시작하기

[첫 에이전트 실행 기록하기](learn/capture-first-run.md)부터 시작하세요. Wonder Toys 에이전트를 설정하고, 추적을 추가하고, 첫 요청을 Phoenix에 기록합니다. 그런 다음 그 트레이스를 사용해 에이전트의 동작 방식을 살펴봅니다.
