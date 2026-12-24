<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-prepare.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# PREPARE {#ECPG-SQL-PREPARE}

PREPARE: 문의 실행을 준비합니다

## 개요

```text
PREPARE prepared_name FROM string
```

## 설명

`PREPARE`는 문자열로 동적으로 지정된 문을 실행할 수 있도록 준비합니다. 이는 임베디드 프로그램에서도 사용할 수 있는 직접 SQL 문 [PREPARE](sql-prepare.md)와 다릅니다. 두 종류의 준비된 문을 실행하는 데는 모두 [EXECUTE](sql-execute.md) 명령을 사용합니다.

## 매개변수

<a id="ECPG-SQL-PREPARE-PREPARED-NAME"></a>`prepared_name`
:   준비된 쿼리의 식별자입니다.

<a id="ECPG-SQL-PREPARE-STRING"></a>`string`
:   준비할 수 있는 SQL 문(SELECT, INSERT, UPDATE, DELETE 중 하나)을 담은 리터럴 문자열 또는 호스트 변수입니다. 실행할 때 제공할 매개변수 값에는 물음표(`?`)를 사용하세요.

## 참고

일반적인 사용에서 `string`은 동적으로 구성된 SQL 문을 담은 문자열에 대한 호스트 변수 참조입니다. 리터럴 문자열을 사용하는 경우는 그다지 유용하지 않습니다. 직접 SQL `PREPARE` 문을 쓰는 편이 낫습니다.

리터럴 문자열을 사용한다면, SQL 문에 포함하려는 큰따옴표는 일반적인 C 관용구인 `\"`가 아니라 8진수 이스케이프(`\042`)로 써야 한다는 점을 명심하세요. 문자열이 `EXEC SQL` 부분 안에 있으므로 ECPG 렉서가 C 규칙이 아니라 SQL 규칙에 따라 구문 분석하기 때문입니다. 포함된 백슬래시는 나중에 C 규칙에 따라 처리되지만, `\"`는 리터럴을 끝내는 것으로 간주되므로 즉시 구문 오류를 일으킵니다.

## 예제

```text
char *stmt = "SELECT * FROM test1 WHERE a = ? AND b = ?";

EXEC SQL ALLOCATE DESCRIPTOR outdesc;
EXEC SQL PREPARE foo FROM :stmt;

EXEC SQL EXECUTE foo USING SQL DESCRIPTOR indesc INTO SQL DESCRIPTOR outdesc;
```

## 호환성

`PREPARE`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [EXECUTE](sql-execute.md)
