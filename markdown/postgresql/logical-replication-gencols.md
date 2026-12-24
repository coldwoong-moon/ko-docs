<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-gencols.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.6. 생성된 열 복제 {#LOGICAL-REPLICATION-GENCOLS}

일반적으로 구독자의 테이블은 발행자 테이블과 같게 정의되므로, 발행자 테이블에 [`GENERATED column`](ddl-generated-columns.md)이 있으면 구독자 테이블에도 일치하는 생성된 열이 있습니다. 이 경우 항상 구독자 테이블의 생성된 열 값이 사용됩니다.

예를 들어 아래에서 구독자 테이블의 생성된 열 값은 구독자 열의 계산에서 나온다는 점에 주목하세요.

```text
/* pub # */ CREATE TABLE tab_gen_to_gen (a int, b int GENERATED ALWAYS AS (a + 1) STORED);
/* pub # */ INSERT INTO tab_gen_to_gen VALUES (1),(2),(3);
/* pub # */ CREATE PUBLICATION pub1 FOR TABLE tab_gen_to_gen;
/* pub # */ SELECT * FROM tab_gen_to_gen;
 a | b
---+---
 1 | 2
 2 | 3
 3 | 4
(3 rows)

/* sub # */ CREATE TABLE tab_gen_to_gen (a int, b int GENERATED ALWAYS AS (a * 100) STORED);
/* sub # */ CREATE SUBSCRIPTION sub1 CONNECTION 'dbname=test_pub' PUBLICATION pub1;
/* sub # */ SELECT * FROM tab_gen_to_gen;
 a | b
---+----
 1 | 100
 2 | 200
 3 | 300
(3 rows)
```

실제로 버전 18.0 이전에는 논리적 복제가 `GENERATED` 열을 전혀 발행하지 않습니다.

하지만 생성된 열을 일반 열로 복제하는 것이 바람직할 때도 있습니다.

!!! tip "Tip"

    이 기능은 출력 플러그인을 통해 PostgreSQL이 아닌 데이터베이스로 데이터를 복제할 때, 특히 대상 데이터베이스가 생성된 열을 지원하지 않는 경우에 유용할 수 있습니다.

생성된 열은 기본적으로 발행되지 않지만, 사용자는 저장된 생성된 열을 일반 열처럼 발행하도록 선택할 수 있습니다.

이렇게 하는 방법은 두 가지입니다.

-   `PUBLICATION` 매개변수 [`publish_generated_columns`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-GENERATED-COLUMNS)를 `stored`로 설정합니다. 그러면 PostgreSQL 논리적 복제가 발행물의 테이블에 있는 현재와 미래의 저장된 생성된 열을 발행합니다.

-   테이블 [열 목록](logical-replication-col-lists.md)을 지정하여 발행할 저장된 생성된 열을 명시적으로 지명합니다.

    !!! note "Note"

        발행할 테이블 열을 결정할 때는 열 목록이 우선하며, `publish_generated_columns` 매개변수의 효과를 재정의합니다.

다음 표에서는 논리적 복제에 생성된 열이 관련될 때의 동작을 요약합니다. 생성된 열의 발행이 활성화되지 않은 경우와 활성화된 경우의 결과를 보여 줍니다.

<a id="LOGICAL-REPLICATION-GENCOLS-TABLE-SUMMARY"></a>**표 29.2. 복제 결과 요약**

| 생성된 열 발행 여부 | 발행자 테이블 열 | 구독자 테이블 열 | 결과 |
| --- | --- | --- | --- |
| 아니요 | GENERATED | GENERATED | 발행자 테이블 열이 복제되지 않습니다. 구독자 테이블의 생성된 열 값을 사용합니다. |
| 아니요 | GENERATED | 일반 | 발행자 테이블 열이 복제되지 않습니다. 구독자 테이블의 일반 열 기본값을 사용합니다. |
| 아니요 | GENERATED | --없음-- | 발행자 테이블 열이 복제되지 않습니다. 아무 일도 일어나지 않습니다. |
| 예 | GENERATED | GENERATED | 오류. 지원되지 않습니다. |
| 예 | GENERATED | 일반 | 발행자 테이블 열 값이 구독자 테이블 열로 복제됩니다. |
| 예 | GENERATED | --없음-- | 오류. 열이 구독자 테이블에 없다고 보고됩니다. |

!!! warning "Warning"

    현재 같은 테이블이 서로 다른 열 목록으로 발행된 여러 발행물로 이루어진 구독은 지원되지 않습니다. [29.5절](logical-replication-col-lists.md)을 참고하세요.

    같은 구독에서 한 발행물은 같은 테이블의 생성된 열을 발행하고 다른 발행물은 발행하지 않는 경우에도 같은 상황이 발생할 수 있습니다.

!!! note "Note"

    구독자가 18 이전 릴리스이면, 발행자에 생성된 열이 정의되어 있더라도 초기 테이블 동기화에서 생성된 열을 복사하지 않습니다.
