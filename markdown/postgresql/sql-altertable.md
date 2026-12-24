<!-- 원문: https://www.postgresql.org/docs/19/sql-altertable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TABLE {#SQL-ALTERTABLE}

ALTER TABLE: 테이블의 정의를 변경합니다

## 개요

```text
ALTER TABLE [ IF EXISTS ] [ ONLY ] name [ * ]
    action [, ... ]
ALTER TABLE [ IF EXISTS ] [ ONLY ] name [ * ]
    RENAME [ COLUMN ] column_name TO new_column_name
ALTER TABLE [ IF EXISTS ] [ ONLY ] name [ * ]
    RENAME CONSTRAINT constraint_name TO new_constraint_name
ALTER TABLE [ IF EXISTS ] name
    RENAME TO new_name
ALTER TABLE [ IF EXISTS ] name
    SET SCHEMA new_schema
ALTER TABLE ALL IN TABLESPACE name [ OWNED BY role_name [, ... ] ]
    SET TABLESPACE new_tablespace [ NOWAIT ]
ALTER TABLE [ IF EXISTS ] name
    ATTACH PARTITION partition_name { FOR VALUES partition_bound_spec | DEFAULT }
ALTER TABLE [ IF EXISTS ] name
    DETACH PARTITION partition_name [ CONCURRENTLY | FINALIZE ]

where action is one of:

    ADD [ COLUMN ] [ IF NOT EXISTS ] column_name data_type [ COLLATE collation ] [ column_constraint [ ... ] ]
    DROP [ COLUMN ] [ IF EXISTS ] column_name [ RESTRICT | CASCADE ]
    ALTER [ COLUMN ] column_name [ SET DATA ] TYPE data_type [ COLLATE collation ] [ USING expression ]
    ALTER [ COLUMN ] column_name SET DEFAULT expression
    ALTER [ COLUMN ] column_name DROP DEFAULT
    ALTER [ COLUMN ] column_name { SET | DROP } NOT NULL
    ALTER [ COLUMN ] column_name SET EXPRESSION AS ( expression )
    ALTER [ COLUMN ] column_name DROP EXPRESSION [ IF EXISTS ]
    ALTER [ COLUMN ] column_name ADD GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY [ ( sequence_options ) ]
    ALTER [ COLUMN ] column_name { SET GENERATED { ALWAYS | BY DEFAULT } | SET sequence_option | RESTART [ [ WITH ] restart ] } [...]
    ALTER [ COLUMN ] column_name DROP IDENTITY [ IF EXISTS ]
    ALTER [ COLUMN ] column_name SET STATISTICS { integer | DEFAULT }
    ALTER [ COLUMN ] column_name SET ( attribute_option = value [, ... ] )
    ALTER [ COLUMN ] column_name RESET ( attribute_option [, ... ] )
    ALTER [ COLUMN ] column_name SET STORAGE { PLAIN | EXTERNAL | EXTENDED | MAIN | DEFAULT }
    ALTER [ COLUMN ] column_name SET COMPRESSION compression_method
    ADD table_constraint [ NOT VALID ]
    ADD table_constraint_using_index
    ALTER CONSTRAINT constraint_name [ DEFERRABLE | NOT DEFERRABLE ] [ INITIALLY DEFERRED | INITIALLY IMMEDIATE ] [ ENFORCED | NOT ENFORCED ]
    ALTER CONSTRAINT constraint_name [ INHERIT | NO INHERIT ]
    VALIDATE CONSTRAINT constraint_name
    DROP CONSTRAINT [ IF EXISTS ]  constraint_name [ RESTRICT | CASCADE ]
    DISABLE TRIGGER [ trigger_name | ALL | USER ]
    ENABLE TRIGGER [ trigger_name | ALL | USER ]
    ENABLE REPLICA TRIGGER trigger_name
    ENABLE ALWAYS TRIGGER trigger_name
    DISABLE RULE rewrite_rule_name
    ENABLE RULE rewrite_rule_name
    ENABLE REPLICA RULE rewrite_rule_name
    ENABLE ALWAYS RULE rewrite_rule_name
    DISABLE ROW LEVEL SECURITY
    ENABLE ROW LEVEL SECURITY
    FORCE ROW LEVEL SECURITY
    NO FORCE ROW LEVEL SECURITY
    CLUSTER ON index_name
    SET WITHOUT CLUSTER
    SET WITHOUT OIDS
    SET ACCESS METHOD { new_access_method | DEFAULT }
    SET TABLESPACE new_tablespace
    SET { LOGGED | UNLOGGED }
    SET ( storage_parameter [= value] [, ... ] )
    RESET ( storage_parameter [, ... ] )
    INHERIT parent_table
    NO INHERIT parent_table
    OF type_name
    NOT OF
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
    REPLICA IDENTITY { DEFAULT | USING INDEX index_name | FULL | NOTHING }

and partition_bound_spec is:

IN ( partition_bound_expr [, ...] ) |
FROM ( { partition_bound_expr | MINVALUE | MAXVALUE } [, ...] )
  TO ( { partition_bound_expr | MINVALUE | MAXVALUE } [, ...] ) |
WITH ( MODULUS numeric_literal, REMAINDER numeric_literal )

and column_constraint is:

[ CONSTRAINT constraint_name ]
{ NOT NULL [ NO INHERIT ] |
  NULL |
  CHECK ( expression ) [ NO INHERIT ] |
  DEFAULT default_expr |
  GENERATED ALWAYS AS ( generation_expr ) [ STORED | VIRTUAL ] |
  GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY [ ( sequence_options ) ] |
  UNIQUE [ NULLS [ NOT ] DISTINCT ] index_parameters |
  PRIMARY KEY index_parameters |
  REFERENCES reftable [ ( refcolumn ) ] [ MATCH FULL | MATCH PARTIAL | MATCH SIMPLE ]
    [ ON DELETE referential_action ] [ ON UPDATE referential_action ] }
[ DEFERRABLE | NOT DEFERRABLE ] [ INITIALLY DEFERRED | INITIALLY IMMEDIATE ] [ ENFORCED | NOT ENFORCED ]

and table_constraint is:

[ CONSTRAINT constraint_name ]
{ CHECK ( expression ) [ NO INHERIT ] |
  NOT NULL column_name [ NO INHERIT ] |
  UNIQUE [ NULLS [ NOT ] DISTINCT ] ( column_name [, ... ] [, column_name WITHOUT OVERLAPS ] ) index_parameters |
  PRIMARY KEY ( column_name [, ... ] [, column_name WITHOUT OVERLAPS ] ) index_parameters |
  EXCLUDE [ USING index_method ] ( exclude_element WITH operator [, ... ] ) index_parameters [ WHERE ( predicate ) ] |
  FOREIGN KEY ( column_name [, ... ] [, PERIOD column_name ] ) REFERENCES reftable [ ( refcolumn [, ... ]  [, PERIOD refcolumn ] ) ]
    [ MATCH FULL | MATCH PARTIAL | MATCH SIMPLE ] [ ON DELETE referential_action ] [ ON UPDATE referential_action ] }
[ DEFERRABLE | NOT DEFERRABLE ] [ INITIALLY DEFERRED | INITIALLY IMMEDIATE ] [ ENFORCED | NOT ENFORCED ]

and table_constraint_using_index is:

    [ CONSTRAINT constraint_name ]
    { UNIQUE | PRIMARY KEY } USING INDEX index_name
    [ DEFERRABLE | NOT DEFERRABLE ] [ INITIALLY DEFERRED | INITIALLY IMMEDIATE ]

index_parameters in UNIQUE, PRIMARY KEY, and EXCLUDE constraints are:

[ INCLUDE ( column_name [, ... ] ) ]
[ WITH ( storage_parameter [= value] [, ... ] ) ]
[ USING INDEX TABLESPACE tablespace_name ]

exclude_element in an EXCLUDE constraint is:

{ column_name | ( expression ) } [ COLLATE collation ] [ opclass [ ( opclass_parameter = value [, ... ] ) ] ] [ ASC | DESC ] [ NULLS { FIRST | LAST } ]

referential_action in a FOREIGN KEY/REFERENCES constraint is:

{ NO ACTION | RESTRICT | CASCADE | SET NULL [ ( column_name [, ... ] ) ] | SET DEFAULT [ ( column_name [, ... ] ) ] }
```

## 설명

`ALTER TABLE`은 기존 테이블의 정의를 변경합니다. 아래에서 설명하는 여러 하위 형식이 있습니다. 필요한 잠금 수준은 하위 형식마다 다를 수 있다는 점에 유의하세요. 명시적으로 언급하지 않는 한 `ACCESS EXCLUSIVE` 잠금을 얻습니다. 여러 하위 명령이 주어지면 하위 명령들이 요구하는 잠금 가운데 가장 엄격한 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-ADD-COLUMN"></a>`ADD [ COLUMN ] [ IF NOT EXISTS ]`
:   이 형식은 [`CREATE TABLE`](sql-createtable.md)과 같은 구문을 사용하여 테이블에 새 열을 추가합니다. `IF NOT EXISTS`를 지정하고 이 이름의 열이 이미 존재하면 오류가 발생하지 않습니다.

<a id="SQL-ALTERTABLE-DESC-DROP-COLUMN"></a>`DROP [ COLUMN ] [ IF EXISTS ]`
:   이 형식은 테이블에서 열을 삭제합니다. 그 열과 관련된 인덱스와 테이블 제약 조건도 자동으로 삭제됩니다. 삭제된 열을 참조하는 다변량 통계도, 열을 제거하면 통계에 단일 열의 데이터만 남게 되는 경우 제거됩니다. 외래 키 참조나 뷰와 같이 테이블 외부의 무언가가 열에 의존하면 `CASCADE`를 지정해야 합니다. `IF EXISTS`를 지정하고 열이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 대신 알림이 발생합니다.

<a id="SQL-ALTERTABLE-DESC-SET-DATA-TYPE"></a>`SET DATA TYPE`
:   이 형식은 테이블 열의 타입을 변경합니다. 그 열과 관련된 인덱스와 단순한 테이블 제약 조건은 원래 제공된 표현식을 다시 파싱하여 새 열 타입을 사용하도록 자동으로 변환됩니다. 선택적 `COLLATE` 절은 새 열의 콜레이션을 지정합니다. 생략하면 콜레이션은 새 열 타입의 기본값입니다. 선택적 `USING` 절은 이전 열 값에서 새 열 값을 계산하는 방법을 지정합니다. 생략하면 기본 변환은 이전 데이터 타입에서 새 데이터 타입으로의 할당 캐스트와 같습니다. 이전 타입에서 새 타입으로의 암시적 캐스트나 할당 캐스트가 없으면 `USING` 절을 제공해야 합니다.

    이 형식을 사용하면 열의 통계가 제거되므로 나중에 테이블에 [`ANALYZE`](sql-analyze.md)를 실행하는 것이 좋습니다. 가상 생성된 열에는 기본적으로 통계가 없으므로, 확장 통계가 정의되어 있지 않은 한 `ANALYZE`가 필요하지 않습니다.

<a id="SQL-ALTERTABLE-DESC-SET-DROP-DEFAULT"></a>`SET`/`DROP DEFAULT`
:   이 형식들은 열의 기본값을 설정하거나 제거합니다(제거는 기본값을 NULL로 설정하는 것과 동등합니다). 새 기본값은 이후의 `INSERT`나 `UPDATE` 명령에만 적용되며, 이미 테이블에 있는 행을 변경하지 않습니다.

<a id="SQL-ALTERTABLE-DESC-SET-DROP-NOT-NULL"></a>`SET`/`DROP NOT NULL`
:   이 형식들은 열이 null 값을 허용하도록 표시되는지 거부하도록 표시되는지를 변경합니다.

    `SET NOT NULL`은 테이블의 레코드 가운데 그 열에 `NULL` 값이 들어 있는 것이 없는 경우에만 적용할 수 있습니다. 보통 `NOT VALID`를 지정하지 않는 한 `ALTER TABLE` 중에 전체 테이블을 스캔하여 이를 확인합니다. 하지만 `NULL`이 존재할 수 없음을 증명하는 유효한 `CHECK` 제약 조건이 존재하면(그리고 같은 명령에서 삭제되지 않으면) 테이블 스캔을 건너뜁니다. 열에 유효하지 않은 not-null 제약 조건이 있으면 `SET NOT NULL`이 이를 검증합니다.

    이 테이블이 파티션이면, 부모 테이블에서 `NOT NULL`로 표시된 열에 `DROP NOT NULL`을 수행할 수 없습니다. 모든 파티션에서 `NOT NULL` 제약 조건을 삭제하려면 부모 테이블에 `DROP NOT NULL`을 수행하세요. 부모에 `NOT NULL` 제약 조건이 없더라도 원하면 개별 파티션에 그러한 제약 조건을 추가할 수 있습니다. 즉, 부모가 null을 허용하더라도 자식은 null을 허용하지 않을 수 있지만 그 반대는 안 됩니다. 부모 테이블에서만(`ONLY`) `NOT NULL` 제약 조건을 삭제할 수도 있으며, 이 경우 자식에서는 제거되지 않습니다.

<a id="SQL-ALTERTABLE-DESC-SET-EXPRESSION"></a>`SET EXPRESSION AS`
:   이 형식은 생성된 열의 표현식을 교체합니다. 저장형 생성된 열의 기존 데이터는 다시 써지며 이후의 모든 변경에는 새 생성 표현식이 적용됩니다. 가상 생성된 열의 표현식을 교체할 때는 테이블을 다시 쓸 필요가 없지만, 열이 제약 조건에 사용되면 기존 행이 제약 조건을 충족하는지 확인하기 위해 테이블을 스캔합니다.

    저장형 생성된 열에 이 형식을 사용하면 통계가 제거되므로 나중에 테이블에 [`ANALYZE`](sql-analyze.md)를 실행하는 것이 좋습니다. 가상 생성된 열에는 기본적으로 통계가 없으므로, 확장 통계가 정의되어 있지 않은 한 `ANALYZE`가 필요하지 않습니다.

<a id="SQL-ALTERTABLE-DESC-DROP-EXPRESSION"></a>`DROP EXPRESSION [ IF EXISTS ]`
:   이 형식은 저장형 생성된 열을 일반 기본 열로 바꿉니다. 열의 기존 데이터는 유지되지만, 이후의 변경에는 더 이상 생성 표현식이 적용되지 않습니다.

    이 형식은 현재 저장형 생성된 열에서만 지원됩니다(가상 열에서는 지원되지 않음).

    `DROP EXPRESSION IF EXISTS`를 지정하고 열이 생성된 열이 아니면 오류가 발생하지 않습니다. 이 경우 대신 알림이 발생합니다.

<a id="SQL-ALTERTABLE-DESC-GENERATED-IDENTITY"></a>`ADD GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY`
`SET GENERATED { ALWAYS | BY DEFAULT }`
`DROP IDENTITY [ IF EXISTS ]`
:   이 형식들은 열이 식별 열인지 여부를 변경하거나 기존 식별 열의 생성 속성을 변경합니다. 자세한 내용은 [`CREATE TABLE`](sql-createtable.md)을 참고하세요. `SET DEFAULT`와 마찬가지로 이 형식들은 이후의 `INSERT`와 `UPDATE` 명령의 동작에만 영향을 주며, 이미 테이블에 있는 행을 변경하지 않습니다.

    `DROP IDENTITY IF EXISTS`를 지정하고 열이 식별 열이 아니면 오류가 발생하지 않습니다. 이 경우 대신 알림이 발생합니다.

<a id="SQL-ALTERTABLE-DESC-SET-SEQUENCE-OPTION"></a>`SET sequence_option`
`RESTART`
:   이 형식들은 기존 식별 열의 기반이 되는 시퀀스를 변경합니다. `sequence_option`은 `INCREMENT BY`와 같이 [`ALTER SEQUENCE`](sql-altersequence.md)가 지원하는 옵션입니다.

<a id="SQL-ALTERTABLE-DESC-SET-STATISTICS"></a>`SET STATISTICS`
:   이 형식은 이후의 [`ANALYZE`](sql-analyze.md) 작업에 대한 열별 통계 수집 목표를 설정합니다. 목표는 0에서 10000까지의 범위로 설정할 수 있습니다. 시스템 기본 통계 목표([default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET))를 사용하도록 되돌리려면 `DEFAULT`로 설정하세요. (-1 값으로 설정하는 것은 같은 결과를 얻는 구식 표기법입니다.) PostgreSQL 쿼리 플래너의 통계 사용에 관한 자세한 정보는 [14.2절](planner-stats.md)을 참고하세요.

    가상 생성된 열에는 기본적으로 통계가 없으므로 이 형식은 그러한 열에서 지원되지 않습니다. 그러한 열에 확장 통계가 정의되어 있으면 [ALTER STATISTICS](sql-alterstatistics.md)를 사용하여 확장 통계 객체에 통계 수집 목표를 설정할 수 있습니다.

    `SET STATISTICS`는 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-SET-ATTRIBUTE-OPTION"></a>`SET ( attribute_option = value [, ... ] )`
`RESET ( attribute_option [, ... ] )`
:   이 형식은 속성별 옵션을 설정하거나 재설정합니다. 현재 정의된 속성별 옵션은 `n_distinct`와 `n_distinct_inherited`뿐이며, 이후의 [`ANALYZE`](sql-analyze.md) 작업이 만드는 서로 다른 값의 수 추정치를 재정의합니다. `n_distinct`는 테이블 자체의 통계에 영향을 주고, `n_distinct_inherited`는 테이블과 그 상속 자식에 대해 수집된 통계와 파티션된 테이블에 대해 수집된 통계에 영향을 줍니다. 지정한 값이 양수이면 쿼리 플래너는 열에 정확히 지정한 수만큼의 null이 아닌 서로 다른 값이 들어 있다고 가정합니다. 0보다 작고 -1보다 크거나 같은 값을 사용하여 비율 값을 지정할 수도 있습니다. 이렇게 하면 쿼리 플래너는 지정한 수의 절댓값에 테이블의 추정 행 수를 곱하여 서로 다른 값의 수를 추정합니다. 예를 들어 -1 값은 열의 모든 값이 서로 다름을 의미하고, -0.5 값은 각 값이 평균 두 번 나타남을 의미합니다. 이는 시간이 지남에 따라 테이블의 크기가 변할 때 유용할 수 있습니다. PostgreSQL 쿼리 플래너의 통계 사용에 관한 자세한 정보는 [14.2절](planner-stats.md)을 참고하세요.

    속성별 옵션을 변경하면 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-SET-STORAGE"></a>`SET STORAGE { PLAIN | EXTERNAL | EXTENDED | MAIN | DEFAULT }`
:   이 형식은 열의 저장 모드를 설정합니다. 이는 이 열을 인라인으로 보관할지 보조 TOAST 테이블에 보관할지, 그리고 데이터를 압축할지 여부를 제어합니다. `PLAIN`은 `integer`와 같은 고정 길이 값에 사용해야 하며 인라인이고 압축하지 않습니다. `MAIN`은 인라인이고 압축 가능한 데이터용입니다. `EXTERNAL`은 외부에 저장하고 압축하지 않는 데이터용이며, `EXTENDED`는 외부에 저장하고 압축하는 데이터용입니다. `DEFAULT`를 쓰면 저장 모드를 열 데이터 타입의 기본 모드로 설정합니다. `EXTENDED`는 `PLAIN`이 아닌 저장소를 지원하는 대부분의 데이터 타입에서 기본값입니다. `EXTERNAL`을 사용하면 매우 큰 `text`와 `bytea` 값에 대한 부분 문자열 연산이 더 빠르게 실행되지만 저장 공간이 늘어나는 대가가 따릅니다. `ALTER TABLE ... SET STORAGE`는 그 자체로 테이블의 아무것도 변경하지 않으며, 이후 테이블을 갱신할 때 따를 전략을 설정할 뿐이라는 점에 유의하세요. 자세한 정보는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)을 참고하세요.

<a id="SQL-ALTERTABLE-DESC-SET-COMPRESSION"></a>`SET COMPRESSION compression_method`
:   이 형식은 열의 압축 방법을 설정하여, 이후에 삽입되는 값을 압축하는 방법을 결정합니다(저장 모드가 압축을 허용하는 경우). 이렇게 해도 테이블을 다시 쓰지 않으므로 기존 데이터는 여전히 다른 압축 방법으로 압축되어 있을 수 있습니다. pg_restore로 테이블을 복원하면 모든 값이 구성된 압축 방법으로 다시 써집니다. 하지만 다른 릴레이션에서 데이터를 삽입할 때(예: `INSERT ... SELECT`) 원본 테이블의 값이 반드시 TOAST에서 풀리는 것은 아니므로, 이전에 압축된 데이터는 대상 열의 압축 방법으로 다시 압축되지 않고 기존 압축 방법을 유지할 수 있습니다. 지원되는 압축 방법은 `pglz`와 `lz4`입니다. (`lz4`는 PostgreSQL을 빌드할 때 `--with-lz4`를 사용한 경우에만 사용할 수 있습니다.) 또한 `compression_method`는 `default`일 수 있으며, 이 경우 데이터를 삽입할 때 [default_toast_compression](runtime-config-client.md#GUC-DEFAULT-TOAST-COMPRESSION) 설정을 참조하여 사용할 방법을 결정하는 기본 동작을 선택합니다.

<a id="SQL-ALTERTABLE-DESC-ADD-TABLE-CONSTRAINT"></a>`ADD table_constraint [ NOT VALID ]`
:   이 형식은 [`CREATE TABLE`](sql-createtable.md)과 같은 제약 조건 구문에 `NOT VALID` 옵션을 더한 것을 사용하여 테이블에 새 제약 조건을 추가합니다. 이 옵션은 현재 외래 키, `CHECK`, not-null 제약 조건에만 허용됩니다.

    보통 이 형식은 테이블의 모든 기존 행이 새 제약 조건을 만족하는지 확인하기 위해 테이블을 스캔합니다. 하지만 `NOT VALID` 옵션을 사용하면 오래 걸릴 수 있는 이 스캔을 건너뜁니다. 제약 조건은 이후의 삽입이나 갱신에 여전히 적용됩니다(즉, 외래 키의 경우 참조되는 테이블에 일치하는 행이 없으면 실패하고, 그 밖의 경우 새 행이 지정한 체크 조건과 일치하지 않으면 실패합니다). 하지만 데이터베이스는 `VALIDATE CONSTRAINT` 옵션을 사용하여 검증할 때까지 제약 조건이 테이블의 모든 행에 대해 성립한다고 가정하지 않습니다. `NOT VALID` 옵션 사용에 관한 자세한 정보는 아래의 [참고](#SQL-ALTERTABLE-NOTES)을 참고하세요.

    `ADD table_constraint`의 대부분의 형식에는 `ACCESS EXCLUSIVE` 잠금이 필요하지만, `ADD FOREIGN KEY`에는 `SHARE ROW EXCLUSIVE` 잠금만 필요합니다. `ADD FOREIGN KEY`는 제약 조건이 선언되는 테이블에 대한 잠금 외에 참조되는 테이블에 대한 `SHARE ROW EXCLUSIVE` 잠금도 얻는다는 점에 유의하세요.

    파티션된 테이블에 고유 제약 조건이나 기본 키 제약 조건을 추가할 때는 추가 제한이 적용됩니다. [`CREATE TABLE`](sql-createtable.md)을 참고하세요.

<a id="SQL-ALTERTABLE-DESC-ADD-TABLE-CONSTRAINT-USING-INDEX"></a>`ADD table_constraint_using_index`
:   이 형식은 기존 고유 인덱스를 기반으로 테이블에 새 `PRIMARY KEY`나 `UNIQUE` 제약 조건을 추가합니다. 인덱스의 모든 열이 제약 조건에 포함됩니다.

    인덱스는 표현식 열을 가질 수 없고 부분 인덱스일 수도 없습니다. 또한 기본 정렬 순서의 b-tree 인덱스여야 합니다. 이러한 제한은 인덱스가 일반 `ADD PRIMARY KEY`나 `ADD UNIQUE` 명령이 만드는 것과 동등하도록 보장합니다.

    `PRIMARY KEY`를 지정하고 인덱스의 열이 아직 `NOT NULL`로 표시되어 있지 않으면, 이 명령은 그러한 각 열에 `ALTER COLUMN SET NOT NULL`을 수행하려고 시도합니다. 이렇게 하려면 열에 null이 들어 있지 않은지 확인하기 위해 전체 테이블 스캔이 필요합니다. 다른 모든 경우에는 빠른 작업입니다.

    제약 조건 이름을 제공하면 인덱스의 이름이 제약 조건 이름과 일치하도록 바뀝니다. 그러지 않으면 제약 조건은 인덱스와 같은 이름을 갖습니다.

    이 명령을 실행한 후 인덱스는 일반 `ADD PRIMARY KEY`나 `ADD UNIQUE` 명령으로 만든 것과 같은 방식으로 제약 조건이 "소유"합니다. 특히 제약 조건을 삭제하면 인덱스도 사라집니다.

    이 형식은 현재 파티션된 테이블에서 지원되지 않습니다.

    !!! note "Note"

        기존 인덱스를 사용하여 제약 조건을 추가하는 것은 테이블 갱신을 오랫동안 차단하지 않고 새 제약 조건을 추가해야 하는 상황에서 도움이 될 수 있습니다. 그렇게 하려면 `CREATE UNIQUE INDEX CONCURRENTLY`를 사용하여 인덱스를 만든 다음 이 구문을 사용하여 제약 조건으로 변환하세요. 아래의 예제를 참고하세요.

<a id="SQL-ALTERTABLE-DESC-ALTER-CONSTRAINT"></a>`ALTER CONSTRAINT`
:   이 형식은 이전에 만든 제약 조건의 속성을 변경합니다. 현재 지연 가능성 속성은 `FOREIGN KEY` 제약 조건에 대해서만 변경할 수 있습니다. 강제 여부 속성은 `FOREIGN KEY`와 `CHECK` 제약 조건에 대해 변경할 수 있습니다.

    제약 조건을 `NOT ENFORCED`로 설정하면 데이터베이스 시스템은 새 행이나 갱신된 행에 대해 제약 조건을 확인하지 않습니다. 제약 조건을 `ENFORCED`로 설정하면 데이터베이스 시스템은 기존 행이 제약 조건을 만족하는지 검증하고 새 행이나 갱신된 행에 대해 제약 조건을 확인합니다.

<a id="SQL-ALTERTABLE-DESC-ALTER-CONSTRAINT-INHERIT"></a>`ALTER CONSTRAINT ... INHERIT`
`ALTER CONSTRAINT ... NO INHERIT`
:   이 형식들은 상속 가능한 제약 조건을 상속할 수 없게 수정하거나 그 반대로 수정합니다. 현재는 not-null 제약 조건만 이런 방식으로 변경할 수 있습니다. 제약 조건의 상속 가능 상태를 변경하는 것 외에, 상속할 수 없는 제약 조건을 상속 가능하다고 표시할 때 테이블에 자식이 있으면 동등한 제약 조건이 자식에 추가됩니다. 자식이 있는 테이블에서 상속 가능한 제약 조건을 상속할 수 없다고 표시하면, 자식의 대응하는 제약 조건은 더 이상 상속되지 않는다고 표시되지만 제거되지는 않습니다.

<a id="SQL-ALTERTABLE-DESC-VALIDATE-CONSTRAINT"></a>`VALIDATE CONSTRAINT`
:   이 형식은 제약 조건이 만족되지 않는 행이 없는지 확인하기 위해 테이블을 스캔하여, 이전에 `NOT VALID`로 만든 외래 키, 체크, not-null 제약 조건을 검증합니다. 제약 조건이 `NOT ENFORCED`로 설정되어 있었으면 오류가 발생합니다. 제약 조건이 이미 유효하다고 표시되어 있으면 아무 일도 일어나지 않습니다. (이 명령의 유용성에 관한 설명은 아래의 [참고](#SQL-ALTERTABLE-NOTES)을 참고하세요.)

    이 명령은 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-DROP-CONSTRAINT"></a>`DROP CONSTRAINT [ IF EXISTS ]`
:   이 형식은 테이블의 지정한 제약 조건을 제약 조건의 기반이 되는 인덱스와 함께 삭제합니다. `IF EXISTS`를 지정하고 제약 조건이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 대신 알림이 발생합니다.

<a id="SQL-ALTERTABLE-DESC-DISABLE-ENABLE-TRIGGER"></a>`DISABLE`/`ENABLE [ REPLICA | ALWAYS ] TRIGGER`
:   이 형식들은 테이블에 속한 트리거의 실행을 구성합니다. 비활성화된 트리거는 여전히 시스템에 알려져 있지만 트리거 이벤트가 발생해도 실행되지 않습니다. (지연된 트리거의 경우 활성화 상태는 트리거 함수가 실제로 실행될 때가 아니라 이벤트가 발생할 때 확인됩니다.) 이름으로 지정한 단일 트리거나 테이블의 모든 트리거, 또는 사용자 트리거만 비활성화하거나 활성화할 수 있습니다(이 옵션은 외래 키 제약 조건이나 지연 가능한 고유성 및 배제 제약 조건을 구현하는 데 사용되는 것과 같은 내부적으로 생성된 제약 조건 트리거를 제외합니다). 내부적으로 생성된 제약 조건 트리거를 비활성화하거나 활성화하려면 슈퍼유저 권한이 필요합니다. 트리거가 실행되지 않으면 당연히 제약 조건의 무결성을 보장할 수 없으므로 주의해서 수행해야 합니다.

    트리거 실행 메커니즘은 구성 변수 [session_replication_role](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE)의 영향도 받습니다. 단순히 활성화된 트리거(기본값)는 복제 역할이 "origin"(기본값)이나 "local"일 때 실행됩니다. `ENABLE REPLICA`로 구성된 트리거는 세션이 "replica" 모드일 때만 실행되고, `ENABLE ALWAYS`로 구성된 트리거는 현재 복제 역할에 관계없이 실행됩니다.

    이 메커니즘의 효과는 기본 구성에서 트리거가 복제본에서 실행되지 않는다는 것입니다. 이는 유용합니다. 테이블 사이에서 데이터를 전파하기 위해 원본에서 트리거를 사용하면 복제 시스템은 전파된 데이터도 복제하므로, 복제본에서 트리거가 두 번째로 실행되면 중복이 발생하기 때문입니다. 하지만 외부 경고를 만드는 것과 같은 다른 목적으로 트리거를 사용하면, 복제본에서도 실행되도록 `ENABLE ALWAYS`로 설정하는 것이 적절할 수 있습니다.

    이 명령을 파티션된 테이블에 적용하면 `ONLY`를 지정하지 않는 한 파티션에 있는 대응하는 복제 트리거의 상태도 갱신됩니다.

    이 명령은 `SHARE ROW EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-DISABLE-ENABLE-RULE"></a>`DISABLE`/`ENABLE [ REPLICA | ALWAYS ] RULE`
:   이 형식들은 테이블에 속한 다시 쓰기 규칙의 실행을 구성합니다. 비활성화된 규칙은 여전히 시스템에 알려져 있지만 쿼리를 다시 쓰는 동안 적용되지 않습니다. 의미는 비활성화된/활성화된 트리거와 같습니다. 이 구성은 `ON SELECT` 규칙에서는 무시됩니다. 현재 세션이 기본값이 아닌 복제 역할이더라도 뷰가 계속 작동하도록 이 규칙은 항상 적용됩니다.

    규칙 실행 메커니즘도 위에서 설명한 트리거와 마찬가지로 구성 변수 [session_replication_role](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE)의 영향을 받습니다.

<a id="SQL-ALTERTABLE-DESC-DISABLE-ENABLE-ROW-LEVEL-SECURITY"></a>`DISABLE`/`ENABLE ROW LEVEL SECURITY`
:   이 형식들은 테이블에 속한 행 보안 정책의 적용을 제어합니다. 활성화되어 있고 테이블에 정책이 존재하지 않으면 기본 거부 정책이 적용됩니다. 행 수준 보안이 비활성화되어 있더라도 테이블에 정책이 존재할 수 있다는 점에 유의하세요. 이 경우 정책은 적용되지 *않고* 무시됩니다. [`CREATE POLICY`](sql-createpolicy.md)도 참고하세요.

<a id="SQL-ALTERTABLE-DESC-FORCE-ROW-LEVEL-SECURITY"></a>`NO FORCE`/`FORCE ROW LEVEL SECURITY`
:   이 형식들은 사용자가 테이블 소유자일 때 테이블에 속한 행 보안 정책의 적용을 제어합니다. 활성화하면 사용자가 테이블 소유자일 때 행 수준 보안 정책이 적용됩니다. 비활성화하면(기본값) 사용자가 테이블 소유자일 때 행 수준 보안이 적용되지 않습니다. [`CREATE POLICY`](sql-createpolicy.md)도 참고하세요.

<a id="SQL-ALTERTABLE-DESC-CLUSTER-ON"></a>`CLUSTER ON`
:   이 형식은 이후의 [`CLUSTER`](sql-cluster.md) 작업에 사용할 기본 인덱스를 선택합니다. 실제로 테이블을 다시 클러스터링하지는 않습니다.

    클러스터 옵션을 변경하면 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-SET-WITHOUT-CLUSTER"></a>`SET WITHOUT CLUSTER`
:   이 형식은 가장 최근에 사용한 [`CLUSTER`](sql-cluster.md) 인덱스 지정을 테이블에서 제거합니다. 이는 인덱스를 지정하지 않는 이후의 클러스터 작업에 영향을 줍니다.

    클러스터 옵션을 변경하면 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-SET-WITHOUT-OIDS"></a>`SET WITHOUT OIDS`
:   `oid` 시스템 열을 제거하는 하위 호환 구문입니다. `oid` 시스템 열은 더 이상 추가할 수 없으므로 이는 아무 효과가 없습니다.

<a id="SQL-ALTERTABLE-DESC-SET-ACCESS-METHOD"></a>`SET ACCESS METHOD`
:   이 형식은 지정한 접근 메서드를 사용하여 테이블을 다시 써서 테이블의 접근 메서드를 변경합니다. `DEFAULT`를 지정하면 [default_table_access_method](runtime-config-client.md#GUC-DEFAULT-TABLE-ACCESS-METHOD) 구성 매개변수로 설정된 접근 메서드를 선택합니다. 자세한 정보는 [62장](https://www.postgresql.org/docs/19/tableam.html)을 참고하세요.

    파티션된 테이블에 적용하면 다시 쓸 데이터는 없지만, 이후에 만들어지는 파티션은 `USING` 절로 재정의하지 않는 한 지정한 접근 메서드를 기본값으로 사용합니다. `DEFAULT`를 지정하면 이전 값이 제거되어 이후의 파티션은 `default_table_access_method`를 기본값으로 사용합니다.

<a id="SQL-ALTERTABLE-DESC-SET-TABLESPACE"></a>`SET TABLESPACE`
:   이 형식은 테이블의 테이블스페이스를 지정한 테이블스페이스로 변경하고, 테이블과 연결된 데이터 파일을 새 테이블스페이스로 이동합니다. 테이블에 인덱스가 있어도 이동되지 않지만, 추가 `SET TABLESPACE` 명령으로 따로 이동할 수 있습니다. 파티션된 테이블에 적용하면 아무것도 이동되지 않지만, 이후에 `CREATE TABLE PARTITION OF`로 만들어지는 파티션은 `TABLESPACE` 절로 재정의하지 않는 한 그 테이블스페이스를 사용합니다.

    `ALL IN TABLESPACE` 형식을 사용하면 현재 데이터베이스에서 한 테이블스페이스에 있는 모든 테이블을 이동할 수 있습니다. 이 형식은 먼저 이동할 모든 테이블을 잠근 다음 각각을 이동합니다. 이 형식은 지정한 역할이 소유한 테이블만 이동하는 `OWNED BY`도 지원합니다. `NOWAIT` 옵션을 지정하면 필요한 모든 잠금을 즉시 얻을 수 없을 때 명령이 실패합니다. 이 명령은 시스템 카탈로그를 이동하지 않는다는 점에 유의하세요. 원하면 대신 `ALTER DATABASE`나 명시적 `ALTER TABLE` 호출을 사용하세요. `information_schema` 릴레이션은 시스템 카탈로그의 일부로 간주되지 않으며 이동됩니다. [`CREATE TABLESPACE`](sql-createtablespace.md)도 참고하세요.

<a id="SQL-ALTERTABLE-DESC-SET-LOGGED-UNLOGGED"></a>`SET { LOGGED | UNLOGGED }`
:   이 형식은 테이블을 로그를 남기지 않는 테이블에서 로그를 남기는 테이블로, 또는 그 반대로 변경합니다([`UNLOGGED`](sql-createtable.md#SQL-CREATETABLE-UNLOGGED) 참고). 임시 테이블에는 적용할 수 없습니다.

    이는 테이블에 연결된 모든 시퀀스(식별 열이나 serial 열용)의 지속성도 변경합니다. 하지만 그러한 시퀀스의 지속성을 별도로 변경할 수도 있습니다.

    이 형식은 파티션된 테이블에서 지원되지 않습니다.

<a id="SQL-ALTERTABLE-DESC-SET-STORAGE-PARAMETER"></a>`SET ( storage_parameter [= value] [, ... ] )`
:   이 형식은 테이블의 저장소 매개변수를 하나 이상 변경합니다. 사용할 수 있는 매개변수에 관한 자세한 내용은 [`CREATE TABLE`](sql-createtable.md) 문서의 [저장소 매개변수](sql-createtable.md#SQL-CREATETABLE-STORAGE-PARAMETERS)를 참고하세요. 이 명령으로 테이블 내용이 즉시 수정되지는 않는다는 점에 유의하세요. 매개변수에 따라 원하는 효과를 얻으려면 테이블을 다시 써야 할 수 있습니다. 이는 [`VACUUM FULL`](sql-vacuum.md), [`CLUSTER`](sql-cluster.md), 또는 테이블을 강제로 다시 쓰는 `ALTER TABLE`의 형식 가운데 하나로 할 수 있습니다. 플래너 관련 매개변수의 경우 변경은 다음에 테이블을 잠글 때부터 적용되므로 현재 실행 중인 쿼리에는 영향을 주지 않습니다.

    fillfactor, TOAST, autovacuum 저장소 매개변수와 플래너 매개변수 `parallel_workers`에 대해서는 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

<a id="SQL-ALTERTABLE-DESC-RESET-STORAGE-PARAMETER"></a>`RESET ( storage_parameter [, ... ] )`
:   이 형식은 하나 이상의 저장소 매개변수를 기본값으로 재설정합니다. `SET`과 마찬가지로 테이블을 완전히 갱신하려면 테이블을 다시 써야 할 수 있습니다.

<a id="SQL-ALTERTABLE-DESC-INHERIT"></a>`INHERIT parent_table`
:   이 형식은 대상 테이블을 지정한 부모 테이블의 새 자식으로 추가합니다. 이후 부모에 대한 쿼리에는 대상 테이블의 레코드가 포함됩니다. 자식으로 추가되려면 대상 테이블에 이미 부모와 같은 모든 열이 들어 있어야 합니다(추가 열이 있어도 됩니다). 열의 데이터 타입이 일치해야 합니다.

    또한 부모의 모든 `CHECK`와 `NOT NULL` 제약 조건이 자식에도 존재해야 합니다. 단, 상속할 수 없다고 표시된 것(즉, `ALTER TABLE ... ADD CONSTRAINT ... NO INHERIT`로 만든 것)은 무시됩니다. 일치하는 모든 자식 테이블 제약 조건은 상속할 수 없다고 표시되어 있지 않아야 합니다. 현재 `UNIQUE`, `PRIMARY KEY`, `FOREIGN KEY` 제약 조건은 고려되지 않지만 이는 향후 바뀔 수 있습니다.

<a id="SQL-ALTERTABLE-DESC-NO-INHERIT"></a>`NO INHERIT parent_table`
:   이 형식은 지정한 부모 테이블의 자식 목록에서 대상 테이블을 제거합니다. 부모 테이블에 대한 쿼리에는 더 이상 대상 테이블에서 가져온 레코드가 포함되지 않습니다.

<a id="SQL-ALTERTABLE-DESC-OF"></a>`OF type_name`
:   이 형식은 `CREATE TABLE OF`로 만든 것처럼 테이블을 복합 타입에 연결합니다. 테이블의 열 이름과 타입 목록은 복합 타입의 목록과 정확히 일치해야 합니다. 테이블은 다른 어떤 테이블도 상속하지 않아야 합니다. 이러한 제한은 `CREATE TABLE OF`가 동등한 테이블 정의를 허용하도록 보장합니다.

<a id="SQL-ALTERTABLE-DESC-NOT-OF"></a>`NOT OF`
:   이 형식은 타입 있는 테이블을 그 타입에서 분리합니다.

<a id="SQL-ALTERTABLE-DESC-OWNER-TO"></a>`OWNER TO`
:   이 형식은 테이블, 시퀀스, 뷰, 구체화된 뷰, 외부 테이블의 소유자를 지정한 사용자로 변경합니다.

<a id="SQL-ALTERTABLE-REPLICA-IDENTITY"></a>`REPLICA IDENTITY`
:   이 형식은 갱신되거나 삭제된 행을 식별하기 위해 미리 쓰기 로그에 기록되는 정보를 변경합니다. 대부분의 경우 각 열의 이전 값은 새 값과 다를 때만 기록됩니다. 하지만 이전 값이 외부에 저장되어 있으면 변경 여부에 관계없이 항상 기록됩니다. 이 옵션은 논리적 복제를 사용할 때를 제외하고 아무 효과가 없습니다.

    <a id="SQL-ALTERTABLE-REPLICA-IDENTITY-DEFAULT"></a>`DEFAULT`
    :   기본 키 열의 이전 값을 기록합니다. 이는 시스템 테이블이 아닌 테이블의 기본값입니다. 기본 키가 없으면 동작은 `NOTHING`과 같습니다.

    <a id="SQL-ALTERTABLE-REPLICA-IDENTITY-USING-INDEX"></a>`USING INDEX index_name`
    :   이름을 지정한 인덱스에 포함된 열의 이전 값을 기록합니다. 이 인덱스는 고유하고, 부분 인덱스가 아니고, 지연할 수 없고, `NOT NULL`로 표시된 열만 포함해야 합니다. 이 인덱스가 삭제되면 동작은 `NOTHING`과 같습니다.

    <a id="SQL-ALTERTABLE-REPLICA-IDENTITY-FULL"></a>`FULL`
    :   행에 있는 모든 열의 이전 값을 기록합니다.

    <a id="SQL-ALTERTABLE-REPLICA-IDENTITY-NOTHING"></a>`NOTHING`
    :   이전 행에 관한 정보를 기록하지 않습니다. 이는 시스템 테이블의 기본값입니다.

<a id="SQL-ALTERTABLE-DESC-RENAME"></a>`RENAME`
:   `RENAME` 형식은 테이블(또는 인덱스, 시퀀스, 뷰, 구체화된 뷰, 외부 테이블)의 이름, 테이블에 있는 개별 열의 이름, 또는 테이블 제약 조건의 이름을 변경합니다. 기반 인덱스가 있는 제약 조건의 이름을 바꾸면 인덱스의 이름도 바뀝니다. 저장된 데이터에는 영향이 없습니다.

<a id="SQL-ALTERTABLE-DESC-SET-SCHEMA"></a>`SET SCHEMA`
:   이 형식은 테이블을 다른 스키마로 이동합니다. 연결된 인덱스, 제약 조건, 테이블 열이 소유한 시퀀스도 함께 이동합니다.

<a id="SQL-ALTERTABLE-ATTACH-PARTITION"></a>`ATTACH PARTITION partition_name { FOR VALUES partition_bound_spec | DEFAULT }`
:   이 형식은 기존 테이블(그 자체가 파티션된 테이블일 수 있음)을 대상 테이블의 파티션으로 연결합니다. 테이블은 `FOR VALUES`를 사용하여 특정 값에 대한 파티션으로 연결하거나 `DEFAULT`를 사용하여 기본 파티션으로 연결할 수 있습니다. 대상 테이블의 각 인덱스에 대해, 동등한 유효한 인덱스가 파티션에 이미 존재하면 ALTER INDEX ATTACH PARTITION을 실행한 것처럼 대상 테이블의 인덱스에 연결되고, 그러지 않으면 대응하는 새 인덱스가 만들어집니다. 파티션의 유효하지 않은 인덱스는 건너뜁니다. 기존 테이블이 외부 테이블이면, 현재 대상 테이블에 `UNIQUE` 인덱스가 있는 경우 그 테이블을 대상 테이블의 파티션으로 연결하는 것이 허용되지 않는다는 점에 유의하세요. ([CREATE FOREIGN TABLE](sql-createforeigntable.md)도 참고하세요.) 대상 테이블에 존재하는 각 사용자 정의 행 수준 트리거에 대해 대응하는 트리거가 연결된 테이블에 만들어집니다.

    `FOR VALUES`를 사용하는 파티션은 `partition_bound_spec`에 [`CREATE TABLE`](sql-createtable.md)과 같은 구문을 사용합니다. 파티션 경계 지정은 대상 테이블의 파티셔닝 전략과 파티션 키에 대응해야 합니다. 연결할 테이블에는 대상 테이블과 같은 모든 열이 있어야 하고 그 이상은 없어야 하며, 열 타입도 일치해야 합니다. 또한 대상 테이블의 모든 `NOT NULL`과 `CHECK` 제약 조건이 `NO INHERIT`로 표시되지 않은 상태로 있어야 합니다. 현재 `FOREIGN KEY` 제약 조건은 고려되지 않습니다. 부모 테이블의 `UNIQUE`와 `PRIMARY KEY` 제약 조건이 파티션에 아직 존재하지 않으면 만들어집니다.

    새 파티션이 일반 테이블이면 테이블의 기존 행이 파티션 제약 조건을 위반하지 않는지 확인하기 위해 전체 테이블 스캔을 수행합니다. 이 명령을 실행하기 전에 원하는 파티션 제약 조건을 만족하는 행만 허용하는 유효한 `CHECK` 제약 조건을 테이블에 추가하면 이 스캔을 피할 수 있습니다. 파티션 제약 조건을 검증하기 위해 테이블을 스캔할 필요가 없다는 것을 결정하는 데 이 `CHECK` 제약 조건이 사용됩니다. 하지만 파티션 키 가운데 표현식이 있고 파티션이 `NULL` 값을 허용하지 않으면 이 방법은 통하지 않습니다. `NULL` 값을 허용하지 않을 목록 파티션을 연결하면, 파티션 키 열이 표현식이 아닌 한 그 열에 `NOT NULL` 제약 조건도 추가하세요.

    새 파티션이 외부 테이블이면, 외부 테이블의 모든 행이 파티션 제약 조건을 따르는지 확인하기 위한 작업을 전혀 하지 않습니다. (외부 테이블의 제약 조건에 관한 [CREATE FOREIGN TABLE](sql-createforeigntable.md)의 설명을 참고하세요.)

    테이블에 기본 파티션이 있으면, 새 파티션을 정의할 때 기본 파티션의 파티션 제약 조건이 변경됩니다. 기본 파티션에는 새 파티션으로 이동해야 하는 행이 들어 있을 수 없으며, 그런 행이 없는지 확인하기 위해 스캔됩니다. 새 파티션의 스캔과 마찬가지로, 적절한 `CHECK` 제약 조건이 있으면 이 스캔을 피할 수 있습니다. 또한 새 파티션의 스캔과 마찬가지로, 기본 파티션이 외부 테이블이면 항상 건너뜁니다.

    파티션을 연결하면 연결되는 테이블과 기본 파티션(있는 경우)에 대한 `ACCESS EXCLUSIVE` 잠금 외에 부모 테이블에 대한 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

    연결되는 테이블 자체가 파티션된 테이블이면 모든 하위 파티션에 대한 추가 잠금도 보유해야 합니다. 기본 파티션 자체가 파티션된 테이블인 경우도 마찬가지입니다. [5.13.2.2절](ddl-partitioning.md#DDL-PARTITIONING-DECLARATIVE-MAINTENANCE)에 설명된 대로 `CHECK` 제약 조건을 추가하면 하위 파티션의 잠금을 피할 수 있습니다.

<a id="SQL-ALTERTABLE-DETACH-PARTITION"></a>`DETACH PARTITION partition_name [ CONCURRENTLY | FINALIZE ]`
:   이 형식은 대상 테이블에서 지정한 파티션을 분리합니다. 분리된 파티션은 독립형 테이블로 계속 존재하지만, 분리되기 전의 테이블과 더 이상 아무 관계도 없습니다. 대상 테이블의 인덱스에 연결되어 있던 모든 인덱스가 분리됩니다. 대상 테이블의 트리거를 복제하여 만들어진 모든 트리거가 제거됩니다. 외래 키 제약 조건에서 이 파티션된 테이블을 참조하는 모든 테이블에 `SHARE` 잠금을 얻습니다.

    `CONCURRENTLY`를 지정하면 파티션된 테이블에 접근하고 있을 수 있는 다른 세션을 차단하지 않기 위해 더 낮은 잠금 수준을 사용하여 실행됩니다. 이 모드에서는 내부적으로 두 개의 트랜잭션을 사용합니다. 첫 번째 트랜잭션에서는 부모 테이블과 파티션 모두에 `SHARE UPDATE EXCLUSIVE` 잠금을 얻고 파티션을 분리 중이라고 표시합니다. 그 시점에 트랜잭션이 커밋되고, 파티션된 테이블을 사용하는 다른 모든 트랜잭션을 기다립니다. 그 모든 트랜잭션이 완료되면 두 번째 트랜잭션이 파티션된 테이블에 `SHARE UPDATE EXCLUSIVE`를, 파티션에 `ACCESS EXCLUSIVE`를 얻고 분리 과정이 완료됩니다. `CONCURRENTLY`는 트랜잭션 블록에서 실행할 수 없으며, 파티션된 테이블에 기본 파티션이 들어 있으면 허용되지 않습니다.

    `FINALIZE`를 지정하면 취소되거나 중단된 이전 `DETACH CONCURRENTLY` 호출을 완료합니다. 파티션된 테이블에서 한 번에 최대 하나의 파티션만 분리 보류 상태일 수 있습니다.

`RENAME`, `SET SCHEMA`, `ATTACH PARTITION`, `DETACH PARTITION`을 제외하고, 단일 테이블에 작용하는 `ALTER TABLE`의 모든 형식은 함께 적용할 여러 변경의 목록으로 결합할 수 있습니다. 예를 들어 단일 명령으로 여러 열을 추가하거나 여러 열의 타입을 변경할 수 있습니다. 이는 테이블을 한 번만 처리하면 되므로 큰 테이블에서 특히 유용합니다.

`ALTER TABLE`을 사용하려면 테이블을 소유해야 합니다. 테이블의 스키마나 테이블스페이스를 변경하려면 새 스키마나 테이블스페이스에 대한 `CREATE` 권한도 있어야 합니다. 테이블을 부모 테이블의 새 자식으로 추가하려면 부모 테이블도 소유해야 합니다. 또한 테이블을 새 파티션으로 연결하려면 연결되는 테이블을 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 테이블의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 테이블을 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 테이블의 소유권을 변경할 수 있습니다.) 열을 추가하거나 열 타입을 변경하거나 `OF` 절을 사용하려면 데이터 타입에 대한 `USAGE` 권한도 있어야 합니다.

## 매개변수

<a id="SQL-ALTERTABLE-PARMS-IF-EXISTS"></a>`IF EXISTS`
:   테이블이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

<a id="SQL-ALTERTABLE-PARMS-NAME"></a>`name`
:   변경할 기존 테이블의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 변경됩니다. `ONLY`를 지정하지 않으면 그 테이블과 (있으면) 모든 하위 테이블이 변경됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다.

<a id="SQL-ALTERTABLE-PARMS-COLUMN-NAME"></a>`column_name`
:   새 열이나 기존 열의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-NEW-COLUMN-NAME"></a>`new_column_name`
:   기존 열의 새 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-NEW-NAME"></a>`new_name`
:   테이블의 새 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-DATA-TYPE"></a>`data_type`
:   새 열의 데이터 타입 또는 기존 열의 새 데이터 타입입니다.

<a id="SQL-ALTERTABLE-PARMS-TABLE-CONSTRAINT"></a>`table_constraint`
:   테이블의 새 테이블 제약 조건입니다.

<a id="SQL-ALTERTABLE-PARMS-CONSTRAINT-NAME"></a>`constraint_name`
:   새 제약 조건이나 기존 제약 조건의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-CASCADE"></a>`CASCADE`
:   삭제된 열이나 제약 조건에 의존하는 객체(예: 그 열을 참조하는 뷰)와, 다시 그 객체에 의존하는 모든 객체를 자동으로 삭제합니다([5.16절](ddl-depend.md) 참고).

<a id="SQL-ALTERTABLE-PARMS-RESTRICT"></a>`RESTRICT`
:   종속된 객체가 있으면 열이나 제약 조건의 삭제를 거부합니다. 이것이 기본 동작입니다.

<a id="SQL-ALTERTABLE-PARMS-TRIGGER-NAME"></a>`trigger_name`
:   비활성화하거나 활성화할 단일 트리거의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-ALL"></a>`ALL`
:   테이블에 속한 모든 트리거를 비활성화하거나 활성화합니다. (트리거 가운데 외래 키 제약 조건이나 지연 가능한 고유성 및 배제 제약 조건을 구현하는 데 사용되는 것과 같은 내부적으로 생성된 제약 조건 트리거가 있으면 슈퍼유저 권한이 필요합니다.)

<a id="SQL-ALTERTABLE-PARMS-USER"></a>`USER`
:   외래 키 제약 조건이나 지연 가능한 고유성 및 배제 제약 조건을 구현하는 데 사용되는 것과 같은 내부적으로 생성된 제약 조건 트리거를 제외하고, 테이블에 속한 모든 트리거를 비활성화하거나 활성화합니다.

<a id="SQL-ALTERTABLE-PARMS-INDEX-NAME"></a>`index_name`
:   기존 인덱스의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-STORAGE-PARAMETER"></a>`storage_parameter`
:   테이블 저장소 매개변수의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-VALUE"></a>`value`
:   테이블 저장소 매개변수의 새 값입니다. 매개변수에 따라 숫자이거나 단어일 수 있습니다.

<a id="SQL-ALTERTABLE-PARMS-PARENT-TABLE"></a>`parent_table`
:   이 테이블과 연결하거나 연결을 해제할 부모 테이블입니다.

<a id="SQL-ALTERTABLE-PARMS-NEW-OWNER"></a>`new_owner`
:   테이블의 새 소유자의 사용자 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-NEW-ACCESS-METHOD"></a>`new_access_method`
:   테이블을 변환할 접근 메서드의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-NEW-TABLESPACE"></a>`new_tablespace`
:   테이블을 이동할 테이블스페이스의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-NEW-SCHEMA"></a>`new_schema`
:   테이블을 이동할 스키마의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-PARTITION-NAME"></a>`partition_name`
:   새 파티션으로 연결하거나 이 테이블에서 분리할 테이블의 이름입니다.

<a id="SQL-ALTERTABLE-PARMS-PARTITION-BOUND-SPEC"></a>`partition_bound_spec`
:   새 파티션의 파티션 경계 지정입니다. 그 구문에 관한 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

## 참고 {#SQL-ALTERTABLE-NOTES}

키워드 `COLUMN`은 의미가 없으며 생략할 수 있습니다.

`ADD COLUMN`으로 열을 추가하고 변동성이 아닌 `DEFAULT`를 지정하면, 문을 실행하는 시점에 기본값을 평가하고 그 결과를 테이블의 메타데이터에 저장하며, 기존 행에 접근할 때 그 값을 반환합니다. 값은 테이블을 다시 쓸 때만 적용되므로 큰 테이블에서도 `ALTER TABLE`이 매우 빠릅니다. 열 제약 조건을 지정하지 않으면 `DEFAULT`로 NULL을 사용합니다. 두 경우 모두 테이블을 다시 쓸 필요가 없습니다.

변동성 `DEFAULT`(예: `clock_timestamp()`)가 있는 열, 저장형 생성된 열, 식별 열, 또는 제약 조건이 있는 도메인 데이터 타입의 열을 추가하면 전체 테이블과 그 인덱스를 다시 쓰게 됩니다. 가상 생성된 열을 추가할 때는 다시 쓸 필요가 전혀 없습니다.

기존 열의 타입을 변경하면 보통 전체 테이블과 그 인덱스를 다시 쓰게 됩니다. 예외로, 기존 열의 타입을 변경할 때 `USING` 절이 열 내용을 변경하지 않고, 이전 타입이 새 타입으로 바이너리 강제 변환 가능하거나 새 타입에 대한 제약 없는 도메인이면 테이블을 다시 쓸 필요가 없습니다. 하지만 새 인덱스가 기존 인덱스와 논리적으로 동등함을 시스템이 확인할 수 없는 한 인덱스는 여전히 다시 만들어집니다. 예를 들어 열의 콜레이션이 변경되었으면 새 정렬 순서가 다를 수 있으므로 인덱스를 다시 만들어야 합니다. 하지만 콜레이션이 변경되지 않으면 `text`에서 `varchar`로(또는 그 반대로) 열을 변경할 때 이 데이터 타입들이 똑같이 정렬되므로 인덱스를 다시 만들지 않아도 됩니다.

큰 테이블의 경우 테이블이나 인덱스를 다시 만드는 데 상당한 시간이 걸릴 수 있으며, 일시적으로 최대 두 배의 디스크 공간이 필요합니다.

`CHECK`나 `NOT NULL` 제약 조건을 추가하려면 기존 행이 제약 조건을 충족하는지 확인하기 위해 테이블을 스캔해야 하지만, 테이블을 다시 쓸 필요는 없습니다. `CHECK` 제약 조건을 `NOT ENFORCED`로 추가하면 검증을 수행하지 않습니다.

마찬가지로 새 파티션을 연결할 때 기존 행이 파티션 제약 조건을 충족하는지 확인하기 위해 파티션을 스캔할 수 있습니다.

단일 `ALTER TABLE`에 여러 변경을 지정할 수 있는 옵션을 제공하는 주된 이유는, 그렇게 하면 여러 번의 테이블 스캔이나 다시 쓰기를 테이블에 대한 한 번의 처리로 결합할 수 있기 때문입니다.

새 외래 키, 체크, not-null 제약 조건을 검증하기 위해 큰 테이블을 스캔하면 시간이 오래 걸릴 수 있으며, `ALTER TABLE ADD CONSTRAINT` 명령이 커밋될 때까지 테이블에 대한 다른 갱신이 차단됩니다. `NOT VALID` 제약 조건 옵션의 주된 목적은 제약 조건 추가가 동시 갱신에 주는 영향을 줄이는 것입니다. `NOT VALID`를 사용하면 `ADD CONSTRAINT` 명령은 테이블을 스캔하지 않으며 즉시 커밋할 수 있습니다. 그 후 `VALIDATE CONSTRAINT` 명령을 실행하여 기존 행이 제약 조건을 만족하는지 검증할 수 있습니다. 검증 단계는 다른 트랜잭션이 삽입하거나 갱신하는 행에 대해 제약 조건을 강제한다는 것을 알고 있으므로 동시 갱신을 차단할 필요가 없으며, 이미 존재하던 행만 확인하면 됩니다. 따라서 검증은 변경되는 테이블에 `SHARE UPDATE EXCLUSIVE` 잠금만 얻습니다. (제약 조건이 외래 키이면 제약 조건이 참조하는 테이블에 대한 `ROW SHARE` 잠금도 필요합니다.) 동시성을 개선하는 것 외에도, 테이블에 기존 위반이 들어 있는 것으로 알려진 경우 `NOT VALID`와 `VALIDATE CONSTRAINT`를 사용하는 것이 유용할 수 있습니다. 제약 조건이 적용되면 새 위반은 삽입할 수 없으며, `VALIDATE CONSTRAINT`가 마침내 성공할 때까지 기존 문제를 여유 있게 수정할 수 있습니다.

`DROP COLUMN` 형식은 열을 물리적으로 제거하지 않고, 단순히 SQL 작업에 보이지 않게 만듭니다. 이후 테이블의 삽입 및 갱신 작업은 그 열에 null 값을 저장합니다. 따라서 열을 삭제하는 것은 빠르지만, 삭제된 열이 차지하는 공간이 회수되지 않으므로 테이블의 디스크상 크기가 즉시 줄어들지 않습니다. 공간은 기존 행이 갱신됨에 따라 시간이 지나면서 회수됩니다.

삭제된 열이 차지하는 공간을 즉시 회수하도록 강제하려면 전체 테이블을 다시 쓰는 `ALTER TABLE`의 형식 가운데 하나를 실행하면 됩니다. 이렇게 하면 삭제된 열이 null 값으로 교체된 상태로 각 행이 재구성됩니다.

테이블을 다시 쓰는 `ALTER TABLE` 형식은 MVCC에 안전하지 않습니다. 테이블을 다시 쓴 후, 다시 쓰기 전에 얻은 스냅숏을 사용하는 동시 트랜잭션에는 테이블이 비어 있는 것처럼 보입니다. 자세한 내용은 [13.6절](mvcc-caveats.md)을 참고하세요.

`SET DATA TYPE`의 `USING` 옵션은 실제로 행의 이전 값과 관련된 모든 표현식을 지정할 수 있습니다. 즉, 변환되는 열뿐만 아니라 다른 열도 참조할 수 있습니다. 이렇게 하면 `SET DATA TYPE` 구문으로 매우 일반적인 변환을 수행할 수 있습니다. 이러한 유연성 때문에 `USING` 표현식은 열의 기본값(있는 경우)에 적용되지 않습니다. 그 결과가 기본값에 요구되는 상수 표현식이 아닐 수 있기 때문입니다. 이는 이전 타입에서 새 타입으로의 암시적 캐스트나 할당 캐스트가 없으면, `USING` 절을 제공하더라도 `SET DATA TYPE`이 기본값을 변환하지 못할 수 있음을 의미합니다. 이런 경우 `DROP DEFAULT`로 기본값을 삭제하고 `ALTER TYPE`을 수행한 다음 `SET DEFAULT`를 사용하여 적절한 새 기본값을 추가하세요. 그 열과 관련된 인덱스와 제약 조건에도 비슷한 고려 사항이 적용됩니다.

테이블에 하위 테이블이 있으면, 하위 테이블에 똑같이 하지 않고 부모 테이블에서 열을 추가하거나 이름을 바꾸거나 타입을 변경하는 것은 허용되지 않습니다. 이렇게 하면 하위 테이블이 항상 부모와 일치하는 열을 갖게 됩니다. 마찬가지로 모든 하위 테이블에서 이름을 바꾸지 않고 부모에서 `CHECK` 제약 조건의 이름을 바꿀 수 없으므로, `CHECK` 제약 조건도 부모와 하위 테이블 사이에서 일치합니다. (하지만 이 제한은 인덱스 기반 제약 조건에는 적용되지 않습니다.) 또한 부모에서 선택하면 하위 테이블에서도 선택하므로, 부모의 제약 조건은 하위 테이블에서도 유효하다고 표시되어 있지 않으면 유효하다고 표시할 수 없습니다. 이 모든 경우에 `ALTER TABLE ONLY`는 거부됩니다.

재귀적 `DROP COLUMN` 작업은 하위 테이블이 다른 부모에서 그 열을 상속하지 않고 그 열을 독립적으로 정의한 적이 없는 경우에만 하위 테이블의 열을 제거합니다. 비재귀적 `DROP COLUMN`(즉, `ALTER TABLE ONLY ... DROP COLUMN`)은 하위 테이블의 열을 절대 제거하지 않고, 대신 상속된 것이 아니라 독립적으로 정의된 것으로 표시합니다. 테이블의 모든 파티션은 파티셔닝 루트와 같은 열을 가져야 하므로, 비재귀적 `DROP COLUMN` 명령은 파티션된 테이블에서 실패합니다.

식별 열에 대한 동작(`ADD GENERATED`, `SET` 등, `DROP IDENTITY`)과 `CLUSTER`, `OWNER`, `TABLESPACE` 동작은 하위 테이블로 절대 재귀하지 않습니다. 즉, 항상 `ONLY`를 지정한 것처럼 동작합니다. 트리거 상태에 영향을 주는 동작은 (`ONLY`를 지정하지 않는 한) 파티션된 테이블의 파티션으로 재귀하지만, 전통적인 상속의 하위 테이블로는 절대 재귀하지 않습니다. 제약 조건 추가는 `NO INHERIT`로 표시되지 않은 `CHECK` 제약 조건에 대해서만 재귀합니다.

시스템 카탈로그 테이블의 어떤 부분도 변경할 수 없습니다.

유효한 매개변수에 관한 추가 설명은 [CREATE TABLE](sql-createtable.md)을 참고하세요. 상속에 관한 추가 정보는 [5장](ddl.md)에 있습니다.

## 예제

테이블에 `varchar` 타입의 열을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ADD COLUMN address varchar(30);
```

이렇게 하면 테이블의 모든 기존 행이 새 열에 대해 null 값으로 채워집니다.

null이 아닌 기본값이 있는 열을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE measurements
  ADD COLUMN mtime timestamp with time zone DEFAULT now();
```

기존 행은 새 열의 값으로 현재 시간이 채워지고, 이후 새 행은 삽입된 시간을 받습니다.

열을 추가하고 나중에 사용할 기본값과 다른 값으로 채우려면 다음과 같이 합니다.

```sql
ALTER TABLE transactions
  ADD COLUMN status varchar(30) DEFAULT 'old',
  ALTER COLUMN status SET DEFAULT 'current';
```

기존 행은 `old`로 채워지지만, 이후 명령의 기본값은 `current`가 됩니다. 효과는 두 하위 명령을 별도의 `ALTER TABLE` 명령으로 실행한 것과 같습니다.

테이블에서 열을 삭제하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors DROP COLUMN address RESTRICT;
```

한 번의 작업으로 기존 열 두 개의 타입을 변경하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors
    ALTER COLUMN address TYPE varchar(80),
    ALTER COLUMN name TYPE varchar(100);
```

Unix 타임스탬프가 들어 있는 정수 열을 `USING` 절을 통해 `timestamp with time zone`으로 변경하려면 다음과 같이 합니다.

```sql
ALTER TABLE foo
    ALTER COLUMN foo_timestamp SET DATA TYPE timestamp with time zone
    USING
        timestamp with time zone 'epoch' + foo_timestamp * interval '1 second';
```

열에 새 데이터 타입으로 자동으로 캐스트되지 않는 기본 표현식이 있을 때 같은 작업을 하려면 다음과 같이 합니다.

```sql
ALTER TABLE foo
    ALTER COLUMN foo_timestamp DROP DEFAULT,
    ALTER COLUMN foo_timestamp TYPE timestamp with time zone
    USING
        timestamp with time zone 'epoch' + foo_timestamp * interval '1 second',
    ALTER COLUMN foo_timestamp SET DEFAULT now();
```

기존 열의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors RENAME COLUMN address TO city;
```

기존 테이블의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors RENAME TO suppliers;
```

기존 제약 조건의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors RENAME CONSTRAINT zipchk TO zip_check;
```

열에 not-null 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ALTER COLUMN street SET NOT NULL;
```

열에서 not-null 제약 조건을 제거하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ALTER COLUMN street DROP NOT NULL;
```

테이블과 모든 자식에 체크 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ADD CONSTRAINT zipchk CHECK (char_length(zipcode) = 5);
```

자식을 제외하고 테이블에만 체크 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ADD CONSTRAINT zipchk CHECK (char_length(zipcode) = 5) NO INHERIT;
```

(이 체크 제약 조건은 이후의 자식에도 상속되지 않습니다.)

테이블과 모든 자식에서 체크 제약 조건을 제거하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors DROP CONSTRAINT zipchk;
```

한 테이블에서만 체크 제약 조건을 제거하려면 다음과 같이 합니다.

```sql
ALTER TABLE ONLY distributors DROP CONSTRAINT zipchk;
```

(체크 제약 조건은 모든 자식 테이블에 그대로 남습니다.)

테이블에 외래 키 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ADD CONSTRAINT distfk FOREIGN KEY (address) REFERENCES addresses (address);
```

다른 작업에 주는 영향을 최소화하면서 테이블에 외래 키 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ADD CONSTRAINT distfk FOREIGN KEY (address) REFERENCES addresses (address) NOT VALID;
ALTER TABLE distributors VALIDATE CONSTRAINT distfk;
```

테이블에 (다중 열) 고유 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors ADD CONSTRAINT dist_id_zipcode_key UNIQUE (dist_id, zipcode);
```

테이블에 이름이 자동으로 지정되는 기본 키 제약 조건을 추가하려면 다음과 같이 합니다. 테이블은 기본 키를 하나만 가질 수 있다는 점에 주의하세요.

```sql
ALTER TABLE distributors ADD PRIMARY KEY (dist_id);
```

테이블을 다른 테이블스페이스로 이동하려면 다음과 같이 합니다.

```sql
ALTER TABLE distributors SET TABLESPACE fasttablespace;
```

테이블을 다른 스키마로 이동하려면 다음과 같이 합니다.

```sql
ALTER TABLE myschema.distributors SET SCHEMA yourschema;
```

인덱스를 다시 만드는 동안 갱신을 차단하지 않고 기본 키 제약 조건을 다시 만들려면 다음과 같이 합니다.

```sql
CREATE UNIQUE INDEX CONCURRENTLY dist_id_temp_idx ON distributors (dist_id);
ALTER TABLE distributors DROP CONSTRAINT distributors_pkey,
    ADD CONSTRAINT distributors_pkey PRIMARY KEY USING INDEX dist_id_temp_idx;
```

범위 파티션된 테이블에 파티션을 연결하려면 다음과 같이 합니다.

```sql
ALTER TABLE measurement
    ATTACH PARTITION measurement_y2016m07 FOR VALUES FROM ('2016-07-01') TO ('2016-08-01');
```

목록 파티션된 테이블에 파티션을 연결하려면 다음과 같이 합니다.

```sql
ALTER TABLE cities
    ATTACH PARTITION cities_ab FOR VALUES IN ('a', 'b');
```

해시 파티션된 테이블에 파티션을 연결하려면 다음과 같이 합니다.

```sql
ALTER TABLE orders
    ATTACH PARTITION orders_p4 FOR VALUES WITH (MODULUS 4, REMAINDER 3);
```

파티션된 테이블에 기본 파티션을 연결하려면 다음과 같이 합니다.

```sql
ALTER TABLE cities
    ATTACH PARTITION cities_partdef DEFAULT;
```

파티션된 테이블에서 파티션을 분리하려면 다음과 같이 합니다.

```sql
ALTER TABLE measurement
    DETACH PARTITION measurement_y2015m12;
```

## 호환성

`ADD [COLUMN]`, `DROP [COLUMN]`, `DROP IDENTITY`, `RESTART`, `SET DEFAULT`, `SET DATA TYPE`(`USING` 없이), `SET GENERATED`, `SET sequence_option` 형식은 SQL 표준을 따릅니다. `ADD table_constraint` 형식은 `USING INDEX`와 `NOT VALID` 절을 생략하고 제약 조건 유형이 `CHECK`, `UNIQUE`, `PRIMARY KEY`, `REFERENCES` 가운데 하나일 때 SQL 표준을 따릅니다. 다른 형식은 SQL 표준에 대한 PostgreSQL 확장입니다. 또한 단일 `ALTER TABLE` 명령에 둘 이상의 조작을 지정하는 기능도 확장입니다.

`ALTER TABLE DROP COLUMN`을 사용하여 테이블의 유일한 열을 삭제하고 열이 없는 테이블을 남길 수 있습니다. 이는 열이 없는 테이블을 허용하지 않는 SQL의 확장입니다.

## 함께 보기

-   [CREATE TABLE](sql-createtable.md)
