<!-- 원문: https://www.postgresql.org/docs/19/sql-createdomain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE DOMAIN {#SQL-CREATEDOMAIN}

CREATE DOMAIN: 새 도메인을 정의합니다

## 개요

```text
CREATE DOMAIN name [ AS ] data_type
    [ COLLATE collation ]
    [ DEFAULT expression ]
    [ domain_constraint [ ... ] ]

where domain_constraint is:

[ CONSTRAINT constraint_name ]
{ NOT NULL | NULL | CHECK (expression) }
```

## 설명

`CREATE DOMAIN`은 새 도메인을 만듭니다. 도메인은 본질적으로 선택적 제약 조건(허용되는 값의 집합에 대한 제한)이 있는 데이터 타입입니다. 도메인을 정의하는 사용자가 그 소유자가 됩니다.

스키마 이름을 지정하면(예: `CREATE DOMAIN myschema.mydomain ...`) 도메인은 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 도메인 이름은 그 스키마에 있는 타입과 도메인 가운데 고유해야 합니다.

도메인은 필드에 대한 공통 제약 조건을 한곳으로 추상화하여 유지 관리하는 데 유용합니다. 예를 들어 여러 테이블에 이메일 주소 열이 있고, 모두 주소 구문을 확인하는 같은 CHECK 제약 조건이 필요할 수 있습니다. 각 테이블의 제약 조건을 개별적으로 설정하는 대신 도메인을 정의하세요.

도메인을 만들 수 있으려면 기반 타입에 대한 `USAGE` 권한이 있어야 합니다.

## 매개변수

`name`
:   만들 도메인의 이름(선택적으로 스키마로 한정)입니다.

`data_type`
:   도메인의 기반 데이터 타입입니다. 배열 지정자를 포함할 수 있습니다.

`collation`
:   도메인의 선택적 콜레이션입니다. 콜레이션을 지정하지 않으면 도메인은 기반 데이터 타입과 같은 콜레이션 동작을 갖습니다. `COLLATE`를 지정하면 기반 타입이 콜레이션을 지원해야 합니다.

`DEFAULT expression`
:   `DEFAULT` 절은 도메인 데이터 타입의 열에 대한 기본값을 지정합니다. 값은 변수가 없는 모든 표현식입니다(단, 서브쿼리는 허용되지 않습니다). 기본 표현식의 데이터 타입은 도메인의 데이터 타입과 일치해야 합니다. 기본값을 지정하지 않으면 기본값은 null 값입니다.

    기본 표현식은 열의 값을 지정하지 않는 모든 삽입 작업에 사용됩니다. 특정 열에 기본값이 정의되어 있으면 도메인과 연결된 기본값을 재정의합니다. 그리고 도메인 기본값은 기반 데이터 타입과 연결된 기본값을 재정의합니다.

`CONSTRAINT constraint_name`
:   제약 조건의 선택적 이름입니다. 지정하지 않으면 시스템이 이름을 생성합니다.

`NOT NULL`
:   이 도메인의 값이 null이 될 수 없도록 합니다(단, 아래의 참고를 보세요).

`NULL`
:   이 도메인의 값이 null이 될 수 있습니다. 이것이 기본값입니다.

    이 절은 비표준 SQL 데이터베이스와의 호환성만을 위한 것입니다. 새 애플리케이션에서는 사용하지 않는 것이 좋습니다.

`CHECK (expression)`
:   `CHECK` 절은 도메인의 값이 만족해야 하는 무결성 제약 조건이나 테스트를 지정합니다. 각 제약 조건은 불리언 결과를 만드는 표현식이어야 합니다. 테스트되는 값을 가리키려면 키워드 `VALUE`를 사용해야 합니다. TRUE나 UNKNOWN으로 평가되는 표현식은 성공합니다. 표현식이 FALSE 결과를 만들면 오류가 보고되고 값을 도메인 타입으로 변환할 수 없습니다.

    현재 `CHECK` 표현식에는 서브쿼리가 들어 있을 수 없고 `VALUE`가 아닌 변수를 참조할 수도 없습니다.

    도메인에 여러 `CHECK` 제약 조건이 있으면 이름의 알파벳순으로 테스트됩니다. (PostgreSQL 9.5 이전 버전은 `CHECK` 제약 조건에 특정한 실행 순서를 따르지 않았습니다.)

## 참고 {#SQL-CREATEDOMAIN-NOTES}

도메인 제약 조건, 특히 `NOT NULL`은 값을 도메인 타입으로 변환할 때 검사됩니다. 그러한 제약 조건이 있더라도 명목상 도메인 타입인 열이 null로 읽힐 수 있습니다. 예를 들어 외부 조인 쿼리에서 도메인 열이 외부 조인의 null이 될 수 있는 쪽에 있으면 이런 일이 일어날 수 있습니다. 더 미묘한 예는 다음과 같습니다.

```sql
INSERT INTO tab (domcol) VALUES ((SELECT domcol FROM tab WHERE false));
```

비어 있는 스칼라 하위 SELECT는 도메인 타입으로 간주되는 null 값을 만들므로, 더 이상 제약 조건 검사가 적용되지 않고 삽입이 성공합니다.

null 값은 모든 데이터 타입의 유효한 값이라는 SQL의 일반적인 가정 때문에 이러한 문제를 피하기는 매우 어렵습니다. 따라서 가장 좋은 방법은 null 값이 허용되도록 도메인의 제약 조건을 설계한 다음, 도메인 타입에 직접 적용하는 대신 필요에 따라 도메인 타입의 열에 열 `NOT NULL` 제약 조건을 적용하는 것입니다.

PostgreSQL은 `CHECK` 제약 조건의 조건이 불변이라고, 즉 같은 입력 값에 대해 항상 같은 결과를 낸다고 가정합니다. 이 가정 덕분에 값이 처음 도메인 타입으로 변환될 때만 `CHECK` 제약 조건을 검사하고 다른 때에는 검사하지 않는 것이 정당화됩니다. (이는 [5.5.1절](ddl-constraints.md#DDL-CONSTRAINTS-CHECK-CONSTRAINTS)에서 설명한 테이블 `CHECK` 제약 조건의 취급과 본질적으로 같습니다.)

이 가정을 깨뜨리는 흔한 예는 `CHECK` 표현식에서 사용자 정의 함수를 참조한 다음 그 함수의 동작을 변경하는 것입니다. PostgreSQL은 이를 금지하지 않지만, 저장된 도메인 타입의 값 가운데 이제 `CHECK` 제약 조건을 위반하는 것이 있어도 알아차리지 못합니다. 그러면 이후의 데이터베이스 덤프와 복원이 실패하게 됩니다. 그러한 변경을 처리하는 권장 방법은 (`ALTER DOMAIN`을 사용하여) 제약 조건을 삭제하고, 함수 정의를 조정한 다음, 제약 조건을 다시 추가하여 저장된 데이터에 대해 다시 검사하는 것입니다.

도메인 `CHECK` 표현식이 오류를 발생시키지 않도록 하는 것도 좋은 습관입니다.

## 예제

다음 예제는 `us_postal_code` 데이터 타입을 만든 다음 이 타입을 테이블 정의에 사용합니다. 정규 표현식 테스트를 사용하여 값이 유효한 미국 우편 번호처럼 보이는지 확인합니다.

```sql
CREATE DOMAIN us_postal_code AS TEXT
CHECK(
   VALUE ~ '^\d{5}$'
OR VALUE ~ '^\d{5}-\d{4}$'
);

CREATE TABLE us_snail_addy (
  address_id SERIAL PRIMARY KEY,
  street1 TEXT NOT NULL,
  street2 TEXT,
  street3 TEXT,
  city TEXT NOT NULL,
  postal us_postal_code NOT NULL
);
```

## 호환성 {#SQL-CREATEDOMAIN-COMPATIBILITY}

`CREATE DOMAIN` 명령은 SQL 표준을 따릅니다.

이 명령의 `NOT NULL` 구문은 PostgreSQL 확장입니다. (복합 타입이 아닌 데이터 타입에 대해 같은 것을 표준을 준수하여 쓰면 `CHECK (VALUE IS NOT NULL)`이 됩니다. 하지만 ["참고" 절](#SQL-CREATEDOMAIN-NOTES)에 따르면 실제로는 어차피 그러한 제약 조건을 피하는 것이 가장 좋습니다.) `NULL` "제약 조건"은 PostgreSQL 확장입니다([호환성](sql-createtable.md#SQL-CREATETABLE-COMPATIBILITY)도 참고하세요).

## 함께 보기 {#SQL-CREATEDOMAIN-SEE-ALSO}

-   [ALTER DOMAIN](sql-alterdomain.md)
-   [DROP DOMAIN](sql-dropdomain.md)
