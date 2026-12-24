<!-- 원문: https://www.postgresql.org/docs/19/indexes-ordering.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11.4. 인덱스와 `ORDER BY` {#INDEXES-ORDERING}

인덱스는 쿼리가 반환할 행을 단순히 찾는 것 외에도, 특정한 정렬 순서로 행을 제공할 수 있습니다. 이렇게 하면 별도의 정렬 단계 없이 쿼리의 `ORDER BY` 지정을 지킬 수 있습니다. PostgreSQL이 현재 지원하는 인덱스 유형 가운데 B-tree만 정렬된 출력을 생성할 수 있습니다. 다른 인덱스 유형은 일치하는 행을 지정되지 않은, 구현에 의존하는 순서로 반환합니다.

플래너는 지정에 맞는 사용 가능한 인덱스를 스캔하거나, 물리적 순서로 테이블을 스캔하고 명시적으로 정렬하여 `ORDER BY` 지정을 만족시키는 것을 고려합니다. 테이블의 큰 부분을 스캔해야 하는 쿼리의 경우, 명시적 정렬은 순차 접근 패턴을 따르므로 디스크 I/O가 더 적게 필요하여 인덱스를 사용하는 것보다 빠를 가능성이 높습니다. 인덱스는 몇 개의 행만 가져오면 될 때 더 유용합니다. 중요한 특수한 경우는 `LIMIT n`과 결합한 `ORDER BY`입니다. 명시적 정렬은 처음 `n`개 행을 식별하기 위해 모든 데이터를 처리해야 하지만, `ORDER BY`와 일치하는 인덱스가 있으면 나머지를 전혀 스캔하지 않고 처음 `n`개 행을 직접 가져올 수 있습니다.

기본적으로 B-tree 인덱스는 null이 마지막에 오는 오름차순으로 항목을 저장합니다(그 밖에 같은 항목 사이에서는 테이블 TID를 순서를 가리는 열로 취급합니다). 이는 열 `x`에 대한 인덱스를 정방향으로 스캔하면 `ORDER BY x`(더 자세히 쓰면 `ORDER BY x ASC NULLS LAST`)를 만족하는 출력이 생성된다는 의미입니다. 인덱스를 역방향으로 스캔할 수도 있으며, 그러면 `ORDER BY x DESC`(`ORDER BY DESC`의 기본값은 `NULLS FIRST`이므로 더 자세히 쓰면 `ORDER BY x DESC NULLS FIRST`)를 만족하는 출력이 생성됩니다.

인덱스를 만들 때 `ASC`, `DESC`, `NULLS FIRST`, `NULLS LAST` 옵션을 포함하여 B-tree 인덱스의 순서를 조정할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE INDEX test2_info_nulls_low ON test2 (info NULLS FIRST);
CREATE INDEX test3_desc_index ON test3 (id DESC NULLS LAST);
```

null이 먼저 오는 오름차순으로 저장된 인덱스는 스캔하는 방향에 따라 `ORDER BY x ASC NULLS FIRST`나 `ORDER BY x DESC NULLS LAST`를 만족할 수 있습니다.

두 가지 옵션과 역방향 스캔의 가능성을 합하면 `ORDER BY`의 모든 변형을 다룰 수 있는데 왜 굳이 네 가지 옵션을 모두 제공하는지 궁금할 수 있습니다. 단일 열 인덱스에서는 옵션이 정말로 중복되지만 다중 열 인덱스에서는 유용할 수 있습니다. `(x, y)`에 대한 두 열 인덱스를 생각해 보세요. 정방향으로 스캔하면 `ORDER BY x, y`를, 역방향으로 스캔하면 `ORDER BY x DESC, y DESC`를 만족할 수 있습니다. 하지만 애플리케이션이 `ORDER BY x ASC, y DESC`를 자주 사용해야 할 수도 있습니다. 일반 인덱스로는 그 순서를 얻을 방법이 없지만, 인덱스를 `(x ASC, y DESC)`나 `(x DESC, y ASC)`로 정의하면 가능합니다.

분명히 기본이 아닌 정렬 순서를 가진 인덱스는 상당히 특수한 기능이지만, 때로는 특정 쿼리의 속도를 엄청나게 높일 수 있습니다. 그런 인덱스를 유지할 가치가 있는지는 특수한 정렬 순서가 필요한 쿼리를 얼마나 자주 사용하는지에 달려 있습니다.
