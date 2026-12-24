<!-- 원문: https://www.postgresql.org/docs/19/sql-execute.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# EXECUTE {#SQL-EXECUTE}

EXECUTE: 준비된 문을 실행합니다

## 개요

```text
EXECUTE name [ ( parameter [, ...] ) ]
```

## 설명

`EXECUTE`는 이전에 준비된 문을 실행하는 데 사용됩니다. 준비된 문은 세션 동안에만 존재하므로, 준비된 문은 현재 세션에서 앞서 실행된 `PREPARE` 문으로 만들어진 것이어야 합니다.

문을 만든 `PREPARE` 문이 매개변수를 지정했으면 호환되는 매개변수 집합을 `EXECUTE` 문에 전달해야 하며, 그러지 않으면 오류가 발생합니다. (함수와 달리) 준비된 문은 매개변수의 타입이나 수에 따라 오버로딩되지 않는다는 점에 유의하세요. 준비된 문의 이름은 데이터베이스 세션 안에서 고유해야 합니다.

준비된 문의 생성과 사용에 관한 자세한 정보는 [PREPARE](sql-prepare.md)를 참고하세요.

## 매개변수

`name`
:   실행할 준비된 문의 이름입니다.

`parameter`
:   준비된 문의 매개변수의 실제 값입니다. 준비된 문을 만들 때 결정된 이 매개변수의 데이터 타입과 호환되는 값을 내는 표현식이어야 합니다.

## 출력

`EXECUTE`가 반환하는 명령 태그는 `EXECUTE`가 아니라 준비된 문의 명령 태그입니다.

## 예제

예제는 [PREPARE](sql-prepare.md) 문서의 [예제](sql-prepare.md#SQL-PREPARE-EXAMPLES)에 있습니다.

## 호환성

SQL 표준에는 `EXECUTE` 문이 포함되어 있지만 임베디드 SQL에서만 사용하기 위한 것입니다. 이 버전의 `EXECUTE` 문은 또한 조금 다른 구문을 사용합니다.

## 함께 보기

-   [DEALLOCATE](sql-deallocate.md)
-   [PREPARE](sql-prepare.md)
