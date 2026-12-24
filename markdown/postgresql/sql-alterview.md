<!-- 원문: https://www.postgresql.org/docs/19/sql-alterview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER VIEW {#SQL-ALTERVIEW}

ALTER VIEW: 뷰의 정의를 변경합니다

## 개요

```text
ALTER VIEW [ IF EXISTS ] name ALTER [ COLUMN ] column_name SET DEFAULT expression
ALTER VIEW [ IF EXISTS ] name ALTER [ COLUMN ] column_name DROP DEFAULT
ALTER VIEW [ IF EXISTS ] name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER VIEW [ IF EXISTS ] name RENAME [ COLUMN ] column_name TO new_column_name
ALTER VIEW [ IF EXISTS ] name RENAME TO new_name
ALTER VIEW [ IF EXISTS ] name SET SCHEMA new_schema
ALTER VIEW [ IF EXISTS ] name SET ( view_option_name [= view_option_value] [, ... ] )
ALTER VIEW [ IF EXISTS ] name RESET ( view_option_name [, ... ] )
```

## 설명

`ALTER VIEW`는 뷰의 여러 보조 속성을 변경합니다. (뷰를 정의하는 쿼리를 수정하려면 `CREATE OR REPLACE VIEW`를 사용하세요.)

`ALTER VIEW`를 사용하려면 뷰를 소유해야 합니다. 뷰의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 뷰의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 뷰를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 뷰의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 뷰의 이름(선택적으로 스키마로 한정)입니다.

`column_name`
:   기존 열의 이름입니다.

`new_column_name`
:   기존 열의 새 이름입니다.

`IF EXISTS`
:   뷰가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`SET`/`DROP DEFAULT`
:   이 형식들은 열의 기본값을 설정하거나 제거합니다. 뷰 열의 기본값은 뷰에 대한 규칙이나 트리거를 적용하기 전에, 대상이 그 뷰인 모든 `INSERT`나 `UPDATE` 명령에 대입됩니다. 따라서 뷰의 기본값은 기반 릴레이션의 모든 기본값보다 우선합니다.

`new_owner`
:   뷰의 새 소유자의 사용자 이름입니다.

`new_name`
:   뷰의 새 이름입니다.

`new_schema`
:   뷰의 새 스키마입니다.

`SET ( view_option_name [= view_option_value] [, ... ] )`
`RESET ( view_option_name [, ... ] )`
:   뷰 옵션을 설정하거나 재설정합니다. 현재 지원되는 옵션은 다음과 같습니다.

    `check_option` (`enum`)
    :   뷰의 체크 옵션을 변경합니다. 값은 `local`이나 `cascaded`여야 합니다.

    `security_barrier` (`boolean`)
    :   뷰의 보안 장벽(security-barrier) 속성을 변경합니다. 값은 `true`나 `false`와 같은 불리언 값이어야 합니다.

    `security_invoker` (`boolean`)
    :   뷰의 보안 호출자(security-invoker) 속성을 변경합니다. 값은 `true`나 `false`와 같은 불리언 값이어야 합니다.

## 참고

역사적인 이유로 `ALTER TABLE`을 뷰에도 사용할 수 있습니다. 하지만 뷰에 허용되는 `ALTER TABLE`의 변형은 위에 나온 것과 동등한 것뿐입니다.

## 예제

뷰 `foo`의 이름을 `bar`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER VIEW foo RENAME TO bar;
```

갱신 가능한 뷰에 열 기본값을 연결하려면 다음과 같이 합니다.

```sql
CREATE TABLE base_table (id int, ts timestamptz);
CREATE VIEW a_view AS SELECT * FROM base_table;
ALTER VIEW a_view ALTER COLUMN ts SET DEFAULT now();
INSERT INTO base_table(id) VALUES(1);  -- ts will receive a NULL
INSERT INTO a_view(id) VALUES(2);  -- ts will receive the current time
```

## 호환성

`ALTER VIEW`는 SQL 표준에 대한 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE VIEW](sql-createview.md)
-   [DROP VIEW](sql-dropview.md)
