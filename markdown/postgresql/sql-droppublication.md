<!-- 원문: https://www.postgresql.org/docs/19/sql-droppublication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP PUBLICATION {#SQL-DROPPUBLICATION}

DROP PUBLICATION: 발행물을 제거합니다

## 개요

```text
DROP PUBLICATION [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP PUBLICATION`은 데이터베이스에서 기존 발행물을 제거합니다.

발행물은 소유자나 슈퍼유저만 삭제할 수 있습니다.

## 매개변수

`IF EXISTS`
:   발행물이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 발행물의 이름입니다.

`CASCADE`
`RESTRICT`
:   발행물에 대한 의존성은 없으므로 이 키워드들은 아무런 효과가 없습니다.

## 예제

발행물을 삭제하려면 다음과 같이 합니다.

```sql
DROP PUBLICATION mypublication;
```

## 호환성

`DROP PUBLICATION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE PUBLICATION](sql-createpublication.md)
-   [ALTER PUBLICATION](sql-alterpublication.md)
