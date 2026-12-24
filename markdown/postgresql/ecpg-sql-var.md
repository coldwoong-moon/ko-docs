<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-var.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# VAR {#ECPG-SQL-VAR}

VAR: 변수를 정의합니다

## 개요

```text
VAR varname IS ctype
```

## 설명

`VAR` 명령은 호스트 변수에 새 C 데이터 타입을 할당합니다. 호스트 변수는 앞서 선언 섹션에서 선언되어 있어야 합니다.

## 매개변수

<a id="ECPG-SQL-VAR-VARNAME"></a>`varname`
:   C 변수 이름입니다.

<a id="ECPG-SQL-VAR-CTYPE"></a>`ctype`
:   C 타입 지정입니다.

## 예제

```text
Exec sql begin declare section;
short a;
exec sql end declare section;
EXEC SQL VAR a IS int;
```

## 호환성

`VAR` 명령은 PostgreSQL 확장입니다.
