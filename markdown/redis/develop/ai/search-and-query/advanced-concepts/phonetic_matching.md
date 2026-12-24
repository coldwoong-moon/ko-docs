<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/phonetic_matching/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 음성학적 일치

음성학적 일치 기능에 대한 세부 정보

음성학적 일치(예: "Jon"과 "John")를 사용하면 발음을 기반으로 용어를 검색할 수 있습니다. 이 기능은 사람 이름을 검색할 때 유용한 도구가 될 수 있습니다.

음성학적 일치는 음성학 알고리즘을 사용합니다. 음성학 알고리즘은 입력 용어를 발음의 근사 표현으로 변환합니다. 이를 통해 용어를 발음으로 인덱싱하고 검색할 수 있습니다.

v1.4부터 Redis Open Source에 포함된 Redis Search는 `PHONETIC` 속성으로 지정한 텍스트 필드의 음성학적 일치를 제공합니다. 그러면 이러한 필드의 용어는 텍스트 값과 음성학적 근사로 모두 인덱싱됩니다.

`PHONETIC` 필드를 검색하면 기본적으로 발음이 비슷한 용어의 결과도 반환됩니다. 이 동작은 [`$phonetic` 쿼리 속성](query_attributes.md)으로 제어할 수 있습니다.

## 음성학 알고리즘 지원

Redis는 현재 단일 음성학 알고리즘인 [Double Metaphone](https://en.wikipedia.org/wiki/Metaphone#Double_Metaphone)(DM)을 지원합니다. 라틴 계열 언어를 전반적으로 지원하는 [slacy/double-metaphone GitHub 사이트](https://github.com/slacy/double-metaphone)의 구현을 사용합니다.
