<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/best-practices/scalable-query-best-practices/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Search 성능을 위한 모범 사례

!!! note "참고"

    Redis Software 또는 Redis Cloud를 사용한다면 [확장 가능한 Redis Search를 위한 모범 사례](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/search/scalable-query-best-practices/) 페이지를 참고하세요.

## 체크리스트

다음은 Redis Search의 좋은 성능을 보장하기 위한 몇 가지 기본 단계입니다.

- 쿼리 패턴을 염두에 두고 Redis 데이터 모델을 만듭니다.
- [크기 산정 계산기](https://redis.io/redisearch-sizing-calculator/)를 사용하여 Redis 아키텍처의 크기가 예상 부하에 맞게 산정되었는지 확인합니다.
- 예상 최대 부하를 지원하기에 충분한 리소스(RAM, CPU, 네트워크)를 갖춘 Redis 노드를 프로비저닝합니다.
- [`FT.INFO`](https://redis.io/docs/latest/commands/ft.info)와 [`FT.PROFILE`](https://redis.io/docs/latest/commands/ft.profile/) 출력에서 이상 징후나 오류를 검토합니다.
- 테스트 환경에서 실제 쿼리와 [memtier_benchmark](https://github.com/redislabs/memtier_benchmark) 또는 사용자 정의 부하 애플리케이션으로 생성한 부하를 사용하여 부하 테스트를 수행합니다.

## 인덱싱 고려 사항

### 일반

- 일치만 필요한 사용 사례에서는 [`NUMERIC`](../indexing/field-and-type-options.md#numeric-fields)보다 [`TAG`](../indexing/field-and-type-options.md#tag-fields)를 우선합니다.
- 전문 기능이 필요하지 않은 사용 사례(순수 일치)에서는 [`TEXT`](../indexing/field-and-type-options.md#text-fields)보다 [`TAG`](../indexing/field-and-type-options.md#tag-fields)를 우선합니다.

### 스레드를 사용하지 않는 검색

- 쿼리에서 사용하는 필드만 인덱스에 넣습니다.
- 필드가 [`SORTBY`](../advanced-concepts/sorting.md#specifying-sortby)
    쿼리에서 사용되는 경우에만 [`SORTABLE`](../advanced-concepts/sorting.md)로 만듭니다.
- [`DIALECT 2`](../advanced-concepts/dialects.md#dialect-2)를 사용합니다.

### 스레드를 사용하는(쿼리 성능 계수, QPF) 검색

- 쿼리 필드와 프로젝션 필드(`RETURN` 또는 `LOAD`)를 모두 인덱스에 넣습니다.
- 모든 필드를 `SORTABLE`로 설정합니다.
- TAG 필드를 [UNF](../advanced-concepts/sorting.md#normalization-unf-option)로 설정합니다.
- 선택 사항: 사용 사례가 지원하면 `TEXT` 필드를 `NOSTEM`으로 설정합니다.
- [`DIALECT 2`](../advanced-concepts/dialects.md#dialect-2)를 사용합니다.

## 쿼리 최적화

- 큰 결과 집합을 반환하지 않습니다. `CURSOR` 또는 `LIMIT`를 사용합니다.
- 와일드카드 검색을 피합니다.
- 모든 필드를 프로젝션하지 않습니다(예: `LOAD *`). 인덱스 스키마에 포함된 필드만 프로젝션합니다.
- 쿼리가 오래 실행되면 스레딩(쿼리 성능 계수)을 활성화하여 Redis 메인 스레드에 대한 경합을 줄입니다.

## 성능 검증하기(`FT.PROFILE`)

[`FT.PROFILE`](https://redis.io/docs/latest/commands/ft.profile/) 출력을 분석하여 쿼리 실행에 대한 통찰을 얻을 수 있습니다.
분석할 수 있는 정보 항목은 다음과 같습니다.

- 총 실행 시간
- 샤드별 실행 시간
- 조정 시간(다중 샤드 환경)
- `UNION`과 `INTERSECT` 같은 기본 구성 요소로 나눈 쿼리의 세부 내역
- `TIMEOUT` 같은 경고

## 안티패턴

Redis Search에서 인덱스를 설계하고 쿼리할 때 특정 관행은 성능, 확장성, 유지 보수성을 저해할 수 있습니다. 다음은 피해야 할 일반적인 안티패턴입니다.

- **큰 문서**: 지나치게 큰 문서를 Redis에 저장하면 데이터 검색이 느려지고 메모리 사용량이 늘어납니다. 가능하면 데이터를 더 작고 초점이 분명한 레코드로 나눕니다.
- **깊게 중첩된 필드**: 깊게 중첩된 JSON 필드를 검색하거나 인덱싱하는 것은 계산 비용이 많이 듭니다. 더 나은 성능을 위해 더 평평한 스키마를 사용합니다.
- **큰 결과 집합**: 불필요하게 큰 결과 집합을 가져오면 메모리와 네트워크 리소스에 부담이 됩니다. 필요한 것으로만 결과를 제한합니다.
- **와일드카드 사용**: 쿼리에서 와일드카드 패턴을 무분별하게 사용하면, 특히 인덱스 크기가 큰 경우 크고 비효율적인 스캔이 발생할 수 있습니다.
- **큰 프로젝션**: 쿼리 결과에 지나치게 많은 필드를 포함하면 메모리 오버헤드가 늘어나고 쿼리 실행이 느려집니다. 프로젝션을 필수 필드로 제한합니다.

다음 예제는 안티패턴 인덱스 스키마와 쿼리를 보여 주고, 이어서 Redis Search로 확장할 수 있도록 설계한 수정 버전을 보여 줍니다.

### 안티패턴 인덱스 스키마

다음 스키마는 확장성과 성능에 문제를 일으킵니다.

```sh
FT.CREATE jsonidx:profiles ON JSON PREFIX 1 profiles: 
          SCHEMA $.tags.* as t NUMERIC SORTABLE 
                 $.firstName as name TEXT 
                 $.location as loc GEO
```

문제점은 다음과 같습니다.

- 최소한의 스키마 정의: 스키마가 빈약하고 자주 쿼리할 수 있는 `lastName`, `id`, `version` 같은 필드가 없습니다. 그 결과 이러한 필드를 별도로 가져오는 추가 작업이 필요해져 효율성이 떨어집니다.
- 텍스트 필드에 `SORTABLE` 플래그 누락: 정렬할 수 없는 필드에 대한 정렬 연산에는 전문 처리가 필요하며, 이는 느립니다.
- 와일드카드 인덱싱: `$.tags.*`는 광범위한 인덱스를 만들어 과도한 메모리 사용과 쿼리 성능 저하로 이어질 수 있습니다.

### 안티패턴 쿼리

다음 쿼리는 비효율적이며 수직 확장에 최적화되어 있지 않습니다.

```sh
FT.AGGREGATE jsonidx:profiles '@t:[1299 1299]' LOAD * LIMIT 0 10
```

문제점은 다음과 같습니다.

- 와일드카드 프로젝션(`LOAD *`): 결과 집합의 모든 필드를 가져오는 것은 비효율적이며, 특히 문서가 큰 경우 메모리 사용량이 늘어납니다.
- 불필요한 필드: 현재 작업에 필요하지 않은 필드도 가져오므로 실행이 느려집니다.
- 고급 쿼리 구문 부재: 쿼리 방언을 지정하거나 태그 같은 기능을 활용하지 않으면 쿼리가 불필요한 계산을 수행할 수 있습니다.

### 개선된 인덱스 스키마

다음은 수직 확장을 위한 모범 사례를 따르는 최적화된 스키마입니다.

```sh
FT.CREATE jsonidx:profiles ON JSON PREFIX 1 profiles: 
          SCHEMA $.tags.* as t NUMERIC SORTABLE 
                 $.firstName as name TEXT NOSTEM SORTABLE 
                 $.lastName as lastname TEXT NOSTEM SORTABLE 
                 $.location as loc GEO SORTABLE 
                 $.id as id TAG SORTABLE UNF 
                 $.ver as ver TAG SORTABLE UNF
```

개선 사항은 다음과 같습니다.

- 텍스트 필드의 `NOSTEM`: `firstName`과 `lastName` 같은 필드의 어간 추출을 막아 정확한 일치를 허용합니다(예: "Smith"는 그대로 "Smith"로 유지).
- 확장된 스키마: `lastName`, `id`, `version`처럼 자주 쿼리하는 필드를 추가하여, 쿼리 후 데이터를 가져올 필요를 줄여 쿼리를 더 효율적으로 만듭니다.
- `TAG` 필드: `id`와 `ver`를 `TAG` 필드로 정의하여 정확한 일치를 통한 빠른 필터링을 지원합니다.
- 관련된 모든 필드에 `SORTABLE`: 전문 스캔 없이 정렬 연산이 효율적으로 이루어지도록 합니다.

개선된 스키마에서는 `$.tags.* as t NUMERIC SORTABLE`이 괜찮은데 이전에는 왜 그렇지 않았는지 궁금할 수 있습니다.
`$.tags.*`를 포함하는 것은 다음과 같은 경우에 괜찮습니다.

- 목적이 분명한 경우: 숫자 범위 필터링이나 특정 값 일치처럼 쿼리에서 실제로 사용됩니다.
- 스키마의 다른 필드가 이를 보완하는 경우: 이러한 필드가 모든 쿼리 작업에서 `$.tags.*`에 과도하게 의존하는 것을 줄여 부하를 더 고르게 분산합니다.
- 프로젝션과 제한을 신중하게 관리하는 경우: `$.tags.*`를 사용하는 쿼리는 불필요한 필드를 로드하거나 지나치게 큰 결과 집합을 반환하지 않아야 합니다.

### 개선된 쿼리

다음 쿼리는 수직 확장에 더 적합합니다.

```sh
FT.AGGREGATE jsonidx:profiles '@t:[1299 1299]' 
                LOAD 6 id t name lastname loc ver 
                LIMIT 0 10
                DIALECT 2
```

개선 사항은 다음과 같습니다.

- 대상을 좁힌 프로젝션: `LOAD` 절에서 필수 필드(`id, t, name, lastname, loc, ver`)만 지정하여 메모리와 네트워크 오버헤드를 줄입니다.
- 제한된 결과: `LIMIT` 절은 쿼리가 처음 10개의 결과만 가져오도록 하여 큰 결과 집합을 피합니다.
- [`DIALECT 2`](../advanced-concepts/dialects.md#dialect-2): 최신 Redis Search 구문과 기능을 활성화하여 최신 기능과의 호환성을 보장합니다.
