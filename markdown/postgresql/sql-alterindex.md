<!-- 원문: https://www.postgresql.org/docs/19/sql-alterindex.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER INDEX {#SQL-ALTERINDEX}

ALTER INDEX: 인덱스의 정의를 변경합니다

## 개요

```text
ALTER INDEX [ IF EXISTS ] name RENAME TO new_name
ALTER INDEX [ IF EXISTS ] name SET TABLESPACE tablespace_name
ALTER INDEX name ATTACH PARTITION index_name
ALTER INDEX name [ NO ] DEPENDS ON EXTENSION extension_name
ALTER INDEX [ IF EXISTS ] name SET ( storage_parameter [= value] [, ... ] )
ALTER INDEX [ IF EXISTS ] name RESET ( storage_parameter [, ... ] )
ALTER INDEX [ IF EXISTS ] name ALTER [ COLUMN ] column_number
    SET STATISTICS integer
ALTER INDEX ALL IN TABLESPACE name [ OWNED BY role_name [, ... ] ]
    SET TABLESPACE new_tablespace [ NOWAIT ]
```

## 설명

`ALTER INDEX`는 기존 인덱스의 정의를 변경합니다. 아래에서 설명하는 여러 하위 형식이 있습니다. 필요한 잠금 수준은 하위 형식마다 다를 수 있다는 점에 유의하세요. 명시적으로 언급하지 않는 한 `ACCESS EXCLUSIVE` 잠금을 유지합니다. 여러 하위 명령을 나열하면 하위 명령들이 요구하는 잠금 가운데 가장 엄격한 잠금을 유지합니다.

`RENAME`
:   `RENAME` 형식은 인덱스의 이름을 변경합니다. 인덱스가 테이블 제약 조건(`UNIQUE`, `PRIMARY KEY`, `EXCLUDE` 가운데 하나)과 연결되어 있으면 제약 조건의 이름도 바뀝니다. 저장된 데이터에는 영향이 없습니다.

    인덱스의 이름을 바꾸면 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

`SET TABLESPACE`
:   이 형식은 인덱스의 테이블스페이스를 지정한 테이블스페이스로 변경하고, 인덱스와 관련된 데이터 파일을 새 테이블스페이스로 이동합니다. 인덱스의 테이블스페이스를 변경하려면 인덱스를 소유하고 새 테이블스페이스에 대한 `CREATE` 권한이 있어야 합니다. `ALL IN TABLESPACE` 형식을 사용하면 현재 데이터베이스에서 한 테이블스페이스에 있는 모든 인덱스를 이동할 수 있으며, 이 형식은 이동할 모든 인덱스를 잠근 다음 하나씩 이동합니다. 이 형식은 지정한 역할이 소유한 인덱스만 이동하는 `OWNED BY`도 지원합니다. `NOWAIT` 옵션을 지정하면 필요한 모든 잠금을 즉시 얻을 수 없는 경우 명령이 실패합니다. 이 명령은 시스템 카탈로그를 이동하지 않는다는 점에 유의하세요. 원하면 대신 `ALTER DATABASE`나 명시적인 `ALTER INDEX` 호출을 사용하세요. [`CREATE TABLESPACE`](sql-createtablespace.md)도 참고하세요.

`ATTACH PARTITION index_name`
:   이름을 지정한 인덱스(스키마로 한정할 수 있음)를 변경되는 인덱스에 연결합니다. 이름을 지정한 인덱스는 변경되는 인덱스가 있는 테이블의 파티션에 있어야 하며 동등한 정의를 가져야 합니다. 연결된 인덱스는 단독으로 삭제할 수 없으며, 부모 인덱스가 삭제되면 자동으로 삭제됩니다.

    이름을 지정한 인덱스가 변경되는 인덱스에 이미 연결되어 있으면, 부모 인덱스가 현재 유효하지 않은 경우 이 명령은 부모 인덱스를 검증하려고 시도합니다.

`DEPENDS ON EXTENSION extension_name`
`NO DEPENDS ON EXTENSION extension_name`
:   이 형식은 인덱스를 확장에 의존하는 것으로 표시하거나, `NO`를 지정하면 그 확장에 더 이상 의존하지 않는 것으로 표시합니다. 확장에 의존하는 것으로 표시된 인덱스는 확장을 삭제할 때 자동으로 삭제됩니다.

`SET ( storage_parameter [= value] [, ... ] )`
:   이 형식은 인덱스의 인덱스 메서드별 저장소 매개변수를 하나 이상 변경합니다. 사용할 수 있는 매개변수에 관한 자세한 내용은 [`CREATE INDEX`](sql-createindex.md)를 참고하세요. 이 명령은 인덱스 내용을 즉시 수정하지 않는다는 점에 유의하세요. 매개변수에 따라서는 원하는 효과를 얻으려면 [`REINDEX`](sql-reindex.md)로 인덱스를 다시 만들어야 할 수도 있습니다.

`RESET ( storage_parameter [, ... ] )`
:   이 형식은 하나 이상의 인덱스 메서드별 저장소 매개변수를 기본값으로 재설정합니다. `SET`과 마찬가지로 인덱스를 완전히 갱신하려면 `REINDEX`가 필요할 수 있습니다.

`ALTER [ COLUMN ] column_number SET STATISTICS integer`
:   이 형식은 이후의 [`ANALYZE`](sql-analyze.md) 작업에 대한 열별 통계 수집 목표를 설정하지만, 표현식으로 정의된 인덱스 열에만 사용할 수 있습니다. 표현식에는 고유한 이름이 없으므로 인덱스 열의 순서 번호를 사용하여 참조합니다. 목표는 0에서 10000까지의 범위로 설정할 수 있습니다. 또는 시스템 기본 통계 목표([default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET))를 사용하도록 되돌리려면 -1로 설정하세요. PostgreSQL 쿼리 플래너의 통계 사용에 관한 자세한 정보는 [14.2절](planner-stats.md)을 참고하세요.

## 매개변수

`IF EXISTS`
:   인덱스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`column_number`
:   순서 번호는 인덱스 열의 (왼쪽에서 오른쪽으로 센) 순서상 위치를 가리킵니다.

`name`
:   변경할 기존 인덱스의 이름(스키마로 한정할 수 있음)입니다.

`new_name`
:   인덱스의 새 이름입니다.

`tablespace_name`
:   인덱스를 이동할 테이블스페이스입니다.

`extension_name`
:   인덱스가 의존할 확장의 이름입니다.

`storage_parameter`
:   인덱스 메서드별 저장소 매개변수의 이름입니다.

`value`
:   인덱스 메서드별 저장소 매개변수의 새 값입니다. 매개변수에 따라 숫자이거나 단어일 수 있습니다.

## 참고

이러한 작업은 [`ALTER TABLE`](sql-altertable.md)로도 할 수 있습니다. `ALTER INDEX`는 사실 `ALTER TABLE`의 형식 가운데 인덱스에 적용되는 것들의 별칭일 뿐입니다.

예전에는 `ALTER INDEX OWNER` 변형이 있었지만 이제는 (경고와 함께) 무시됩니다. 인덱스의 소유자는 테이블의 소유자와 다를 수 없습니다. 테이블의 소유자를 변경하면 인덱스의 소유자도 자동으로 변경됩니다.

시스템 카탈로그 인덱스의 어떤 부분도 변경할 수 없습니다.

## 예제

기존 인덱스의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER INDEX distributors RENAME TO suppliers;
```

인덱스를 다른 테이블스페이스로 이동하려면 다음과 같이 합니다.

```sql
ALTER INDEX distributors SET TABLESPACE fasttablespace;
```

인덱스의 채우기 비율을 변경하려면(인덱스 메서드가 이를 지원한다고 가정) 다음과 같이 합니다.

```sql
ALTER INDEX distributors SET (fillfactor = 75);
REINDEX INDEX distributors;
```

표현식 인덱스의 통계 수집 목표를 설정하려면 다음과 같이 합니다.

```sql
CREATE INDEX coord_idx ON measured (x, y, (z + t));
ALTER INDEX coord_idx ALTER COLUMN 3 SET STATISTICS 1000;
```

## 호환성

`ALTER INDEX`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE INDEX](sql-createindex.md)
-   [REINDEX](sql-reindex.md)
