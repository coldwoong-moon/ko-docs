<!-- 원문: https://www.postgresql.org/docs/19/sql-dropconversion.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP CONVERSION {#SQL-DROPCONVERSION}

DROP CONVERSION: 인코딩 변환을 제거합니다

## 개요

```text
DROP CONVERSION [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명 {#SQL-DROPCONVERSION-DESCRIPTION}

`DROP CONVERSION`은 이전에 정의한 인코딩 변환을 제거합니다. 인코딩 변환을 삭제할 수 있으려면 그 인코딩 변환을 소유해야 합니다.

## 매개변수

`IF EXISTS`
:   인코딩 변환이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   인코딩 변환의 이름입니다. 인코딩 변환 이름은 스키마로 한정할 수 있습니다.

`CASCADE`
`RESTRICT`
:   인코딩 변환에 대한 의존성은 없으므로 이 키워드들은 아무런 효과가 없습니다.

## 예제 {#SQL-DROPCONVERSION-EXAMPLES}

`myname`이라는 이름의 인코딩 변환을 삭제하려면 다음과 같이 합니다.

```sql
DROP CONVERSION myname;
```

## 호환성 {#SQL-DROPCONVERSION-COMPAT}

SQL 표준에는 `DROP CONVERSION` 문이 없지만, PostgreSQL의 `CREATE CONVERSION` 문과 비슷한 `CREATE TRANSLATION` 문과 짝을 이루는 `DROP TRANSLATION` 문이 있습니다.

## 함께 보기

-   [ALTER CONVERSION](sql-alterconversion.md)
-   [CREATE CONVERSION](sql-createconversion.md)
