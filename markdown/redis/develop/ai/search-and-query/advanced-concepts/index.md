<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 검색 개념

쿼리 구문, 집계, 점수 계산, 그 밖의 검색 및 쿼리 옵션에 대한 세부 정보

Redis Open Source는 다음 Redis Search 기능을 지원합니다. 이 문서에서는 이를 개괄합니다.

## 인덱싱 기능

- 보조 인덱싱
- 벡터 인덱싱
- [JSON](../../../data-types/json/index.md) 문서 인덱스
- 문서의 여러 필드에 대한 전문 인덱싱
- 성능 손실 없는 증분 인덱싱
- 인덱스 가비지 컬렉션을 통한 문서 삭제 및 업데이트

## 쿼리 기능

- 다중 필드 쿼리
- [JSON](../../../data-types/json/index.md) 문서 쿼리
- [집계](aggregations.md)
- 하위 쿼리 사이에 AND, OR, NOT 연산자를 사용하는 불리언 쿼리
- 선택적 쿼리 절
- 전체 문서 내용 또는 문서 ID만 가져오기
- 정확한 구문 검색과 slop 기반 검색
- 숫자 필터와 범위
- Redis [지리 명령](https://redis.io/docs/latest/commands/?group=geo)을 사용한 지리 필터링
- [벡터 검색](../vectors/index.md)
- [키와 필드의 만료 동작](expiration.md)
- [MULTI/EXEC 트랜잭션과 Lua 스크립트에서의 검색 명령](transactions.md)

## 전문 검색 기능

- [접두사 기반 검색](../query/index.md)
- 필드 가중치
- [자동 완성](../administration/overview.md#autocomplete)과 퍼지 접두사 제안
- [Snowball](http://snowballstem.org/)을 사용하여 [많은 언어](stemming.md#supported-languages)를 지원하는 [어간 추출](stemming.md) 기반 쿼리 확장
- 쿼리 확장과 점수 계산을 위한 사용자 정의 함수 지원([확장](../administration/extensions.md) 참고)
- 유니코드 지원(UTF-8 입력 필요)
- 문서 순위 매기기

## 클러스터 지원

Redis Open Source의 Redis Search 기능은 수십억 개의 문서와 수백 대의 서버로 확장할 수 있는 분산 데이터베이스에서도 사용할 수 있습니다.

## 지원 플랫폼

Redis Open Source는 x86_64 CPU의 Linux와 macOS에서 개발하고 테스트합니다.

Atom CPU는 지원하지 않습니다.
