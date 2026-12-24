<!-- 원문: https://www.postgresql.org/docs/19/sql-createopfamily.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE OPERATOR FAMILY {#SQL-CREATEOPFAMILY}

CREATE OPERATOR FAMILY: 새 연산자 패밀리를 정의합니다

## 개요

```text
CREATE OPERATOR FAMILY name USING index_method
```

## 설명

`CREATE OPERATOR FAMILY`는 새 연산자 패밀리를 만듭니다. 연산자 패밀리는 관련된 연산자 클래스의 모음과, 경우에 따라 이 연산자 클래스들과 호환되지만 개별 인덱스가 동작하는 데 필수적이지는 않은 추가 연산자와 지원 함수를 정의합니다. (인덱스에 필수적인 연산자와 함수는 연산자 패밀리 안에 "느슨하게" 두지 말고 관련 연산자 클래스 안에 묶어야 합니다. 일반적으로 단일 데이터 타입 연산자는 연산자 클래스에 묶이고, 데이터 타입 간 연산자는 두 데이터 타입에 대한 연산자 클래스가 모두 들어 있는 연산자 패밀리 안에 느슨하게 둘 수 있습니다.)

새 연산자 패밀리는 처음에 비어 있습니다. 이후에 `CREATE OPERATOR CLASS` 명령을 실행하여 패밀리에 포함되는 연산자 클래스를 추가하고, 선택적으로 `ALTER OPERATOR FAMILY` 명령을 실행하여 "느슨한" 연산자와 그에 대응하는 지원 함수를 추가하는 방식으로 채워야 합니다.

스키마 이름을 지정하면 연산자 패밀리가 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다. 같은 스키마의 두 연산자 패밀리는 서로 다른 인덱스 메서드에 대한 것인 경우에만 같은 이름을 가질 수 있습니다.

연산자 패밀리를 정의한 사용자가 그 소유자가 됩니다. 현재는 만드는 사용자가 슈퍼유저여야 합니다. (잘못된 연산자 패밀리 정의는 서버를 혼란스럽게 하거나 충돌시킬 수도 있으므로 이러한 제한을 둡니다.)

자세한 정보는 [36.16절](xindex.md)을 참고하세요.

## 매개변수

`name`
:   만들 연산자 패밀리의 이름입니다. 이름은 스키마로 한정할 수 있습니다.

`index_method`
:   이 연산자 패밀리가 대상으로 하는 인덱스 메서드의 이름입니다.

## 호환성

`CREATE OPERATOR FAMILY`는 PostgreSQL 확장입니다. SQL 표준에는 `CREATE OPERATOR FAMILY` 문이 없습니다.

## 함께 보기

-   [ALTER OPERATOR FAMILY](sql-alteropfamily.md)
-   [DROP OPERATOR FAMILY](sql-dropopfamily.md)
-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [ALTER OPERATOR CLASS](sql-alteropclass.md)
-   [DROP OPERATOR CLASS](sql-dropopclass.md)
