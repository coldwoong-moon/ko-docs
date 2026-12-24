<!-- 원문: https://www.postgresql.org/docs/19/sql-createpublication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE PUBLICATION {#SQL-CREATEPUBLICATION}

CREATE PUBLICATION: 새 발행물을 정의합니다

## 개요

```text
CREATE PUBLICATION name
    [ FOR { publication_object [, ... ] | publication_all_object [, ... ] } ]
    [ WITH ( publication_parameter [= value] [, ... ] ) ]

where publication_object is one of:

    TABLE table_and_columns [, ... ]
    TABLES IN SCHEMA { schema_name | CURRENT_SCHEMA } [, ... ]

and publication_all_object is one of:

    ALL TABLES [ EXCEPT ( except_table_object [, ... ] ) ]
    ALL SEQUENCES

and table_and_columns is:

    table_object [ ( column_name [, ... ] ) ] [ WHERE ( expression ) ]

and except_table_object is:

    TABLE table_object [, ... ]

and table_object is:

   [ ONLY ] table_name [ * ]
```

## 설명

`CREATE PUBLICATION`은 현재 데이터베이스에 새 발행물을 추가합니다. 발행물 이름은 현재 데이터베이스에 있는 기존의 모든 발행물 이름과 달라야 합니다.

발행물은 본질적으로 데이터 변경을 논리적 복제를 통해 복제하려는 테이블의 그룹입니다. 발행물이 논리적 복제 구성에서 어떤 역할을 하는지에 관한 자세한 내용은 [29.1절](logical-replication-publication.md)을 참고하세요.

## 매개변수

<a id="SQL-CREATEPUBLICATION-PARAMS-NAME"></a>`name`
:   새 발행물의 이름입니다.

<a id="SQL-CREATEPUBLICATION-PARAMS-FOR-TABLE"></a>`FOR TABLE`
:   발행물에 추가할 테이블의 목록을 지정합니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 발행물에 추가됩니다. `ONLY`를 지정하지 않으면 그 테이블과 모든 하위 테이블(있는 경우)이 추가됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함된다는 것을 명시적으로 나타낼 수 있습니다. 하지만 이는 파티션된 테이블에는 적용되지 않습니다. 파티션된 테이블의 파티션은 항상 암시적으로 발행물의 일부로 간주되므로 발행물에 명시적으로 추가되지 않습니다.

    선택적 `WHERE` 절을 지정하면 *행 필터* 표현식이 정의됩니다. `expression`이 false나 null로 평가되는 행은 발행되지 않습니다. 표현식 주위에 괄호가 필요하다는 점에 유의하세요. 이 절은 `TRUNCATE` 명령에는 영향을 주지 않습니다.

    열 목록을 지정하면 이름을 지정한 열만 복제됩니다. 열 목록에는 저장되는 생성된 열도 포함할 수 있습니다. 열 목록을 생략하면 발행물은 기본적으로 생성된 열이 아닌 모든 열(나중에 추가되는 열 포함)을 복제합니다. `publish_generated_columns`를 `stored`로 설정하면 저장되는 생성된 열도 복제할 수 있습니다. 열 목록을 지정해도 `TRUNCATE` 명령에는 영향을 주지 않습니다. 열 목록에 관한 자세한 내용은 [29.5절](logical-replication-col-lists.md)을 참고하세요.

    영구 기본 테이블과 파티션된 테이블만 발행물의 일부가 될 수 있습니다. 임시 테이블, 로그를 남기지 않는 테이블, 외부 테이블, 구체화된 뷰, 일반 뷰는 발행물의 일부가 될 수 없습니다.

    발행물이 `FOR TABLES IN SCHEMA`도 발행하는 경우 열 목록을 지정하는 것은 지원되지 않습니다.

    파티션된 테이블을 발행물에 추가하면 기존 파티션과 이후에 만들어지는 파티션이 모두 암시적으로 발행물의 일부로 간주됩니다. 따라서 파티션에 직접 수행한 작업도 그 파티션의 상위 테이블이 속한 발행물을 통해 발행됩니다.

<a id="SQL-CREATEPUBLICATION-PARAMS-FOR-TABLES-IN-SCHEMA"></a>`FOR TABLES IN SCHEMA`
:   발행물을, 앞으로 만들어질 테이블을 포함하여 지정한 스키마 목록에 있는 모든 테이블의 변경을 복제하는 발행물로 표시합니다.

    발행물이 열 목록이 있는 테이블도 발행하는 경우 스키마를 지정하는 것은 지원되지 않습니다.

    스키마에 있는 영구 기본 테이블과 파티션된 테이블만 발행물의 일부로 포함됩니다. 스키마의 임시 테이블, 로그를 남기지 않는 테이블, 외부 테이블, 구체화된 뷰, 일반 뷰는 발행물의 일부가 되지 않습니다.

    파티션된 테이블이 스키마 수준 발행물을 통해 발행되면, 발행물의 스키마에 속하는지와 관계없이 기존 파티션과 이후에 만들어지는 파티션이 모두 암시적으로 발행물의 일부로 간주됩니다. 따라서 파티션에 직접 수행한 작업도 그 파티션의 상위 테이블이 속한 발행물을 통해 발행됩니다.

<a id="SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-TABLES"></a>`FOR ALL TABLES`
:   발행물을, 앞으로 만들어질 테이블을 포함하여 데이터베이스에 있는 모든 테이블의 변경을 복제하는 발행물로 표시합니다. `EXCEPT` 절에 나열된 테이블은 발행물에서 제외됩니다.

<a id="SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-SEQUENCES"></a>`FOR ALL SEQUENCES`
:   발행물을, 앞으로 만들어질 시퀀스를 포함하여 데이터베이스에 있는 모든 시퀀스의 변경을 동기화하는 발행물로 표시합니다.

    영구 시퀀스만 발행물에 포함됩니다. 임시 시퀀스와 로그를 남기지 않는 시퀀스는 발행물에서 제외됩니다.

<a id="SQL-CREATEPUBLICATION-PARAMS-FOR-EXCEPT-TABLE"></a>`EXCEPT`
:   이 절은 발행물에서 제외할 테이블의 목록을 지정합니다.

    테이블을 한번 제외하면 이름이나 스키마와 관계없이 그 테이블에 제외가 적용됩니다. 테이블의 이름을 바꾸거나 `ALTER TABLE ... SET SCHEMA`를 사용하여 다른 스키마로 이동해도 제외가 해제되지 않습니다.

    상속된 테이블의 경우 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 발행물에서 제외됩니다. `ONLY`를 지정하지 않으면 그 테이블과 모든 하위 테이블(있는 경우)이 제외됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 제외된다는 것을 명시적으로 나타낼 수 있습니다.

    파티션된 테이블의 경우 `EXCEPT`에는 루트 파티션된 테이블만 지정할 수 있습니다. 그러면 루트 테이블과 그 모든 파티션이 복제에서 제외됩니다. 선택적인 `ONLY`와 `*`는 파티션된 테이블에 아무 효과가 없습니다.

    한 구독에 여러 발행물이 포함되는 경우가 있을 수 있습니다. 그러한 경우 한 발행물에는 포함되어 있지만 다른 발행물의 `EXCEPT` 절로 (명시적으로 또는 암시적으로) 제외된 테이블이나 파티션은 복제에 포함되는 것으로 간주됩니다.

<a id="SQL-CREATEPUBLICATION-PARAMS-WITH"></a>`WITH ( publication_parameter [= value] [, ... ] )`
:   이 절은 테이블을 발행할 때 발행물의 선택적 매개변수를 지정합니다. 이 절은 시퀀스에는 적용되지 않습니다. 다음 매개변수가 지원됩니다.

    <a id="SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH"></a>`publish` (`string`)
    :   이 매개변수는 새 발행물이 구독자에 발행할 DML 작업을 결정합니다. 값은 쉼표로 구분된 작업의 목록입니다. 허용되는 작업은 `insert`, `update`, `delete`, `truncate`입니다. 기본적으로 모든 작업을 발행하므로 이 옵션의 기본값은 `'insert, update, delete, truncate'`입니다.

        이 매개변수는 DML 작업에만 영향을 줍니다. 특히 논리적 복제의 초기 데이터 동기화([29.10.1절](logical-replication-architecture.md#LOGICAL-REPLICATION-SNAPSHOT) 참고)는 기존 테이블 데이터를 복사할 때 이 매개변수를 고려하지 않습니다.

    <a id="SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-GENERATED-COLUMNS"></a>`publish_generated_columns` (`enum`)
    :   발행물과 연관된 테이블에 있는 생성된 열을 복제할지 지정합니다. 사용할 수 있는 값은 `none`과 `stored`입니다.

        기본값은 `none`이며, 발행물과 연관된 테이블에 있는 생성된 열이 복제되지 않는다는 뜻입니다.

        `stored`로 설정하면 발행물과 연관된 테이블에 있는 저장되는 생성된 열이 복제됩니다.

        !!! note "Note"

            구독자가 18 이전 릴리스이면, 발행자의 매개변수 `publish_generated_columns`가 `stored`이더라도 초기 테이블 동기화에서 생성된 열을 복사하지 않습니다.

        생성된 열의 논리적 복제에 관한 자세한 내용은 [29.6절](logical-replication-gencols.md)을 참고하세요.

    <a id="SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-VIA-PARTITION-ROOT"></a>`publish_via_partition_root` (`boolean`)
    :   이 매개변수는 파티션된 테이블(또는 그 파티션)에 대한 변경을 어떻게 발행할지 제어합니다. `true`로 설정하면 루트 파티션된 테이블의 식별 정보와 스키마를 사용하여 변경을 발행합니다. `false`(기본값)로 설정하면 변경이 실제로 일어난 개별 파티션의 식별 정보와 스키마를 사용하여 변경을 발행합니다. 이 옵션을 활성화하면 파티션되지 않은 테이블이나, 파티션 구조가 발행자의 것과 다른 파티션된 테이블로 변경을 복제할 수 있습니다.

        한 구독이 여러 발행물을 결합하는 경우가 있을 수 있습니다. 구독한 발행물 가운데 `publish_via_partition_root = true`로 설정한 것이 파티션된 테이블을 발행하면, 이 파티션된 테이블(또는 그 파티션)에 대한 변경은 개별 파티션이 아니라 이 파티션된 테이블의 식별 정보와 스키마를 사용하여 발행됩니다.

        이 매개변수는 파티션에 대해 행 필터와 열 목록을 어떻게 선택하는지에도 영향을 줍니다. 자세한 내용은 아래를 참고하세요.

        이 옵션을 활성화하면 파티션에 직접 수행한 `TRUNCATE` 작업은 복제되지 않습니다.

`boolean` 타입의 매개변수를 지정할 때 `= value` 부분은 생략할 수 있으며, 이는 `TRUE`를 지정하는 것과 동등합니다.

## 참고

`FOR TABLE`, `FOR TABLES IN SCHEMA`, `FOR ALL TABLES`, `FOR ALL SEQUENCES`를 지정하지 않으면 발행물은 빈 테이블 집합으로 시작합니다. 이는 나중에 테이블이나 스키마를 추가하려는 경우에 유용합니다.

발행물을 만들어도 복제가 시작되지는 않습니다. 이후의 구독자를 위한 그룹화와 필터링 로직만 정의합니다.

발행물을 만들려면 호출하는 사용자가 현재 데이터베이스에 대한 `CREATE` 권한을 가지고 있어야 합니다. (물론 슈퍼유저는 이 검사를 건너뜁니다.)

발행물에 테이블을 추가하려면 호출하는 사용자가 테이블에 대한 소유권을 가지고 있어야 합니다. `FOR TABLES IN SCHEMA`, `FOR ALL TABLES`, `FOR ALL SEQUENCES` 절을 사용하려면 호출하는 사용자가 슈퍼유저여야 합니다.

`UPDATE`나 `DELETE` 작업을 발행하는 발행물에 추가되는 테이블에는 `REPLICA IDENTITY`가 정의되어 있어야 합니다. 그렇지 않으면 그 테이블에서 해당 작업이 허용되지 않습니다.

`UPDATE`나 `DELETE` 작업을 발행하려면 모든 열 목록에 `REPLICA IDENTITY` 열이 포함되어야 합니다. 발행물이 `INSERT` 작업만 발행하는 경우에는 열 목록에 대한 제한이 없습니다.

`UPDATE`와 `DELETE` 작업을 발행하려면 행 필터 표현식(즉 `WHERE` 절)에 `REPLICA IDENTITY`에 포함되는 열만 들어 있어야 합니다. `INSERT` 작업을 발행하는 경우에는 `WHERE` 표현식에 어떤 열이든 사용할 수 있습니다. 행 필터에는 사용자 정의 함수, 사용자 정의 연산자, 사용자 정의 타입, 사용자 정의 콜레이션, 불변이 아닌 내장 함수, 시스템 열에 대한 참조가 없는 단순한 표현식을 사용할 수 있습니다.

`UPDATE`와 `DELETE` 작업을 발행하려면, `REPLICA IDENTITY`의 일부인 생성된 열을 열 목록에 나열하거나 `publish_generated_columns` 옵션을 활성화하여 명시적으로 발행해야 합니다.

`FOR TABLES IN SCHEMA`를 지정하고 테이블이 그 스키마에 속하면 그 테이블에 대한 행 필터는 불필요해집니다.

발행되는 파티션된 테이블의 경우, 각 파티션의 행 필터는 발행물 매개변수 `publish_via_partition_root`가 true이면 발행되는 파티션된 테이블에서 가져오고, false(기본값)이면 파티션 자체에서 가져옵니다. 행 필터에 관한 자세한 내용은 [29.4절](logical-replication-row-filter.md)을 참고하세요. 마찬가지로, 발행되는 파티션된 테이블의 경우 각 파티션의 열 목록은 발행물 매개변수 `publish_via_partition_root`가 true이면 발행되는 파티션된 테이블에서 가져오고, false이면 파티션 자체에서 가져옵니다.

`INSERT ... ON CONFLICT` 명령의 경우 발행물은 명령의 결과로 일어난 작업을 발행합니다. 결과에 따라 `INSERT`나 `UPDATE`로 발행될 수도 있고, 전혀 발행되지 않을 수도 있습니다.

`MERGE` 명령의 경우 발행물은 삽입, 갱신, 삭제된 각 행마다 `INSERT`, `UPDATE`, `DELETE`를 발행합니다.

`publish_via_partition_root`가 `true`로 설정된 발행물을 사용하여 루트가 발행되는 파티션 트리에 테이블을 연결(`ATTACH`)해도 테이블의 기존 내용이 복제되지는 않습니다.

`COPY ... FROM` 명령은 `INSERT` 작업으로 발행됩니다.

DDL 작업은 발행되지 않습니다.

`WHERE` 절 표현식은 복제 연결에 사용되는 역할로 실행됩니다.

## 예제

두 테이블의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION mypublication FOR TABLE users, departments;
```

활성 부서의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION active_departments FOR TABLE departments WHERE (active IS TRUE);
```

모든 테이블의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION alltables FOR ALL TABLES;
```

한 테이블의 `INSERT` 작업만 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION insert_only FOR TABLE mydata
    WITH (publish = 'insert');
```

테이블 `users`, `departments`의 모든 변경과 스키마 `production`에 있는 모든 테이블의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION production_publication FOR TABLE users, departments, TABLES IN SCHEMA production;
```

스키마 `marketing`과 `sales`에 있는 모든 테이블의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION sales_publication FOR TABLES IN SCHEMA marketing, sales;
```

테이블 `users`의 모든 변경을 발행하지만 열 `user_id`와 `firstname`만 복제하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION users_filtered FOR TABLE users (user_id, firstname);
```

동기화를 위해 모든 시퀀스를 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION all_sequences FOR ALL SEQUENCES;
```

모든 테이블의 모든 변경과, 동기화를 위해 모든 시퀀스를 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION all_tables_sequences FOR ALL TABLES, ALL SEQUENCES;
```

`users`와 `departments`를 제외한 모든 테이블의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION all_tables_except FOR ALL TABLES EXCEPT (TABLE users, departments);
```

동기화를 위해 모든 시퀀스를 발행하고, `users`와 `departments`를 제외한 모든 테이블의 모든 변경을 발행하는 발행물을 만듭니다.

```sql
CREATE PUBLICATION all_sequences_tables_except FOR ALL SEQUENCES, ALL TABLES EXCEPT (TABLE users, departments);
```

## 호환성

`CREATE PUBLICATION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER PUBLICATION](sql-alterpublication.md)
-   [DROP PUBLICATION](sql-droppublication.md)
-   [CREATE SUBSCRIPTION](sql-createsubscription.md)
-   [ALTER SUBSCRIPTION](sql-altersubscription.md)
