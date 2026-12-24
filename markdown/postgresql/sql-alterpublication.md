<!-- 원문: https://www.postgresql.org/docs/19/sql-alterpublication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER PUBLICATION {#SQL-ALTERPUBLICATION}

ALTER PUBLICATION: 발행물의 정의를 변경합니다

## 개요

```text
ALTER PUBLICATION name ADD publication_object [, ...]
ALTER PUBLICATION name DROP publication_drop_object [, ...]
ALTER PUBLICATION name SET { publication_object [, ...] | publication_all_object [, ... ] }
ALTER PUBLICATION name SET ( publication_parameter [= value] [, ... ] )
ALTER PUBLICATION name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER PUBLICATION name RENAME TO new_name

where publication_object is one of:

    TABLE table_and_columns [, ... ]
    TABLES IN SCHEMA { schema_name | CURRENT_SCHEMA } [, ... ]

and publication_all_object is one of:

    ALL TABLES [ EXCEPT ( except_table_object [, ... ] ) ]
    ALL SEQUENCES

and publication_drop_object is one of:

    TABLE table_object [, ... ]
    TABLES IN SCHEMA { schema_name | CURRENT_SCHEMA } [, ... ]

and table_and_columns is:

    table_object [ ( column_name [, ... ] ) ] [ WHERE ( expression ) ]

and except_table_object is:

    TABLE table_object [, ... ]

and table_object is:

   [ ONLY ] table_name [ * ]
```

## 설명

`ALTER PUBLICATION` 명령은 발행물의 속성을 변경할 수 있습니다.

처음 두 변형은 발행물에 포함되는 테이블이나 스키마를 수정합니다. `ADD`와 `DROP` 절은 하나 이상의 테이블이나 스키마를 발행물에 추가하거나 발행물에서 제거합니다.

세 번째 변형은 포함된 테이블이나 스키마를 수정하거나, 발행물을 `FOR ALL SEQUENCES`나 `FOR ALL TABLES`로 표시하며, 선택적으로 `EXCEPT`를 사용하여 특정 테이블을 제외합니다. `SET ALL TABLES` 절은 비어 있는 발행물이나 `ALL SEQUENCES`(또는 `ALL TABLES`와 `ALL SEQUENCES` 둘 다)로 정의된 발행물을 ALL TABLES로 정의된 발행물로 바꿀 수 있습니다. 마찬가지로 `SET ALL SEQUENCES`는 비어 있는 발행물이나 `ALL TABLES`(또는 `ALL TABLES`와 `ALL SEQUENCES` 둘 다)로 정의된 발행물을 `ALL SEQUENCES`로 정의된 발행물로 변환할 수 있습니다. 또한 `SET ALL TABLES`를 사용하여 `FOR ALL TABLES` 발행물의 `EXCEPT` 절에 지정된 테이블을 갱신할 수 있습니다. `EXCEPT`를 테이블 목록과 함께 지정하면 기존 제외 목록이 지정한 테이블로 교체됩니다. `EXCEPT`를 생략하면 기존 제외 목록이 지워집니다. `SET` 절을 `FOR TABLE`이나 `FOR TABLES IN SCHEMA`로 정의된 발행물에 사용하면 발행물의 테이블이나 스키마 목록을 지정한 목록으로 교체하며, 발행물에 있던 기존 테이블이나 스키마는 제거됩니다.

이미 구독되고 있는 발행물에 테이블이나 스키마를 추가, 삭제, 설정하는 경우, 이것이 효력을 가지려면 구독하는 쪽에서 [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION) 작업이 필요하다는 점에 유의하세요. 마찬가지로 발행물을 변경하여 `ALL TABLES`를 설정하거나, `EXCEPT` 목록을 변경하거나, `ALL SEQUENCES`를 설정하는 경우에도 구독자가 발행물을 새로 고쳐야 합니다. 또한 `DROP TABLES IN SCHEMA`는 [`FOR TABLE`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-TABLE)/`ADD TABLE`을 사용하여 지정한 스키마 테이블을 제거하지 않는다는 점에 유의하세요.

개요에 나열된 이 명령의 네 번째 변형은 [CREATE PUBLICATION](sql-createpublication.md)에서 지정하는 모든 발행물 속성을 변경할 수 있습니다. 명령에 언급하지 않은 속성은 이전 설정을 유지합니다.

나머지 변형은 발행물의 소유자와 이름을 변경합니다.

`ALTER PUBLICATION`을 사용하려면 발행물을 소유해야 합니다. 발행물에 테이블을 추가하려면 그 테이블도 소유해야 합니다. 발행물에 대한 `ADD TABLES IN SCHEMA`, `SET TABLES IN SCHEMA`, `SET ALL TABLES`, `SET ALL SEQUENCES`를 사용하려면 호출하는 사용자가 슈퍼유저여야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 데이터베이스에 대한 `CREATE` 권한을 가지고 있어야 합니다. 또한 [`FOR TABLES IN SCHEMA`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-TABLES-IN-SCHEMA), [`FOR ALL TABLES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-TABLES), [`FOR ALL SEQUENCES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-SEQUENCES) 발행물의 새 소유자는 슈퍼유저여야 합니다. 하지만 슈퍼유저는 이러한 제한과 관계없이 발행물의 소유권을 변경할 수 있습니다.

발행물이 열 목록이 있는 테이블도 발행하는 경우 스키마를 추가하거나 설정하는 것은 지원되지 않으며, 그 반대도 마찬가지입니다.

## 매개변수

`name`
:   정의를 변경할 기존 발행물의 이름입니다.

`table_name`
:   기존 테이블의 이름입니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 영향을 받습니다. `ONLY`를 지정하지 않으면 그 테이블과 (있으면) 모든 하위 테이블이 영향을 받습니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다.

    선택적으로 열 목록을 지정할 수 있습니다. 자세한 내용은 [CREATE PUBLICATION](sql-createpublication.md)을 참고하세요. 같은 테이블이 서로 다른 열 목록으로 발행된 여러 발행물을 가진 구독은 지원되지 않는다는 점에 유의하세요. 열 목록을 변경할 때 생길 수 있는 문제에 관한 자세한 내용은 ["경고: 여러 발행물의 열 목록 결합" 절](logical-replication-col-lists.md#LOGICAL-REPLICATION-COL-LIST-COMBINING)을 참고하세요.

    선택적 `WHERE` 절을 지정하면 `expression`이 false나 null로 평가되는 행은 발행되지 않습니다. 표현식을 괄호로 감싸야 한다는 점에 유의하세요. `expression`은 복제 연결에 사용되는 역할로 평가됩니다.

`schema_name`
:   기존 스키마의 이름입니다.

`SET ( publication_parameter [= value] [, ... ] )`
:   이 절은 원래 [CREATE PUBLICATION](sql-createpublication.md)으로 설정한 발행물 매개변수를 변경합니다. 자세한 정보는 그곳을 참고하세요. 이 절은 시퀀스에는 적용되지 않습니다.

    !!! caution "Caution"

        `publish_via_partition_root` 매개변수를 변경하면 발행되는 테이블의 식별 정보와 스키마가 바뀌므로 구독자에서 데이터가 손실되거나 중복될 수 있습니다. 이는 파티션 루트 테이블이 복제 대상으로 지정된 경우에만 발생한다는 점에 유의하세요.

        이 문제는 `ALTER PUBLICATION ... SET` 이후 [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md)이 실행될 때까지 파티션 리프 테이블을 수정하지 않고, `copy_data = off` 옵션을 사용해서만 새로 고침으로써 피할 수 있습니다.

`new_owner`
:   발행물의 새 소유자의 사용자 이름입니다.

`new_name`
:   발행물의 새 이름입니다.

## 예제

삭제와 갱신만 발행하도록 발행물을 변경하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION noinsert SET (publish = 'update, delete');
```

발행물에 테이블을 몇 개 추가하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION mypublication ADD TABLE users (user_id, firstname), departments;
```

테이블에 대해 발행되는 열의 집합을 변경하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION mypublication SET TABLE users (user_id, firstname, lastname), TABLE departments;
```

발행물의 `EXCEPT` 절에 있는 테이블 목록을 교체하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION mypublication SET ALL TABLES EXCEPT (TABLE users, departments);
```

발행물을 제외된 테이블이 없는 `FOR ALL TABLES` 발행물로 재설정하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION mypublication SET ALL TABLES;
```

발행물 `sales_publication`에 스키마 `marketing`과 `sales`를 추가하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION sales_publication ADD TABLES IN SCHEMA marketing, sales;
```

발행물 `production_publication`에 테이블 `users`, `departments`와 스키마 `production`을 추가하려면 다음과 같이 합니다.

```sql
ALTER PUBLICATION production_publication ADD TABLE users, departments, TABLES IN SCHEMA production;
```

## 호환성

`ALTER PUBLICATION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE PUBLICATION](sql-createpublication.md)
-   [DROP PUBLICATION](sql-droppublication.md)
-   [CREATE SUBSCRIPTION](sql-createsubscription.md)
-   [ALTER SUBSCRIPTION](sql-altersubscription.md)
