<!-- 원문: https://redis.io/docs/latest/develop/data-types/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 데이터 타입

Redis가 지원하는 데이터 타입 개요

Redis는 데이터 구조 서버입니다. Redis의 핵심은 [캐싱](strings/index.md)부터 [큐 처리](lists.md), [이벤트 처리](streams/index.md)에 이르기까지 매우 다양한 문제를 푸는 데 도움이 되는 네이티브 데이터 타입 모음입니다. 아래에서는 각 데이터 타입을 간단히 설명하고 더 넓은 개요와 명령 레퍼런스로 가는 링크를 제공합니다. 각 개요에는 코드 예제가 있는 포괄적인 튜토리얼이 있습니다.

## 데이터 타입

[Redis Open Source](../../operate/oss_and_stack/index.md)는 다음 데이터 타입을 구현합니다.

### 문자열

[Redis 문자열](strings/index.md)은 가장 기본적인 Redis 데이터 타입으로 바이트 시퀀스를 나타냅니다. 자세한 내용은 다음을 참고하세요.

- [Redis 문자열 개요](strings/index.md)
- [Redis 문자열 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=string)

#### 비트필드

[Redis 비트필드](strings/bitfields.md)는 문자열 값에 여러 카운터를 효율적으로 인코딩합니다. 비트필드는 원자적인 가져오기, 설정, 증가 연산을 제공하고 여러 오버플로 정책을 지원합니다. 자세한 내용은 다음을 참고하세요.

- [Redis 비트필드 개요](strings/bitfields.md)
- [`BITFIELD`](https://redis.io/docs/latest/commands/bitfield/) 명령.

#### 비트맵

[Redis 비트맵](strings/bitmaps.md)을 사용하면 문자열에 비트 단위 연산을 수행할 수 있습니다. 자세한 내용은 다음을 참고하세요.

- [Redis 비트맵 개요](strings/bitmaps.md)
- [Redis 비트맵 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=bitmap)

### 배열

[Redis 배열](arrays.md)은 인덱스로 주소를 지정할 수 있는 희소한 문자열 시퀀스입니다. 자세한 내용은 다음을 참고하세요.

- [Redis 배열 개요](arrays.md)
- [Redis 배열 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=array)

### 지리 공간 인덱스

[Redis 지리 공간 인덱스](geospatial.md)는 주어진 지리적 반경이나 경계 상자 안에 있는 위치를 찾는 데 유용합니다. 자세한 내용은 다음을 참고하세요.

- [Redis 지리 공간 인덱스 개요](geospatial.md)
- [Redis 지리 공간 인덱스 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=geo)

### 해시

[Redis 해시](hashes.md)는 필드-값 쌍의 모음으로 모델링된 레코드 타입입니다. 따라서 Redis 해시는 [Python 딕셔너리](https://docs.python.org/3/tutorial/datastructures.html#dictionaries), [Java HashMap](https://docs.oracle.com/javase/8/docs/api/java/util/HashMap.html), [Ruby 해시](https://ruby-doc.org/core-3.1.2/Hash.html)와 비슷합니다. 자세한 내용은 다음을 참고하세요.

- [Redis 해시 개요](hashes.md)
- [Redis 해시 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=hash)

### JSON

[Redis JSON](json/index.md)은 널리 쓰이는 [JSON](https://www.json.org/json-en.html) 텍스트 파일 형식에 대응하는 구조화된 계층형 배열과 키-값 객체를 제공합니다. JSON 텍스트를 Redis 객체로 가져와 개별 데이터 요소에 접근하고 수정하고 쿼리할 수 있습니다. 자세한 내용은 다음을 참고하세요.

- [Redis JSON 개요](json/index.md)
- [JSON 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=json)

### 리스트

[Redis 리스트](lists.md)는 삽입 순서대로 정렬된 문자열 목록입니다. 자세한 내용은 다음을 참고하세요.

- [Redis 리스트 개요](lists.md)
- [Redis 리스트 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=list)

### 확률적 데이터 타입

이 데이터 타입을 사용하면 근사적이지만 매우 효율적인 방식으로 통계를 모으고 계산할 수 있습니다. 다음 타입을 사용할 수 있습니다.

- [블룸 필터](#bloom-filter)
- [Count-min sketch](#count-min-sketch)
- [쿠쿠 필터](#cuckoo-filter)
- [HyperLogLog](#hyperloglog)
- [t-digest](#t-digest)
- [Top-K](#top-k)

#### 블룸 필터

[Redis 블룸 필터](probabilistic/bloom-filter.md)를 사용하면 집합에 요소가 있는지 없는지 확인할 수 있습니다. 자세한 내용은 다음을 참고하세요.

- [Redis 블룸 필터 개요](probabilistic/bloom-filter.md)
- [블룸 필터 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=bf)

#### Count-min sketch

[Redis Count-min sketch](probabilistic/count-min-sketch.md)는 값 스트림에서 데이터 포인트의 빈도를 추정합니다. 자세한 내용은 다음을 참고하세요.

- [Redis Count-min sketch 개요](probabilistic/count-min-sketch.md)
- [Count-min sketch 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=cms)

#### 쿠쿠 필터

[Redis 쿠쿠 필터](probabilistic/cuckoo-filter.md)를 사용하면 집합에 요소가 있는지 없는지 확인할 수 있습니다. [블룸 필터](#bloom-filter)와 비슷하지만 기능과 성능 사이의 절충이 조금 다릅니다. 자세한 내용은 다음을 참고하세요.

- [Redis 쿠쿠 필터 개요](probabilistic/cuckoo-filter.md)
- [쿠쿠 필터 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=cf)

#### HyperLogLog

[Redis HyperLogLog](probabilistic/hyperloglogs.md) 데이터 구조는 큰 집합의 카디널리티(즉 요소 수)를 확률적으로 추정합니다. 자세한 내용은 다음을 참고하세요.

- [Redis HyperLogLog 개요](probabilistic/hyperloglogs.md)
- [Redis HyperLogLog 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=hyperloglog)

#### t-digest

[Redis t-digest](probabilistic/t-digest.md) 구조는 데이터 값 스트림에서 백분위수를 추정합니다. 자세한 내용은 다음을 참고하세요.

- [Redis t-digest 개요](probabilistic/t-digest.md)
- [t-digest 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=tdigest)

#### Top-K

[Redis Top-K](probabilistic/top-k.md) 구조는 값 스트림에서 데이터 포인트의 순위를 추정합니다. 자세한 내용은 다음을 참고하세요.

- [Redis Top-K 개요](probabilistic/top-k.md)
- [Top-K 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=topk)

### 집합

[Redis 집합](sets.md)은 자주 쓰는 프로그래밍 언어의 집합(예: [Java HashSet](https://docs.oracle.com/javase/7/docs/api/java/util/HashSet.html), [Python 집합](https://docs.python.org/3.10/library/stdtypes.html#set-types-set-frozenset) 등)처럼 동작하는, 순서 없는 고유 문자열 모음입니다. Redis 집합에서는 O(1) 시간에(다시 말해 집합의 요소 수와 관계없이) 추가, 제거, 존재 여부 확인을 할 수 있습니다. 자세한 내용은 다음을 참고하세요.

- [Redis 집합 개요](sets.md)
- [Redis 집합 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=set)

### 정렬 집합

[Redis 정렬 집합](sorted-sets.md)은 각 문자열에 연결된 점수로 순서를 유지하는 고유 문자열 모음입니다. 자세한 내용은 다음을 참고하세요.

- [Redis 정렬 집합 개요](sorted-sets.md)
- [Redis 정렬 집합 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=sorted-set)

### 스트림

[Redis 스트림](streams/index.md)은 추가 전용 로그처럼 동작하는 데이터 구조입니다. 스트림은 이벤트를 발생한 순서대로 기록한 다음 처리하도록 배포하는 데 도움이 됩니다. 자세한 내용은 다음을 참고하세요.

- [Redis 스트림 개요](streams/index.md)
- [Redis 스트림 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=stream)

### 시계열

[Redis 시계열](timeseries/index.md) 구조를 사용하면 타임스탬프가 있는 데이터 포인트를 저장하고 쿼리할 수 있습니다. 자세한 내용은 다음을 참고하세요.

- [Redis 시계열 개요](timeseries/index.md)
- [시계열 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=timeseries)

### 벡터 집합

[Redis 벡터 집합](vector-sets/index.md)은 고차원 벡터 데이터를 관리하도록 설계된 특수한 데이터 타입으로, Redis 안에서 빠르고 효율적인 벡터 유사도 검색을 가능하게 합니다. 벡터 집합은 각 벡터가 다차원 공간의 데이터 포인트를 나타내는 머신 러닝, 추천 시스템, 시맨틱 검색 사용 사례에 최적화되어 있습니다. 벡터 집합은 [HNSW](https://en.wikipedia.org/wiki/Hierarchical_navigable_small_world)(hierarchical navigable small world) 알고리즘을 지원하므로 코사인 유사도 지표를 바탕으로 벡터를 저장하고 인덱싱하고 쿼리할 수 있습니다. 벡터 집합으로 Redis는 벡터 유사도와 구조화된 [필터](vector-sets/filtered-search.md)를 결합하는 하이브리드 검색을 네이티브로 지원합니다. 자세한 내용은 다음을 참고하세요.

- [Redis 벡터 집합 개요](vector-sets/index.md)
- [Redis 벡터 집합 명령 레퍼런스](https://redis.io/docs/latest/commands/?group=vector_set)

흔한 작업에 어떤 범용 데이터 타입이 가장 좋은지에 관한 조언은 [데이터 타입 비교](compare-data-types.md)를 참고하세요.

## 확장 추가하기

포함된 데이터 타입이 제공하는 기능을 확장하려면 다음 방법 중 하나를 사용하세요.

1. 직접 [Lua 서버 측 함수](../programmability/index.md)를 작성합니다.
1. [모듈 API](../reference/modules/index.md)로 직접 Redis 모듈을 작성하거나 [커뮤니티 지원 모듈](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/)을 살펴봅니다.
