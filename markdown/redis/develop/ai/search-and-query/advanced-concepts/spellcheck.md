<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/spellcheck/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 맞춤법 검사

쿼리 맞춤법 교정 지원

쿼리 맞춤법 교정은 철자가 틀린 검색어에 대한 제안을 제공합니다. 예를 들어 용어 'reids'는 'redis'의 철자가 틀린 버전일 수 있습니다.

이러한 경우 v1.4부터 RediSearch를 사용하여 철자가 틀린 쿼리 용어의 대안을 생성할 수 있습니다. 철자가 틀린 용어는 다음을 만족하는 전문 용어(즉 단어)입니다.

1. 불용어가 아닙니다
2. 인덱스에 없습니다
3. 길이가 3자 이상입니다

철자가 틀린 용어의 대안은 이미 인덱싱된 용어의 말뭉치와, 선택적으로 하나 이상의 사용자 정의 사전에서 생성됩니다. 대안은 철자가 틀린 용어와의 레벤슈타인 거리에 따라 맞춤법 제안이 됩니다. 각 맞춤법 제안에는 인덱스에서의 출현 횟수를 기반으로 정규화된 점수가 부여됩니다.

쿼리의 맞춤법 교정을 얻으려면 [`FT.SPELLCHECK`](https://redis.io/docs/latest/commands/ft.spellcheck/) 명령의 문서를 참고하세요.

## 사용자 정의 사전

사전은 용어의 집합입니다. [`FT.DICTADD`](https://redis.io/docs/latest/commands/ft.dictadd/), [`FT.DICTDEL`](https://redis.io/docs/latest/commands/ft.dictdel/), [`FT.DICTDUMP`](https://redis.io/docs/latest/commands/ft.dictdump/) 명령을 각각 사용하여 사전에 용어를 추가하고, 사전에서 용어를 삭제하고, 전체 내용을 덤프할 수 있습니다.

사전을 사용하여 가능한 맞춤법 교정 제안에 사전의 내용을 포함하거나 제외함으로써 맞춤법 교정의 동작을 수정할 수 있습니다.

용어 포함에 사용하면 인덱스에서의 출현 여부와 관계없이 사전의 용어가 맞춤법 제안으로 제공될 수 있습니다. 포함 사전에서 나온 제안의 점수는 항상 0입니다.

반대로 제외 사전의 용어는 맞춤법 대안으로 절대 반환되지 않습니다.
