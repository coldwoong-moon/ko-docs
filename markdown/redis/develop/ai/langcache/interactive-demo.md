<!-- 원문: https://redis.io/docs/latest/develop/ai/langcache/interactive-demo/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis LangCache 대화형 데모

시맨틱 캐시가 고객의 반복되는 질문에 답하는 모습을 보고, 유사도 임계값을 조정하고, 속성으로 답변의 범위를 지정해 봅니다.

Redis LangCache는 LLM이 생성한 답변을 저장하고 누군가 비슷한 질문을 하면 이를 반환하므로, 앱이 LLM을 다시 호출하지 않습니다. 이 데모는 음식 배달 앱의 도움말 어시스턴트를 따라갑니다. 고객이 어떤 질문을 할지 선택하면, 데모가 각 검색, 각 캐시 적중 또는 미스, 그리고 캐시가 저장하는 내용을 보여 줍니다.

데모는 브라우저에서 실행되며 LangCache 서비스나 LLM에 연결하지 않습니다. 요청과 응답은 [LangCache API](https://redis.io/docs/latest/develop/ai/langcache/api-reference/)의 형태를 따릅니다. 유사도 점수, 답변, 시간은 설명을 위한 것입니다. 고객과 음식점은 [Redis Iris 대화형 데모](https://redis.io/docs/latest/develop/ai/context-engine/concepts/interactive-demo/)와 같은 샘플 데이터에서 가져왔습니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/langcache/interactive-demo)

## 데모가 보여 주는 것

1. **적중과 미스.** 앱은 LLM을 호출하기 전에 캐시를 검색합니다. 미스가 발생하면 LLM을 호출하고 답변을 저장하므로, 다음에 비슷한 질문이 오면 적중합니다.
2. **유사도 임계값.** 캐시된 프롬프트의 유사도가 임계값 이상이면 검색이 적중합니다. 임계값이 높으면 잘못된 답변이 줄고 LLM 호출이 늘어납니다. 임계값이 낮으면 그 반대입니다.
3. **속성.** 속성은 검색과 삭제의 범위를 지정합니다. 음식점 속성은 한 음식점의 답변이 다른 음식점의 고객에게 전달되지 않게 하고, 메뉴가 바뀔 때 앱이 해당 음식점의 답변을 삭제할 수 있게 합니다.

## 다음 단계

- 유사도 임계값을 선택하는 방법을 알아보려면 [LangCache 개념](concepts.md)을 읽어 보세요.
- Redis Cloud에서 [LangCache 서비스를 만드세요](https://redis.io/docs/latest/operate/rc/langcache/create-service/).
- [LangCache API와 SDK](api-examples.md)를 사용하여 앱에서 항목을 검색하고 저장하세요.
