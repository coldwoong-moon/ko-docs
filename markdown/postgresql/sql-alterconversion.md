<!-- 원문: https://www.postgresql.org/docs/19/sql-alterconversion.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER CONVERSION {#SQL-ALTERCONVERSION}

ALTER CONVERSION: 변환의 정의를 변경합니다

## 개요

```text
ALTER CONVERSION name RENAME TO new_name
ALTER CONVERSION name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER CONVERSION name SET SCHEMA new_schema
```

## 설명

`ALTER CONVERSION`은 변환의 정의를 변경합니다.

`ALTER CONVERSION`을 사용하려면 변환을 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 변환의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 변환을 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 변환의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 변환의 이름(선택적으로 스키마로 한정)입니다.

`new_name`
:   변환의 새 이름입니다.

`new_owner`
:   변환의 새 소유자입니다.

`new_schema`
:   변환의 새 스키마입니다.

## 예제

변환 `iso_8859_1_to_utf8`의 이름을 `latin1_to_unicode`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER CONVERSION iso_8859_1_to_utf8 RENAME TO latin1_to_unicode;
```

변환 `iso_8859_1_to_utf8`의 소유자를 `joe`로 변경하려면 다음과 같이 합니다.

```sql
ALTER CONVERSION iso_8859_1_to_utf8 OWNER TO joe;
```

## 호환성

SQL 표준에는 `ALTER CONVERSION` 문이 없습니다.

## 함께 보기

-   [CREATE CONVERSION](sql-createconversion.md)
-   [DROP CONVERSION](sql-dropconversion.md)
