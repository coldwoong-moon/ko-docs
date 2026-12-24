<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-execute-immediate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# EXECUTE IMMEDIATE {#ECPG-SQL-EXECUTE-IMMEDIATE}

EXECUTE IMMEDIATE: 문을 동적으로 준비하고 실행합니다

## 개요

```text
EXECUTE IMMEDIATE string
```

## 설명

`EXECUTE IMMEDIATE`는 결과 행을 가져오지 않고, 동적으로 지정된 SQL 문을 즉시 준비하고 실행합니다.

## 매개변수

<a id="ECPG-SQL-EXECUTE-IMMEDIATE-STRING"></a>`string`
:   실행할 SQL 문을 담은 리터럴 문자열 또는 호스트 변수입니다.

## 참고

일반적인 사용에서 `string`은 동적으로 구성된 SQL 문을 담은 문자열에 대한 호스트 변수 참조입니다. 리터럴 문자열을 사용하는 경우는 그다지 유용하지 않습니다. `EXECUTE IMMEDIATE`를 추가로 입력하지 않고 SQL 문을 직접 쓰는 편이 낫습니다.

리터럴 문자열을 사용한다면, SQL 문에 포함하려는 큰따옴표는 일반적인 C 관용구인 `\"`가 아니라 8진수 이스케이프(`\042`)로 써야 한다는 점을 명심하세요. 문자열이 `EXEC SQL` 부분 안에 있으므로 ECPG 렉서가 C 규칙이 아니라 SQL 규칙에 따라 구문 분석하기 때문입니다. 포함된 백슬래시는 나중에 C 규칙에 따라 처리되지만, `\"`는 리터럴을 끝내는 것으로 간주되므로 즉시 구문 오류를 일으킵니다.

## 예제

다음은 `EXECUTE IMMEDIATE`와 `command`라는 호스트 변수를 사용하여 `INSERT` 문을 실행하는 예제입니다.

```text
sprintf(command, "INSERT INTO test (name, amount, letter) VALUES ('db: ''r1''', 1, 'f')");
EXEC SQL EXECUTE IMMEDIATE :command;
```

## 호환성

`EXECUTE IMMEDIATE`는 SQL 표준에 규정되어 있습니다.
