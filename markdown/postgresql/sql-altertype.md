<!-- 원문: https://www.postgresql.org/docs/19/sql-altertype.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TYPE {#SQL-ALTERTYPE}

ALTER TYPE: 타입의 정의를 변경합니다

## 개요

```text
ALTER TYPE name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER TYPE name RENAME TO new_name
ALTER TYPE name SET SCHEMA new_schema
ALTER TYPE name RENAME ATTRIBUTE attribute_name TO new_attribute_name [ CASCADE | RESTRICT ]
ALTER TYPE name action [, ... ]
ALTER TYPE name ADD VALUE [ IF NOT EXISTS ] new_enum_value [ { BEFORE | AFTER } neighbor_enum_value ]
ALTER TYPE name RENAME VALUE existing_enum_value TO new_enum_value
ALTER TYPE name SET ( property = value [, ... ] )

where action is one of:

    ADD ATTRIBUTE attribute_name data_type [ COLLATE collation ] [ CASCADE | RESTRICT ]
    DROP ATTRIBUTE [ IF EXISTS ] attribute_name [ CASCADE | RESTRICT ]
    ALTER ATTRIBUTE attribute_name [ SET DATA ] TYPE data_type [ COLLATE collation ] [ CASCADE | RESTRICT ]
```

## 설명

`ALTER TYPE`은 기존 타입의 정의를 변경합니다. 여러 하위 형식이 있습니다.

`OWNER`
:   이 형식은 타입의 소유자를 변경합니다.

`RENAME`
:   이 형식은 타입의 이름을 변경합니다.

`SET SCHEMA`
:   이 형식은 타입을 다른 스키마로 이동합니다.

`RENAME ATTRIBUTE`
:   이 형식은 복합 타입에만 사용할 수 있습니다. 타입의 개별 속성의 이름을 변경합니다.

`ADD ATTRIBUTE`
:   이 형식은 [`CREATE TYPE`](sql-createtype.md)과 같은 구문을 사용하여 복합 타입에 새 속성을 추가합니다.

`DROP ATTRIBUTE [ IF EXISTS ]`
:   이 형식은 복합 타입에서 속성을 삭제합니다. `IF EXISTS`를 지정하고 속성이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 대신 알림이 발생합니다.

`ALTER ATTRIBUTE ... SET DATA TYPE`
:   이 형식은 복합 타입의 속성의 타입을 변경합니다.

`ADD VALUE [ IF NOT EXISTS ] [ BEFORE | AFTER ]`
:   이 형식은 열거형 타입에 새 값을 추가합니다. 열거형의 순서에서 새 값의 위치를 기존 값 가운데 하나의 앞(`BEFORE`)이나 뒤(`AFTER`)로 지정할 수 있습니다. 그러지 않으면 새 항목은 값 목록의 끝에 추가됩니다.

    `IF NOT EXISTS`를 지정하면 타입에 새 값이 이미 있어도 오류가 아니며, 알림이 발생할 뿐 다른 동작은 수행되지 않습니다. 그러지 않으면 새 값이 이미 있을 때 오류가 발생합니다.

`RENAME VALUE`
:   이 형식은 열거형 타입의 값의 이름을 바꿉니다. 열거형의 순서에서 값의 위치는 영향을 받지 않습니다. 지정한 값이 없거나 새 이름이 이미 있으면 오류가 발생합니다.

`SET ( property = value [, ... ] )`
:   이 형식은 기본 타입에만 적용할 수 있습니다. `CREATE TYPE`에서 설정할 수 있는 기본 타입 속성 가운데 일부를 조정할 수 있게 합니다. 구체적으로 다음 속성을 변경할 수 있습니다.

    -   `RECEIVE`는 바이너리 입력 함수의 이름으로 설정하거나, 타입의 바이너리 입력 함수를 제거하려면 `NONE`으로 설정할 수 있습니다. 이 옵션을 사용하려면 슈퍼유저 권한이 필요합니다.

    -   `SEND`는 바이너리 출력 함수의 이름으로 설정하거나, 타입의 바이너리 출력 함수를 제거하려면 `NONE`으로 설정할 수 있습니다. 이 옵션을 사용하려면 슈퍼유저 권한이 필요합니다.

    -   `TYPMOD_IN`은 타입 수정자 입력 함수의 이름으로 설정하거나, 타입의 타입 수정자 입력 함수를 제거하려면 `NONE`으로 설정할 수 있습니다. 이 옵션을 사용하려면 슈퍼유저 권한이 필요합니다.

    -   `TYPMOD_OUT`은 타입 수정자 출력 함수의 이름으로 설정하거나, 타입의 타입 수정자 출력 함수를 제거하려면 `NONE`으로 설정할 수 있습니다. 이 옵션을 사용하려면 슈퍼유저 권한이 필요합니다.

    -   `ANALYZE`는 타입 고유의 통계 수집 함수의 이름으로 설정하거나, 타입의 통계 수집 함수를 제거하려면 `NONE`으로 설정할 수 있습니다. 이 옵션을 사용하려면 슈퍼유저 권한이 필요합니다.

    -   `SUBSCRIPT`는 타입 고유의 첨자 처리 핸들러 함수의 이름으로 설정하거나, 타입의 첨자 처리 핸들러 함수를 제거하려면 `NONE`으로 설정할 수 있습니다. 이 옵션을 사용하려면 슈퍼유저 권한이 필요합니다.

    -   `STORAGE`는 `plain`, `extended`, `external`, `main`으로 설정할 수 있습니다(각각의 의미에 관한 자세한 정보는 [66.2절](https://www.postgresql.org/docs/19/storage-toast.html)을 참고하세요). 하지만 `plain`에서 다른 설정으로 변경하려면 슈퍼유저 권한이 필요하며(타입의 C 함수가 모두 TOAST를 처리할 수 있어야 하기 때문입니다), 다른 설정에서 `plain`으로 변경하는 것은 전혀 허용되지 않습니다(타입에 이미 TOAST된 값이 데이터베이스에 있을 수 있기 때문입니다). 이 옵션을 변경하는 것 자체로는 저장된 데이터가 변경되지 않으며, 앞으로 만들어질 테이블 열에 사용할 기본 TOAST 전략을 설정할 뿐이라는 점에 유의하세요. 기존 테이블 열의 TOAST 전략을 변경하려면 [ALTER TABLE](sql-altertable.md)을 참고하세요.

    이러한 타입 속성에 관한 자세한 내용은 [CREATE TYPE](sql-createtype.md)을 참고하세요. 해당하는 경우 기본 타입의 이러한 속성을 변경하면 그 타입에 기반한 도메인에 자동으로 전파된다는 점에 유의하세요.

`ADD ATTRIBUTE`, `DROP ATTRIBUTE`, `ALTER ATTRIBUTE` 동작은 병렬로 적용할 여러 변경의 목록으로 결합할 수 있습니다. 예를 들어 단일 명령으로 여러 속성을 추가하거나 여러 속성의 타입을 변경할 수 있습니다.

`ALTER TYPE`을 사용하려면 타입을 소유해야 합니다. 타입의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 타입의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 타입을 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 타입의 소유권을 변경할 수 있습니다.) 속성을 추가하거나 속성 타입을 변경하려면 속성의 데이터 타입에 대한 `USAGE` 권한도 있어야 합니다.

## 매개변수

`name`
:   변경할 기존 타입의 이름(스키마로 한정할 수 있음)입니다.

`new_name`
:   타입의 새 이름입니다.

`new_owner`
:   타입의 새 소유자의 사용자 이름입니다.

`new_schema`
:   타입의 새 스키마입니다.

`attribute_name`
:   추가, 변경, 삭제할 속성의 이름입니다.

`new_attribute_name`
:   이름을 바꿀 속성의 새 이름입니다.

`data_type`
:   추가할 속성의 데이터 타입, 또는 변경할 속성의 새 타입입니다.

`new_enum_value`
:   열거형 타입의 값 목록에 추가할 새 값, 또는 기존 값에 줄 새 이름입니다. 모든 열거형 리터럴과 마찬가지로 따옴표로 묶어야 합니다.

`neighbor_enum_value`
:   열거형 타입의 정렬 순서에서 바로 앞이나 바로 뒤에 새 값을 추가할 기존 열거형 값입니다. 모든 열거형 리터럴과 마찬가지로 따옴표로 묶어야 합니다.

`existing_enum_value`
:   이름을 바꿀 기존 열거형 값입니다. 모든 열거형 리터럴과 마찬가지로 따옴표로 묶어야 합니다.

`property`
:   수정할 기본 타입 속성의 이름입니다. 가능한 값은 위를 참고하세요.

`CASCADE`
:   변경되는 타입의 타입 있는 테이블과 그 하위 테이블에 작업을 자동으로 전파합니다.

`RESTRICT`
:   변경되는 타입이 타입 있는 테이블의 타입이면 작업을 거부합니다. 이것이 기본값입니다.

## 참고

`ALTER TYPE ... ADD VALUE`(열거형 타입에 새 값을 추가하는 형식)를 트랜잭션 블록 안에서 실행하면, 트랜잭션이 커밋될 때까지 새 값을 사용할 수 없습니다.

추가된 열거형 값이 관련된 비교는 열거형 타입의 원래 멤버만 관련된 비교보다 때때로 느릴 수 있습니다. 이는 보통 `BEFORE`나 `AFTER`를 사용하여 새 값의 정렬 위치를 목록의 끝이 아닌 곳으로 설정한 경우에만 발생합니다. 하지만 때로는 새 값을 끝에 추가했더라도 발생합니다(열거형 타입을 처음 만든 이후 OID 카운터가 "한 바퀴 돌아" 처음으로 되돌아간 경우입니다). 속도 저하는 보통 미미하지만, 문제가 되면 열거형 타입을 삭제하고 다시 만들거나 데이터베이스를 덤프하고 복원하여 최적의 성능을 되찾을 수 있습니다.

## 예제

데이터 타입의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TYPE electronic_mail RENAME TO email;
```

타입 `email`의 소유자를 `joe`로 변경하려면 다음과 같이 합니다.

```sql
ALTER TYPE email OWNER TO joe;
```

타입 `email`의 스키마를 `customers`로 변경하려면 다음과 같이 합니다.

```sql
ALTER TYPE email SET SCHEMA customers;
```

복합 타입에 새 속성을 추가하려면 다음과 같이 합니다.

```sql
ALTER TYPE compfoo ADD ATTRIBUTE f3 int;
```

열거형 타입의 특정 정렬 위치에 새 값을 추가하려면 다음과 같이 합니다.

```sql
ALTER TYPE colors ADD VALUE 'orange' AFTER 'red';
```

열거형 값의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TYPE colors RENAME VALUE 'purple' TO 'mauve';
```

기존 기본 타입에 바이너리 I/O 함수를 만들려면 다음과 같이 합니다.

```sql
CREATE FUNCTION mytypesend(mytype) RETURNS bytea ...;
CREATE FUNCTION mytyperecv(internal, oid, integer) RETURNS mytype ...;
ALTER TYPE mytype SET (
    SEND = mytypesend,
    RECEIVE = mytyperecv
);
```

## 호환성

속성을 추가하고 삭제하는 변형은 SQL 표준의 일부입니다. 다른 변형은 PostgreSQL 확장입니다.

## 함께 보기 {#SQL-ALTERTYPE-SEE-ALSO}

-   [CREATE TYPE](sql-createtype.md)
-   [DROP TYPE](sql-droptype.md)
