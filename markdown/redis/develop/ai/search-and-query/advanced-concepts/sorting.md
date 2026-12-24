<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/sorting/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인덱싱된 필드로 정렬하기

쿼리 결과 정렬 지원

RediSearch 0.15부터 점수 함수 메커니즘을 우회하고 서로 다른 문서 속성(필드)의 값으로 검색 결과를 직접 정렬할 수 있습니다. 정렬 필드를 쿼리에서 사용하지 않더라도 가능합니다. 예를 들어 이름으로 검색하고 성으로 정렬할 수 있습니다.

## 정렬 가능한 필드 선언하기

[`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)로 인덱스를 만들 때 `TEXT`, `TAG`, `NUMERIC`, `GEO` 속성을 `SORTABLE`로 선언할 수 있습니다. 속성이 정렬 가능하면 비교적 낮은 지연 시간으로 결과를 그 값에 따라 정렬할 수 있습니다. 속성이 정렬 가능하지 않아도 값으로 정렬할 수는 있지만 지연 시간이 늘어납니다. 예를 들어 다음 스키마를 살펴보세요.

```
FT.CREATE users SCHEMA first_name TEXT last_name TEXT SORTABLE age NUMERIC SORTABLE
```

`last_name`과 `age` 필드는 정렬 가능하지만 `first_name`은 그렇지 않습니다. 즉 이름이나 성 또는 둘 다로 검색하고, 성이나 나이로 정렬할 수 있습니다.

### 정렬 가능한 필드에 대한 참고 사항

현재 구현에서는 정렬 가능한 필드를 선언하면 정렬 중에 빠르게 접근할 수 있도록 그 내용이 인덱스의 특별한 위치에 복사됩니다. 따라서 긴 필드를 정렬 가능하게 만드는 것은 비용이 매우 크므로 주의해야 합니다.

### 정규화(UNF 옵션)

기본적으로 텍스트 필드는 정렬을 위해 저장될 때 유니코드에 안전한 방식으로 정규화되고 소문자로 변환됩니다. 예를 들어 `America`와 `america`는 정렬 측면에서 같은 것으로 간주됩니다.

`UNF`(정규화하지 않은 형태, un-normalized form) 인수를 사용하면 정규화를 비활성화하고 값의 원래 형태를 유지할 수 있습니다. 따라서 `America`가 `america`보다 앞에 옵니다.

## SORTBY 지정하기

인덱스에 정렬 가능한 필드가 있으면 (쿼리 본문 밖에서) 검색 요청에 `SORTBY` 매개변수를 추가하여 결과를 정렬할 수 있습니다. 이는 점수 함수 메커니즘을 재정의하며, 둘을 결합할 수는 없습니다. `WITHSCORES`를 `SORTBY`와 함께 지정하면 반환되는 점수는 단순히 결과 집합에서 각 결과의 상대적 위치입니다.

`SORTBY`의 구문은 다음과 같습니다.

```
SORTBY {field_name} [ASC|DESC]
```

- `field_name`은 스키마에 정의된 정렬 가능한 필드여야 합니다.

- `ASC`는 오름차순, `DESC`는 내림차순을 의미합니다.

- 기본 정렬 순서는 `ASC`입니다.

## 예제

```
> FT.CREATE users ON HASH PREFIX 1 "user" SCHEMA first_name TEXT SORTABLE last_name TEXT age NUMERIC SORTABLE

# Add some users
> HSET user1 first_name "alice" last_name "jones" age 35
> HSET user2 first_name "bob" last_name "jones" age 36

# Searching while sorting

# Searching by last name and sorting by first name
> FT.SEARCH users "@last_name:jones" SORTBY first_name DESC

# Searching by both first and last name, and sorting by age
> FT.SEARCH users "jones" SORTBY age ASC
```
