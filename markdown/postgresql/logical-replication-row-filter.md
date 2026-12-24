<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-row-filter.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.4. 행 필터 {#LOGICAL-REPLICATION-ROW-FILTER}

기본적으로 발행된 모든 테이블의 모든 데이터가 해당 구독자로 복제됩니다. *행 필터*를 사용하여 복제되는 데이터를 줄일 수 있습니다. 사용자는 동작, 보안 또는 성능상의 이유로 행 필터를 사용할 수 있습니다. 발행된 테이블에 행 필터가 설정되어 있으면, 행의 데이터가 행 필터 표현식을 충족하는 경우에만 행이 복제됩니다. 이를 통해 테이블 집합을 부분적으로 복제할 수 있습니다. 행 필터는 테이블별로 정의합니다. 데이터를 걸러 내야 하는 발행된 각 테이블의 이름 뒤에 `WHERE` 절을 사용합니다. `WHERE` 절은 괄호로 묶어야 합니다. 자세한 내용은 [CREATE PUBLICATION](sql-createpublication.md)을 참고하세요.

## 29.4.1. 행 필터 규칙 {#LOGICAL-REPLICATION-ROW-FILTER-RULES}

행 필터는 변경 사항을 발행하기 *전에* 적용됩니다. 행 필터가 `false`나 `NULL`로 평가되면 행이 복제되지 않습니다. `WHERE` 절 표현식은 복제 연결에 사용되는 것과 같은 역할(즉, [CREATE SUBSCRIPTION](sql-createsubscription.md)의 [`CONNECTION`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-CONNECTION) 절에 지정한 역할)로 평가됩니다. 행 필터는 `TRUNCATE` 명령에 효과가 없습니다.

## 29.4.2. 표현식 제한 {#LOGICAL-REPLICATION-ROW-FILTER-RESTRICTIONS}

`WHERE` 절에는 단순한 표현식만 사용할 수 있습니다. 사용자 정의 함수, 연산자, 타입, 콜레이션, 시스템 열 참조 또는 불변(immutable)이 아닌 내장 함수는 포함할 수 없습니다.

발행물이 `UPDATE`나 `DELETE` 작업을 발행하면, 행 필터 `WHERE` 절에는 복제 ID에 포함되는 열만 있어야 합니다([`REPLICA IDENTITY`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY) 참고). 발행물이 `INSERT` 작업만 발행하면 행 필터 `WHERE` 절에 모든 열을 사용할 수 있습니다.

## 29.4.3. UPDATE 변환 {#LOGICAL-REPLICATION-ROW-FILTER-TRANSFORMATIONS}

`UPDATE`를 처리할 때마다 이전 행과 새 행 모두에 대해(즉, 업데이트 전후의 데이터를 사용하여) 행 필터 표현식을 평가합니다. 두 평가가 모두 `true`이면 `UPDATE` 변경을 복제합니다. 두 평가가 모두 `false`이면 변경을 복제하지 않습니다. 이전 행과 새 행 중 하나만 행 필터 표현식과 일치하면, 데이터 불일치를 피하기 위해 `UPDATE`를 `INSERT`나 `DELETE`로 변환합니다. 구독자의 행은 발행자의 행 필터 표현식이 정의하는 것을 반영해야 합니다.

이전 행은 행 필터 표현식을 충족하지만(구독자로 전송되었음) 새 행은 충족하지 않으면, 데이터 일관성의 관점에서 이전 행을 구독자에서 제거해야 합니다. 따라서 `UPDATE`가 `DELETE`로 변환됩니다.

이전 행은 행 필터 표현식을 충족하지 않지만(구독자로 전송되지 않았음) 새 행은 충족하면, 데이터 일관성의 관점에서 새 행을 구독자에 추가해야 합니다. 따라서 `UPDATE`가 `INSERT`로 변환됩니다.

[표 29.1](#LOGICAL-REPLICATION-ROW-FILTER-TRANSFORMATIONS-SUMMARY)에 적용되는 변환이 요약되어 있습니다.

<a id="LOGICAL-REPLICATION-ROW-FILTER-TRANSFORMATIONS-SUMMARY"></a>**표 29.1. `UPDATE` 변환 요약**

| 이전 행 | 새 행 | 변환 |
| --- | --- | --- |
| 일치하지 않음 | 일치하지 않음 | 복제하지 않음 |
| 일치하지 않음 | 일치 | `INSERT` |
| 일치 | 일치하지 않음 | `DELETE` |
| 일치 | 일치 | `UPDATE` |

## 29.4.4. 파티션된 테이블 {#LOGICAL-REPLICATION-ROW-FILTER-PARTITIONED-TABLE}

발행물에 파티션된 테이블이 포함되어 있으면, 발행 매개변수 [`publish_via_partition_root`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-VIA-PARTITION-ROOT)가 어떤 행 필터를 사용할지 결정합니다. `publish_via_partition_root`가 `true`이면 *루트 파티션된 테이블의* 행 필터를 사용합니다. 그렇지 않고 `publish_via_partition_root`가 `false`(기본값)이면 각 *파티션의* 행 필터를 사용합니다.

## 29.4.5. 초기 데이터 동기화 {#LOGICAL-REPLICATION-ROW-FILTER-INITIAL-DATA-SYNC}

구독에서 기존 테이블 데이터를 복사해야 하고 발행물에 `WHERE` 절이 있으면, 행 필터 표현식을 충족하는 데이터만 구독자로 복사됩니다.

구독에 한 테이블이 서로 다른 `WHERE` 절로 발행된 여러 발행물이 있으면, 표현식 중 *어느 하나라도* 충족하는 행이 복사됩니다. 자세한 내용은 [29.4.6절](#LOGICAL-REPLICATION-ROW-FILTER-COMBINING)을 참고하세요.

!!! warning "Warning"

    초기 데이터 동기화는 기존 테이블 데이터를 복사할 때 [`publish`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH) 매개변수를 고려하지 않으므로, DML을 사용하면 복제되지 않을 일부 행이 복사될 수 있습니다. [29.10.1절](logical-replication-architecture.md#LOGICAL-REPLICATION-SNAPSHOT)을 참고하고, 예는 [29.2.2절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES)을 참고하세요.

!!! note "Note"

    구독자가 15 이전 릴리스이면, 발행물에 행 필터가 정의되어 있더라도 기존 데이터를 복사할 때 행 필터를 사용하지 않습니다. 오래된 릴리스는 전체 테이블 데이터만 복사할 수 있기 때문입니다.

## 29.4.6. 여러 행 필터 결합 {#LOGICAL-REPLICATION-ROW-FILTER-COMBINING}

구독에 같은 테이블이 (같은 [`publish`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH) 작업에 대해) 서로 다른 행 필터로 발행된 여러 발행물이 있으면, 그 표현식들을 OR로 결합하여 표현식 중 *어느 하나라도* 충족하는 행이 복제됩니다. 즉 다음 경우에는 같은 테이블의 다른 모든 행 필터가 불필요해집니다.

-   발행물 중 하나에 행 필터가 없습니다.

-   발행물 중 하나가 [`FOR ALL TABLES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-TABLES)를 사용하여 생성되었습니다. 이 절은 행 필터를 허용하지 않습니다.

-   발행물 중 하나가 [`FOR TABLES IN SCHEMA`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-TABLES-IN-SCHEMA)를 사용하여 생성되었고 테이블이 참조된 스키마에 속합니다. 이 절은 행 필터를 허용하지 않습니다.

## 29.4.7. 예제 {#LOGICAL-REPLICATION-ROW-FILTER-EXAMPLES}

다음 예에서 사용할 테이블을 몇 개 생성합니다.

```text
/* pub # */ CREATE TABLE t1(a int, b int, c text, PRIMARY KEY(a,c));
/* pub # */ CREATE TABLE t2(d int, e int, f int, PRIMARY KEY(d));
/* pub # */ CREATE TABLE t3(g int, h int, i int, PRIMARY KEY(g));
```

발행물을 몇 개 생성합니다. 발행물 `p1`에는 테이블이 하나(`t1`) 있고 그 테이블에 행 필터가 있습니다. 발행물 `p2`에는 테이블이 두 개 있습니다. 테이블 `t1`에는 행 필터가 없고 테이블 `t2`에는 행 필터가 있습니다. 발행물 `p3`에는 테이블이 두 개 있고 둘 다 행 필터가 있습니다.

```text
/* pub # */ CREATE PUBLICATION p1 FOR TABLE t1 WHERE (a > 5 AND c = 'NSW');
/* pub # */ CREATE PUBLICATION p2 FOR TABLE t1, t2 WHERE (e = 99);
/* pub # */ CREATE PUBLICATION p3 FOR TABLE t2 WHERE (d = 10), t3 WHERE (g = 10);
```

`psql`을 사용하여 각 발행물의 (정의된 경우) 행 필터 표현식을 표시할 수 있습니다.

```text
/* pub # */ \dRp+
                                         Publication p1
  Owner   | All tables | All sequences | Inserts | Updates | Deletes | Truncates | Generated columns | Via root
----------+------------+---------------+---------+---------+---------+-----------+-------------------+----------
 postgres | f          | f             | t       | t       | t       | t         | none              | f
Tables:
    "public.t1" WHERE ((a > 5) AND (c = 'NSW'::text))

                                                Publication p2
  Owner   | All tables | All sequences | Inserts | Updates | Deletes | Truncates | Generated columns | Via root
----------+------------+---------------+---------+---------+---------+-----------+-------------------+----------
 postgres | f          | f             | t       | t       | t       | t         | none              | f
Tables:
    "public.t1"
    "public.t2" WHERE (e = 99)

                                                Publication p3
  Owner   | All tables | All sequences | Inserts | Updates | Deletes | Truncates | Generated columns | Via root
----------+------------+---------------+---------+---------+---------+-----------+-------------------+----------
 postgres | f          | f             | t       | t       | t       | t         | none              | f
Tables:
    "public.t2" WHERE (d = 10)
    "public.t3" WHERE (g = 10)
```

`psql`을 사용하여 각 테이블의 (정의된 경우) 행 필터 표현식을 표시할 수 있습니다. 테이블 `t1`은 두 발행물의 멤버이지만 `p1`에서만 행 필터가 있는 것을 확인하세요. 테이블 `t2`는 두 발행물의 멤버이고 각각 다른 행 필터가 있는 것을 확인하세요.

```text
/* pub # */ \d t1
                 Table "public.t1"
 Column |  Type   | Collation | Nullable | Default
--------+---------+-----------+----------+---------
 a      | integer |           | not null |
 b      | integer |           |          |
 c      | text    |           | not null |
Indexes:
    "t1_pkey" PRIMARY KEY, btree (a, c)
Included in publications:
    "p1" WHERE ((a > 5) AND (c = 'NSW'::text))
    "p2"

/* pub # */ \d t2
                 Table "public.t2"
 Column |  Type   | Collation | Nullable | Default
--------+---------+-----------+----------+---------
 d      | integer |           | not null |
 e      | integer |           |          |
 f      | integer |           |          |
Indexes:
    "t2_pkey" PRIMARY KEY, btree (d)
Included in publications:
    "p2" WHERE (e = 99)
    "p3" WHERE (d = 10)

/* pub # */ \d t3
                 Table "public.t3"
 Column |  Type   | Collation | Nullable | Default
--------+---------+-----------+----------+---------
 g      | integer |           | not null |
 h      | integer |           |          |
 i      | integer |           |          |
Indexes:
    "t3_pkey" PRIMARY KEY, btree (g)
Included in publications:
    "p3" WHERE (g = 10)
```

구독자 노드에서 발행자의 테이블과 정의가 같은 테이블 `t1`을 생성하고, 발행물 `p1`을 구독하는 구독 `s1`도 생성합니다.

```text
/* sub # */ CREATE TABLE t1(a int, b int, c text, PRIMARY KEY(a,c));
/* sub # */ CREATE SUBSCRIPTION s1
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=s1'
/* sub - */ PUBLICATION p1;
```

행을 몇 개 삽입합니다. 발행물 `p1`의 `t1 WHERE` 절을 충족하는 행만 복제됩니다.

```text
/* pub # */ INSERT INTO t1 VALUES (2, 102, 'NSW');
/* pub # */ INSERT INTO t1 VALUES (3, 103, 'QLD');
/* pub # */ INSERT INTO t1 VALUES (4, 104, 'VIC');
/* pub # */ INSERT INTO t1 VALUES (5, 105, 'ACT');
/* pub # */ INSERT INTO t1 VALUES (6, 106, 'NSW');
/* pub # */ INSERT INTO t1 VALUES (7, 107, 'NT');
/* pub # */ INSERT INTO t1 VALUES (8, 108, 'QLD');
/* pub # */ INSERT INTO t1 VALUES (9, 109, 'NSW');

/* pub # */ SELECT * FROM t1;
 a |  b  |  c
---+-----+-----
 2 | 102 | NSW
 3 | 103 | QLD
 4 | 104 | VIC
 5 | 105 | ACT
 6 | 106 | NSW
 7 | 107 | NT
 8 | 108 | QLD
 9 | 109 | NSW
(8 rows)
```

```text
/* sub # */ SELECT * FROM t1;
 a |  b  |  c
---+-----+-----
 6 | 106 | NSW
 9 | 109 | NSW
(2 rows)
```

이전 행 값과 새 행 값이 모두 발행물 `p1`의 `t1 WHERE` 절을 충족하는 데이터를 업데이트합니다. `UPDATE`는 평소처럼 변경을 복제합니다.

```text
/* pub # */ UPDATE t1 SET b = 999 WHERE a = 6;

/* pub # */ SELECT * FROM t1;
 a |  b  |  c
---+-----+-----
 2 | 102 | NSW
 3 | 103 | QLD
 4 | 104 | VIC
 5 | 105 | ACT
 7 | 107 | NT
 8 | 108 | QLD
 9 | 109 | NSW
 6 | 999 | NSW
(8 rows)
```

```text
/* sub # */ SELECT * FROM t1;
 a |  b  |  c
---+-----+-----
 9 | 109 | NSW
 6 | 999 | NSW
(2 rows)
```

이전 행 값은 발행물 `p1`의 `t1 WHERE` 절을 충족하지 않았지만 새 행 값은 충족하는 데이터를 업데이트합니다. `UPDATE`가 `INSERT`로 변환되고 변경이 복제됩니다. 구독자에서 새 행을 확인하세요.

```text
/* pub # */ UPDATE t1 SET a = 555 WHERE a = 2;

/* pub # */ SELECT * FROM t1;
  a  |  b  |  c
-----+-----+-----
   3 | 103 | QLD
   4 | 104 | VIC
   5 | 105 | ACT
   7 | 107 | NT
   8 | 108 | QLD
   9 | 109 | NSW
   6 | 999 | NSW
 555 | 102 | NSW
(8 rows)
```

```text
/* sub # */ SELECT * FROM t1;
  a  |  b  |  c
-----+-----+-----
   9 | 109 | NSW
   6 | 999 | NSW
 555 | 102 | NSW
(3 rows)
```

이전 행 값은 발행물 `p1`의 `t1 WHERE` 절을 충족했지만 새 행 값은 충족하지 않는 데이터를 업데이트합니다. `UPDATE`가 `DELETE`로 변환되고 변경이 복제됩니다. 구독자에서 행이 제거된 것을 확인하세요.

```text
/* pub # */ UPDATE t1 SET c = 'VIC' WHERE a = 9;

/* pub # */ SELECT * FROM t1;
  a  |  b  |  c
-----+-----+-----
   3 | 103 | QLD
   4 | 104 | VIC
   5 | 105 | ACT
   7 | 107 | NT
   8 | 108 | QLD
   6 | 999 | NSW
 555 | 102 | NSW
   9 | 109 | VIC
(8 rows)
```

```text
/* sub # */ SELECT * FROM t1;
  a  |  b  |  c
-----+-----+-----
   6 | 999 | NSW
 555 | 102 | NSW
(2 rows)
```

다음 예는 파티션된 테이블의 경우 발행 매개변수 [`publish_via_partition_root`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-VIA-PARTITION-ROOT)가 부모 테이블과 자식 테이블 중 어느 쪽의 행 필터를 사용할지 결정하는 방식을 보여 줍니다.

발행자에 파티션된 테이블을 생성합니다.

```text
/* pub # */ CREATE TABLE parent(a int PRIMARY KEY) PARTITION BY RANGE(a);
/* pub # */ CREATE TABLE child PARTITION OF parent DEFAULT;
```

구독자에 같은 테이블을 생성합니다.

```text
/* sub # */ CREATE TABLE parent(a int PRIMARY KEY) PARTITION BY RANGE(a);
/* sub # */ CREATE TABLE child PARTITION OF parent DEFAULT;
```

발행물 `p4`를 생성한 다음 구독합니다. 발행 매개변수 `publish_via_partition_root`를 true로 설정합니다. 파티션된 테이블(`parent`)과 파티션(`child`) 모두에 행 필터가 정의되어 있습니다.

```text
/* pub # */ CREATE PUBLICATION p4 FOR TABLE parent WHERE (a < 5), child WHERE (a >= 5)
/* pub - */ WITH (publish_via_partition_root=true);
```

```text
/* sub # */ CREATE SUBSCRIPTION s4
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=s4'
/* sub - */ PUBLICATION p4;
```

`parent`와 `child` 테이블에 값을 직접 삽입합니다. (`publish_via_partition_root`가 true이므로) `parent`의 행 필터를 사용하여 복제됩니다.

```text
/* pub # */ INSERT INTO parent VALUES (2), (4), (6);
/* pub # */ INSERT INTO child VALUES (3), (5), (7);

/* pub # */ SELECT * FROM parent ORDER BY a;
 a
---
 2
 3
 4
 5
 6
 7
(6 rows)
```

```text
/* sub # */ SELECT * FROM parent ORDER BY a;
 a
---
 2
 3
 4
(3 rows)
```

`publish_via_partition_root`에 다른 값을 사용하여 같은 테스트를 반복합니다. 발행 매개변수 `publish_via_partition_root`를 false로 설정합니다. 파티션(`child`)에 행 필터가 정의되어 있습니다.

```text
/* pub # */ DROP PUBLICATION p4;
/* pub # */ CREATE PUBLICATION p4 FOR TABLE parent, child WHERE (a >= 5)
/* pub - */ WITH (publish_via_partition_root=false);
```

```text
/* sub # */ ALTER SUBSCRIPTION s4 REFRESH PUBLICATION;
```

이전과 같이 발행자에서 삽입을 수행합니다. (`publish_via_partition_root`가 false이므로) `child`의 행 필터를 사용하여 복제됩니다.

```text
/* pub # */ TRUNCATE parent;
/* pub # */ INSERT INTO parent VALUES (2), (4), (6);
/* pub # */ INSERT INTO child VALUES (3), (5), (7);

/* pub # */ SELECT * FROM parent ORDER BY a;
 a
---
 2
 3
 4
 5
 6
 7
(6 rows)
```

```text
/* sub # */ SELECT * FROM child ORDER BY a;
 a
---
 5
 6
 7
(3 rows)
```
