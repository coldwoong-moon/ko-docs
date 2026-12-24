<!-- 원문: https://www.postgresql.org/docs/19/queries-overview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 7.1. 개요 {#QUERIES-OVERVIEW}

데이터베이스에서 데이터를 가져오는 과정이나 그 명령을 *쿼리*라고 합니다. SQL에서는 [`SELECT`](sql-select.md) 명령을 사용하여 쿼리를 지정합니다. `SELECT` 명령의 일반 구문은 다음과 같습니다.

```text
[WITH with_queries] SELECT select_list FROM table_expression [sort_specification]
```

다음 절에서 SELECT 목록, 테이블 표현식, 정렬 지정을 자세히 설명합니다. `WITH` 쿼리는 고급 기능이므로 마지막에 다룹니다.

간단한 쿼리는 다음과 같은 형식입니다.

```sql
SELECT * FROM table1;
```

`table1`이라는 테이블이 있다고 가정하면, 이 명령은 `table1`에서 모든 행과 모든 사용자 정의 열을 가져옵니다. (가져오는 방법은 클라이언트 애플리케이션에 따라 다릅니다. 예를 들어 psql 프로그램은 화면에 ASCII 아트 테이블을 표시하고, 클라이언트 라이브러리는 쿼리 결과에서 개별 값을 추출하는 함수를 제공합니다.) SELECT 목록에 지정한 `*`는 테이블 표현식이 제공하는 모든 열을 의미합니다. SELECT 목록에서는 사용 가능한 열의 부분 집합을 선택하거나 열을 사용하여 계산할 수도 있습니다. 예를 들어 `table1`에 `a`, `b`, `c`라는 열(과 아마도 다른 열)이 있다면 다음과 같은 쿼리를 만들 수 있습니다.

```sql
SELECT a, b + c FROM table1;
```

(`b`와 `c`가 숫자 데이터 타입이라고 가정합니다.) 자세한 내용은 [7.3절](queries-select-lists.md)을 참고하세요.

`FROM table1`은 단순한 종류의 테이블 표현식으로, 테이블 하나만 읽습니다. 일반적으로 테이블 표현식은 기본 테이블, 조인, 서브쿼리로 이루어진 복잡한 구성일 수 있습니다. 하지만 테이블 표현식을 완전히 생략하고 `SELECT` 명령을 계산기로 사용할 수도 있습니다.

```sql
SELECT 3 * 4;
```

이 방법은 SELECT 목록의 표현식이 매번 다른 결과를 반환할 때 더 유용합니다. 예를 들어 다음과 같이 함수를 호출할 수 있습니다.

```sql
SELECT random();
```
