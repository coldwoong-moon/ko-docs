<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-col-lists.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.5. 열 목록 {#LOGICAL-REPLICATION-COL-LISTS}

각 발행물은 각 테이블의 어떤 열을 구독자로 복제할지 선택적으로 지정할 수 있습니다. 구독자 쪽 테이블에는 적어도 발행되는 모든 열이 있어야 합니다. 열 목록을 지정하지 않으면 발행자의 모든 열이 복제됩니다. 구문에 대한 자세한 내용은 [CREATE PUBLICATION](sql-createpublication.md)을 참고하세요.

열은 동작이나 성능상의 이유로 선택할 수 있습니다. 하지만 보안을 위해 이 기능에 의존하지 마세요. 악의적인 구독자는 특별히 발행하지 않은 열에서도 데이터를 얻을 수 있습니다. 보안이 고려 사항이면 발행자 쪽에서 보호 조치를 적용할 수 있습니다.

열 목록을 지정하지 않으면 나중에 테이블에 추가하는 모든 열이 자동으로 복제됩니다. 즉 모든 열의 이름을 지정하는 열 목록이 있는 것은 열 목록이 전혀 없는 것과 같지 않습니다.

열 목록에는 단순한 열 참조만 포함할 수 있습니다. 목록에 있는 열의 순서는 보존되지 않습니다.

생성된 열도 열 목록에 지정할 수 있습니다. 이렇게 하면 발행 매개변수 [`publish_generated_columns`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-GENERATED-COLUMNS)와 관계없이 생성된 열을 발행할 수 있습니다. 자세한 내용은 [29.6절](logical-replication-gencols.md)을 참고하세요.

발행물이 [`FOR TABLES IN SCHEMA`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-TABLES-IN-SCHEMA)도 발행하는 경우 열 목록을 지정하는 것은 지원되지 않습니다.

파티션된 테이블의 경우 발행 매개변수 [`publish_via_partition_root`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-VIA-PARTITION-ROOT)가 어떤 열 목록을 사용할지 결정합니다. `publish_via_partition_root`가 `true`이면 루트 파티션된 테이블의 열 목록을 사용합니다. 그렇지 않고 `publish_via_partition_root`가 `false`(기본값)이면 각 파티션의 열 목록을 사용합니다.

발행물이 `UPDATE`나 `DELETE` 작업을 발행하면, 모든 열 목록에 테이블의 복제 ID 열이 포함되어야 합니다([`REPLICA IDENTITY`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY) 참고). 발행물이 `INSERT` 작업만 발행하면 열 목록에서 복제 ID 열을 생략할 수 있습니다.

열 목록은 `TRUNCATE` 명령에 효과가 없습니다.

초기 데이터 동기화 중에는 발행된 열만 복사됩니다. 하지만 구독자가 15 이전 릴리스이면, 초기 데이터 동기화 중에 열 목록을 무시하고 테이블의 모든 열을 복사합니다. 구독자가 18 이전 릴리스이면, 발행자에 생성된 열이 정의되어 있더라도 초기 테이블 동기화에서 생성된 열을 복사하지 않습니다.

!!! warning "경고: 여러 발행물의 열 목록 결합"

    현재 같은 테이블이 서로 다른 열 목록으로 발행된 여러 발행물로 이루어진 구독은 지원되지 않습니다. [CREATE SUBSCRIPTION](sql-createsubscription.md)은 이런 구독의 생성을 허용하지 않지만, 구독을 생성한 후 발행 쪽에서 열 목록을 추가하거나 변경하면 여전히 그런 상황이 될 수 있습니다.

    즉 이미 구독된 발행물에서 테이블의 열 목록을 변경하면 구독자 쪽에서 오류가 발생할 수 있습니다.

    구독이 이 문제의 영향을 받으면, 복제를 재개하는 유일한 방법은 발행 쪽의 열 목록 중 하나를 조정하여 모두 일치하게 한 다음, 구독을 다시 생성하거나 [`ALTER SUBSCRIPTION ... DROP PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-SETADDDROP-PUBLICATION)을 사용하여 문제가 되는 발행물 중 하나를 제거하고 다시 추가하는 것입니다.

## 29.5.1. 예제 {#LOGICAL-REPLICATION-COL-LIST-EXAMPLES}

다음 예에서 사용할 테이블 `t1`을 생성합니다.

```text
/* pub # */ CREATE TABLE t1(id int, a text, b text, c text, d text, e text, PRIMARY KEY(id));
```

발행물 `p1`을 생성합니다. 복제할 열의 수를 줄이기 위해 테이블 `t1`에 열 목록을 정의합니다. 열 목록에서 열 이름의 순서는 중요하지 않다는 점에 주목하세요.

```text
/* pub # */ CREATE PUBLICATION p1 FOR TABLE t1 (id, b, a, d);
```

`psql`을 사용하여 각 발행물의 (정의된 경우) 열 목록을 표시할 수 있습니다.

```text
/* pub # */ \dRp+
                                                Publication p1
  Owner   | All tables | All sequences | Inserts | Updates | Deletes | Truncates | Generated columns | Via root
----------+------------+---------------+---------+---------+---------+-----------+-------------------+----------
 postgres | f          | f             | t       | t       | t       | t         | none              | f
Tables:
    "public.t1" (id, a, b, d)
```

`psql`을 사용하여 각 테이블의 (정의된 경우) 열 목록을 표시할 수 있습니다.

```text
/* pub # */ \d t1
                 Table "public.t1"
 Column |  Type   | Collation | Nullable | Default
--------+---------+-----------+----------+---------
 id     | integer |           | not null |
 a      | text    |           |          |
 b      | text    |           |          |
 c      | text    |           |          |
 d      | text    |           |          |
 e      | text    |           |          |
Indexes:
    "t1_pkey" PRIMARY KEY, btree (id)
Included in publications:
    "p1" (id, a, b, d)
```

구독자 노드에서, 이제 발행자 테이블 `t1`에 있던 열의 일부만 필요한 테이블 `t1`을 생성하고, 발행물 `p1`을 구독하는 구독 `s1`도 생성합니다.

```text
/* sub # */ CREATE TABLE t1(id int, b text, a text, d text, PRIMARY KEY(id));
/* sub # */ CREATE SUBSCRIPTION s1
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=s1'
/* sub - */ PUBLICATION p1;
```

발행자 노드에서 테이블 `t1`에 행을 몇 개 삽입합니다.

```text
/* pub # */ INSERT INTO t1 VALUES(1, 'a-1', 'b-1', 'c-1', 'd-1', 'e-1');
/* pub # */ INSERT INTO t1 VALUES(2, 'a-2', 'b-2', 'c-2', 'd-2', 'e-2');
/* pub # */ INSERT INTO t1 VALUES(3, 'a-3', 'b-3', 'c-3', 'd-3', 'e-3');
/* pub # */ SELECT * FROM t1 ORDER BY id;
 id |  a  |  b  |  c  |  d  |  e
----+-----+-----+-----+-----+-----
  1 | a-1 | b-1 | c-1 | d-1 | e-1
  2 | a-2 | b-2 | c-2 | d-2 | e-2
  3 | a-3 | b-3 | c-3 | d-3 | e-3
(3 rows)
```

발행물 `p1`의 열 목록에 있는 데이터만 복제됩니다.

```text
/* sub # */ SELECT * FROM t1 ORDER BY id;
 id |  b  |  a  |  d
----+-----+-----+-----
  1 | b-1 | a-1 | d-1
  2 | b-2 | a-2 | d-2
  3 | b-3 | a-3 | d-3
(3 rows)
```
