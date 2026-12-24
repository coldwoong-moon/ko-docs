<!-- 원문: https://redis.io/docs/latest/develop/data-types/compare-data-types/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 데이터 타입 비교

작업에 가장 알맞은 Redis 데이터 타입을 선택합니다.

Redis는 데이터를 저장하는 다양한 데이터 타입을 제공합니다. 다음은 특정 목적에 고도로 특화된 타입입니다.

- [지리 공간](geospatial.md): 지리 공간 쿼리를 위해 좌표가 연결된 문자열을 저장합니다.
- [확률적 데이터 타입](probabilistic/index.md): 큰 데이터셋의 근사 개수와 그 밖의 통계를 유지합니다.
- [시계열](timeseries/index.md): 실수 값 데이터 포인트를 수집 시각과 함께 저장합니다.
- [벡터 집합](vector-sets/index.md): 벡터 유사도 쿼리를 위해 벡터 데이터(와 선택적 메타데이터)가 연결된 문자열을 저장합니다.

나머지 데이터 타입은 더 범용적입니다.

- [문자열](strings/index.md): 텍스트나 바이너리 데이터를 저장합니다.
- [배열](arrays.md): 정수 인덱스로 주소를 지정하는 문자열을 저장하며, 희소 인덱스와 서버 측 집계를 지원합니다.
- [해시](hashes.md): 단일 키 안에 키-값 쌍을 저장합니다.
- [JSON](json/index.md): 널리 쓰이는 [JSON](https://www.json.org/json-en.html) 텍스트 파일 형식에 대응하는 구조화된 계층형 배열과 키-값 객체를 저장합니다.
- [리스트](lists.md): 간단한 문자열 시퀀스를 저장합니다.
- [집합](sets.md): 고유 문자열의 모음을 저장합니다.
- [정렬 집합](sorted-sets.md): 점수가 연결된 고유 문자열의 모음을 저장합니다.
- [스트림](streams/index.md): 각각 필드-값 쌍 집합을 가진 항목의 시퀀스를 저장합니다.

범용 데이터 타입은 기능이 일부 겹치며, 실제로 문자열과 약간의 창의력만으로 어느 것이든 흉내 낼 수 있을 것입니다. 그러나 각 데이터 타입은 성능, 메모리 사용량, 기능 면에서 서로 다른 절충을 제공합니다. 이 안내는 작업에 가장 알맞은 데이터 타입을 고르는 데 도움을 줍니다.

## 데이터 타입의 특징

아래 절에서는 각 데이터 타입의 특징을 요약합니다.

### 문자열

- **구조**: 구조화되지 않은 텍스트/바이너리 데이터 또는 간단한 카운터, 비트 집합, 정수 모음.
- **연산**: 가져오기, 설정, 덧붙이기, 증가, 감소, 비트 단위 연산.
- **적합한 용도**: 비정형 문서, 카운터, 플래그, 비트맵.

문자열은 주로 내부 구조를 애플리케이션이 직접 관리하는 텍스트나 바이너리 데이터 덩어리를 저장하는 데 유용합니다. 그러나 문자열 안의 비트 범위에 접근해 비트 집합, 정수, 부동소수점 숫자로 사용하는 연산도 지원합니다.

### 배열

- **구조**: 인덱스로 주소를 지정할 수 있는 희소한 문자열 시퀀스.
- **연산**: 가져오기, 설정, 삭제, 범위 읽기, 범위 스캔, 순차 삽입, 집계.
- **적합한 용도**: 이벤트 로그, 링 버퍼, 센서 측정값, 그 밖에 추가가 많거나 희소한 시퀀스.

배열은 정수 인덱스로 주소를 지정하는 값을 저장하므로 배열의 논리적 크기와 관계없이 임의 접근이 O(1)입니다. 배열은 희소하므로 인덱스 1,000,000에 요소를 설정해도 그 사이의 빈 슬롯 백만 개에 메모리를 할당하지 않으며, 따라서 인덱스 간격이 커도 비용이 적습니다. 배열은 *논리적 길이*(설정된 가장 높은 인덱스에 1을 더한 값, [`ARLEN`](https://redis.io/docs/latest/commands/arlen/)이 반환)와 *요소 수*(비어 있지 않은 슬롯의 수, [`ARCOUNT`](https://redis.io/docs/latest/commands/arcount/)가 반환)를 구분합니다.

직접 인덱스 접근 외에도 배열은 [`ARINSERT`](https://redis.io/docs/latest/commands/arinsert/)를 통한 순차 삽입을 지원하며, 이때 내부 커서가 자동으로 전진합니다. [`ARSEEK`](https://redis.io/docs/latest/commands/arseek/)로 커서 위치를 옮길 수 있어 유연한 추가 패턴이 가능합니다. [`ARRING`](https://redis.io/docs/latest/commands/arring/)은 링 버퍼 패턴을 명시적으로 만듭니다. 고정 크기로 나눈 나머지 위치에 값을 삽입하며, 버퍼가 가득 차면 처음으로 돌아가 가장 오래된 항목을 덮어씁니다. [`AROP`](https://redis.io/docs/latest/commands/arop/)은 각 요소를 개별적으로 가져오지 않고 범위를 한 번 훑어 집계(합, 최소, 최대, 비트 단위 연산, 값 일치)를 수행합니다.

### 해시

- **구조**: 키-값 쌍의 모음.
- **연산**: 가져오기, 설정, 삭제, 증가, 감소, 쿼리.
- **적합한 용도**: 필드 수가 적은 간단한 객체.

해시는 주로 중첩되거나 복잡하게 구조화되지 않은, 필드 수가 적은 객체를 저장하는 데 유용합니다. 그러나 해시에 저장할 수 있는 필드 수에는 실질적인 제한이 없으므로 애플리케이션 안에서 여러 가지 방식으로 해시를 사용할 수 있습니다. 필드 값은 문자열이지만, 해시는 이를 정수나 부동소수점 숫자로 취급해 간단한 산술 연산을 수행하는 명령을 제공합니다. 개별 해시 필드에 만료를 설정할 수 있고, [Redis Search](../ai/search-and-query/index.md)로 해시 문서를 인덱싱하고 쿼리할 수도 있습니다.

### JSON

- **구조**: 널리 쓰이는 [JSON](https://www.json.org/json-en.html) 텍스트 파일 형식에 대응하는 계층형 배열과 키-값 객체.
- **연산**: 가져오기, 설정, 업데이트, 삭제, 쿼리.
- **적합한 용도**: 필드가 많고 복잡하게 중첩된 객체.

JSON은 중첩 필드와 배열로 풍부한 데이터 모델링 기능을 제공합니다. 간단한 경로 구문으로 JSON 문서 안의 데이터 가운데 어떤 부분 집합에든 접근할 수 있습니다. 또한 JSON은 해시에 비해 더 강력하고 유연한 [Redis Search](../ai/search-and-query/index.md) 기능을 제공합니다.

### 리스트

- **구조**: 간단한 문자열 시퀀스.
- **연산**: 넣기, 꺼내기, 가져오기, 설정, 자르기.
- **적합한 용도**: 큐, 스택, 로그, 그 밖의 선형 데이터 구조.

리스트는 문자열 값의 시퀀스를 저장합니다. 헤드나 테일에서 적은 수의 요소를 추가하고 제거하는 데 최적화되어 있어 큐, 스택, 덱을 구현하기에 매우 효율적입니다.

### 집합

- **구조**: 고유 문자열의 모음.
- **연산**: 추가, 제거, 멤버십 확인, 교집합, 합집합, 차집합.
- **적합한 용도**: 연결된 데이터가 없는 고유 항목.

집합은 고유 문자열의 모음을 저장합니다. 멤버십을 확인하고 요소를 추가하고 제거하는 효율적인 연산을 제공합니다. 교집합, 합집합, 차집합 같은 집합 연산도 지원합니다. 개별 집합 멤버에 만료를 지정할 수 있습니다.

### 정렬 집합

- **구조**: 점수가 연결된 고유 문자열의 모음.
- **연산**: 추가, 제거, 멤버십 확인, 점수나 순위로 범위 가져오기.
- **적합한 용도**: 점수가 있는 고유 항목 또는 순서 있는 컬렉션.

정렬 집합은 점수가 연결된 고유 문자열의 모음을 저장합니다. 점수를 기준으로 한 효율적인 범위 쿼리에 최적화되어 있어 우선순위 큐와 그 밖의 순서 있는 컬렉션을 구현하는 데 유용합니다.

### 스트림

- **구조**: 각각 필드-값 쌍 집합을 가진 항목의 시퀀스.
- **연산**: 추가, 읽기, 자르기.
- **적합한 용도**: 로그 데이터, 시계열, 그 밖의 추가 전용 구조.

스트림은 각각 필드-값 쌍 집합을 가진 항목의 시퀀스를 저장합니다. 새 항목을 추가하고 순서대로 읽는 데 최적화되어 있어 로그 데이터, 시계열, 그 밖의 추가 전용 데이터 구조를 구현하는 데 유용합니다. 또한 여러 독자를 관리하고 최소 한 번 전달을 보장하는 소비자 그룹을 기본으로 지원합니다.

## 데이터 타입 선택하기

아래 절에서는 특정 작업에 대한 각 데이터 타입의 장단점을 살펴봅니다. 한 데이터 타입을 다른 것보다 선호할 미묘한 이유가 많을 수 있으므로, 이 제안은 엄격한 처방이 아니라 "경험칙"으로 여기세요. 메모리 사용량도 그 이유 중 하나입니다. 레코드 하나가 문자열, 해시, JSON 문서로 각각 메모리를 얼마나 필요로 하는지 비교하려면 [메모리 사용량 비교](#compare-memory-use)의 계산기를 사용하세요.

### 문서

문서 데이터는 보통 문자열, 해시, JSON 타입으로 저장합니다. 일반적으로 JSON이 메모리와 처리 요구량이 가장 높고, 해시, 문자열이 그 뒤를 잇습니다. 아래 결정 트리를 작업에 가장 알맞은 데이터 타입을 고르는 안내로 사용하세요.

```yaml
id: documents-tree
scope: documents
rootQuestion: root
questions:
    root:
        text: |
            Do you need nested data structures (fields and arrays) or geospatial
            index/query with Redis Search?
        whyAsk: |
            JSON is the only document type that supports deeply nested structures and integrates with Redis Search for those structures
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use JSON"
                    id: jsonOutcome
            no:
                value: "No"
                nextQuestion: hashQuestion
    hashQuestion:
        text: |
            Do you need to index/query using Redis Search but can live
            without nested data structures and geospatial indexing?
        whyAsk: |
            Hashes support indexing and querying with lower memory overhead and faster field access than JSON
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use hashes"
                    id: hashOutcome
            no:
                value: "No"
                nextQuestion: expirationQuestion
    expirationQuestion:
        text: |
            Do you need to set expiration times on individual pieces of data
            within the document?
        whyAsk: "Of the document types, only hashes support efficient field-level access and expiration"
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use hashes"
                    id: hashOutcome
            no:
                value: "No"
                nextQuestion: fieldAccessQuestion
    fieldAccessQuestion:
        text: |
            Do you need frequent access to individual data fields within the
            document, but the fields are simple integers or bits that you can easily 
            refer to by an integer index?
        whyAsk: |
            Strings and hashes support efficient field access, but strings are more compact and efficient if you only need bit fields with integer indices
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use strings"
                    id: stringOutcome
            no:
                value: "No"
                nextQuestion: stringQuestion
    stringQuestion:
        text: |
            Do you need frequent access to individual data fields within the
            document that have string or binary data values?
        whyAsk: |
            Hashes support general field access, but strings are more compact and efficient if you don't need it
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use hashes"
                    id: hashOutcome
            no:
                value: "No"
                outcome:
                    label: "Use strings"
                    id: stringOutcome
```

#### 메모리 사용량 비교

타입마다 필요한 메모리는 데이터에 따라 다릅니다. 자신의 레코드 하나로 타입을 비교하려면 계산기를 사용하세요.

[대화형 데모](https://redis.io/docs/latest/develop/data-types/compare-data-types)

### 컬렉션

컬렉션 데이터는 보통 집합이나 정렬 집합 타입으로 저장하며, 아주 간단한 컬렉션에는 문자열도 사용할 수 있습니다. 모두 기본적인 멤버십 확인을 지원하지만 추가 기능과 절충이 다릅니다. 정렬 집합의 메모리 오버헤드와 처리 요구량이 가장 높고, 집합, 문자열이 그 뒤를 잇습니다. 아래 결정 트리를 작업에 가장 알맞은 데이터 타입을 고르는 안내로 사용하세요. 집합이나 정렬 집합의 키에 추가 정보를 저장해야 한다면, 컬렉션의 키와 일치하는 필드 이름을 가진 보조 해시나 JSON 객체를 사용할 수 있습니다.

```yaml
id: collections-tree
scope: collections
rootQuestion: root
questions:
    root:
        text: |
            Do you need to store and retrieve the keys in an arbitrary order or in
            lexicographical order?
        whyAsk: |
            Sorted sets are the only collection type that supports ordered iteration,
            which is essential if you need to access elements in a specific order
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use sorted sets"
                    id: sortedSetsOutcome
            no:
                value: "No"
                nextQuestion: extraInfo
    extraInfo:
        text: |
            Do you need to store extra information for each key AND you don't need
            set operations (union, intersection, difference)?
        whyAsk: |
            Hashes allow you to associate data with each key, but they don't support
            set operations. If you need both extra data and set operations, sets are not suitable
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use hashes"
                    id: hashesOutcome
            no:
                value: "No"
                nextQuestion: integerIndices
    integerIndices:
        text: |
            Are the keys always simple integer indices in a known range?
        whyAsk: |
            String bitmaps provide minimum memory overhead and efficient random access
            for integer indices, with bitwise operations equivalent to set operations
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use strings (bitmaps)"
                    id: stringsOutcome
            no:
                value: "No"
                outcome:
                    label: "Use sets"
                    id: setsOutcome
```

### 시퀀스

문자열이나 바이너리 데이터의 시퀀스는 보통 정렬 집합, 리스트, 스트림, 배열로 저장합니다. 특정 목적에 따라 각각 장점과 단점이 있습니다. 아래 결정 트리를 작업에 가장 알맞은 데이터 타입을 고르는 안내로 사용하세요.

```yaml
id: sequences-tree
scope: sequences
rootQuestion: root
questions:
    root:
        text: |
            Do you need to maintain an arbitrary priority order, lexicographical order,
            or perform set operations?
        whyAsk: |
            Sorted sets are the only sequence type that supports both ordering and set operations
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use sorted sets"
                    id: sortedSetsOutcome
            no:
                value: "No"
                nextQuestion: indexedAccess
    indexedAccess:
        text: |
            Do you need to address elements by a caller-chosen integer index
            (including sparse or non-contiguous indices), perform server-side
            aggregation over index ranges (sum, min, max, bitwise), or use a
            fixed-size ring buffer that overwrites the oldest entries?
        whyAsk: |
            Arrays map integer indices directly to string values with O(1) access,
            support sparse indexing without allocating the gaps, and include
            server-side aggregation and ring-buffer operations that lists and
            streams do not provide
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use arrays"
                    id: arraysOutcome
            no:
                value: "No"
                nextQuestion: timestampOrder
    timestampOrder:
        text: |
            Do you need to store and retrieve elements primarily in timestamp order
            or manage multiple consumers reading from the sequence?
        whyAsk: |
            Streams are the only sequence type that supports timestamp-based ordering
            and consumer groups for managing multiple readers with at-least-once delivery
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: "Use streams"
                    id: streamsOutcome
            no:
                value: "No"
                outcome:
                    label: "Use lists"
                    id: listsOutcome
```
