<!-- 원문: https://www.postgresql.org/docs/19/sql-dropcast.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP CAST {#SQL-DROPCAST}

DROP CAST: 캐스트를 제거합니다

## 개요

```text
DROP CAST [ IF EXISTS ] (source_type AS target_type) [ CASCADE | RESTRICT ]
```

## 설명 {#SQL-DROPCAST-DESCRIPTION}

`DROP CAST`는 이전에 정의한 캐스트를 제거합니다.

캐스트를 삭제할 수 있으려면 원본 데이터 타입이나 대상 데이터 타입을 소유해야 합니다. 이는 캐스트를 만드는 데 필요한 것과 같은 권한입니다.

## 매개변수

`IF EXISTS`
:   캐스트가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`source_type`
:   캐스트의 원본 데이터 타입의 이름입니다.

`target_type`
:   캐스트의 대상 데이터 타입의 이름입니다.

`CASCADE`
`RESTRICT`
:   캐스트에 대한 의존성은 없으므로 이 키워드들은 아무런 효과가 없습니다.

## 예제 {#SQL-DROPCAST-EXAMPLES}

타입 `text`에서 타입 `int`로의 캐스트를 삭제하려면 다음과 같이 합니다.

```sql
DROP CAST (text AS int);
```

## 호환성 {#SQL-DROPCAST-COMPAT}

`DROP CAST` 명령은 SQL 표준을 따릅니다.

## 함께 보기

-   [CREATE CAST](sql-createcast.md)
