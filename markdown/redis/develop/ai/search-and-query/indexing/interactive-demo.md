<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/indexing/interactive-demo/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인덱싱 대화형 데모

인덱스의 필드 타입, 접두사, 옵션을 바꾸면서 각 쿼리가 무엇을 찾는지 모든 redis-cli 명령과 응답과 함께 살펴봅니다.

Redis Search는 인덱스에 있는 데이터만 찾습니다. 인덱스는 `FT.CREATE`로 만들며, 이 명령은 어떤 키를 포함하고 각 필드를 어떻게 다룰지 지정합니다. Redis는 데이터가 바뀔 때마다 인덱스를 최신 상태로 유지합니다. 인덱스를 어떻게 정의하느냐에 따라 쿼리가 찾을 수 있는 것이 결정됩니다.

이 데모는 음식 배달 앱의 식당이라는 데이터 자체에서 시작하여 그 데이터에 인덱스를 만들고, 이를 바꿔 볼 수 있게 합니다. 필드 타입, 인덱스가 다루는 키, 누락된 값과 잘못된 값을 처리하는 방식, 식당이 해시인지 JSON 문서인지를 바꿀 수 있습니다. 변경할 때마다 명령, 저장된 데이터, 쿼리가 찾는 식당을 보여 줍니다.

데모는 브라우저에서 실행되며 Redis에 연결하지 않습니다. 데모의 명령과 응답은 Redis에서 기록한 것으로, 각각 빈 데이터베이스에서 시작하며 `redis-cli`에서 표시된 대로 동작합니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/search-and-query/indexing/interactive-demo)

## 데모가 보여 주는 것

1. **데이터.** 각 식당은 해시, 즉 이름이 `restaurant:`으로 시작하고 이름 있는 필드를 담은 키입니다. 해시의 모든 값은 문자열이며, 인덱싱하기 전까지 Redis는 내용이 아니라 키로 해시를 찾습니다.
2. **필드 타입.** `TEXT` 필드는 복수형 같은 각 단어의 다른 형태를 포함하여 단어와 일치합니다. `TAG` 필드는 전체 값과 일치합니다. `NUMERIC` 필드는 범위와 일치합니다. 필드 타입에 맞지 않는 쿼리는 아무것도 찾지 못하며, `DIALECT 2`에서는 대신 오류를 반환합니다. [필드와 타입 옵션](field-and-type-options.md)을 참고하세요.
3. **어떤 키를 다룰지.** `PREFIX`는 인덱스가 다루는 키를 결정하고, `FILTER`는 값에 따라 범위를 좁힙니다. Redis는 이후의 각 쓰기를 발생하는 대로 인덱싱합니다. [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)를 참고하세요.
4. **누락된 값과 잘못된 값.** 필드 타입에 맞지 않는 값이 있으면 Redis는 해시 전체를 인덱싱하지 않으며, [`FT.INFO`](https://redis.io/docs/latest/commands/ft.info)가 이 실패를 집계합니다. `INDEXMISSING`과 `INDEXEMPTY`를 사용하면 누락된 값과 빈 값을 쿼리할 수 있습니다. [누락된 값이나 빈 값 인덱싱하기](index.md#index-missing-or-empty-values)를 참고하세요.
5. **해시 또는 JSON.** JSON 문서의 인덱스는 JSON 경로를 지정하고 `AS`로 각 경로에 이름을 붙입니다. 쿼리는 해시와 같지만, JSON 인덱스는 전체 문서를 JSON으로 반환하며 Redis 8은 여기에 `HIGHLIGHT`를 지원하지 않습니다. [인덱싱](index.md)을 참고하세요.
