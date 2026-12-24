<!-- 원문: https://www.postgresql.org/docs/19/sql-alterpolicy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER POLICY {#SQL-ALTERPOLICY}

ALTER POLICY: 행 수준 보안 정책의 정의를 변경합니다

## 개요

```text
ALTER POLICY name ON table_name RENAME TO new_name

ALTER POLICY name ON table_name
    [ TO { role_name | PUBLIC | CURRENT_ROLE | CURRENT_USER | SESSION_USER } [, ...] ]
    [ USING ( using_expression ) ]
    [ WITH CHECK ( check_expression ) ]
```

## 설명

`ALTER POLICY`는 기존 행 수준 보안 정책의 정의를 변경합니다. `ALTER POLICY`로는 정책이 적용되는 역할의 집합과 `USING` 및 `WITH CHECK` 표현식만 수정할 수 있다는 점에 유의하세요. 정책이 적용되는 명령이나 정책이 허용적인지 제한적인지와 같은 정책의 다른 속성을 변경하려면 정책을 삭제하고 다시 만들어야 합니다.

`ALTER POLICY`를 사용하려면 정책이 적용되는 테이블을 소유해야 합니다.

`ALTER POLICY`의 두 번째 형식에서 역할 목록, `using_expression`, `check_expression`은 지정하면 각각 독립적으로 교체됩니다. 이 절 가운데 하나를 생략하면 정책의 해당 부분은 변경되지 않습니다.

## 매개변수

`name`
:   변경할 기존 정책의 이름입니다.

`table_name`
:   정책이 있는 테이블의 이름(선택적으로 스키마로 한정)입니다.

`new_name`
:   정책의 새 이름입니다.

`role_name`
:   정책이 적용되는 역할입니다. 한 번에 여러 역할을 지정할 수 있습니다. 모든 역할에 정책을 적용하려면 `PUBLIC`을 사용하세요.

`using_expression`
:   정책의 `USING` 표현식입니다. 자세한 내용은 [CREATE POLICY](sql-createpolicy.md)를 참고하세요.

`check_expression`
:   정책의 `WITH CHECK` 표현식입니다. 자세한 내용은 [CREATE POLICY](sql-createpolicy.md)를 참고하세요.

## 호환성

`ALTER POLICY`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE POLICY](sql-createpolicy.md)
-   [DROP POLICY](sql-droppolicy.md)
