<!-- 원문: https://www.postgresql.org/docs/19/sql-droptransform.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TRANSFORM {#SQL-DROPTRANSFORM}

DROP TRANSFORM: 변환을 제거합니다

## 개요

```text
DROP TRANSFORM [ IF EXISTS ] FOR type_name LANGUAGE lang_name [ CASCADE | RESTRICT ]
```

## 설명 {#SQL-DROPTRANSFORM-DESCRIPTION}

`DROP TRANSFORM`은 이전에 정의한 변환을 제거합니다.

변환을 삭제할 수 있으려면 타입과 언어를 소유해야 합니다. 이는 변환을 만드는 데 필요한 것과 같은 권한입니다.

## 매개변수

`IF EXISTS`
:   변환이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`type_name`
:   변환의 데이터 타입의 이름입니다.

`lang_name`
:   변환의 언어의 이름입니다.

`CASCADE`
:   변환에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 변환의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPTRANSFORM-EXAMPLES}

타입 `hstore`와 언어 `plpython3u`에 대한 변환을 삭제하려면 다음과 같이 합니다.

```sql
DROP TRANSFORM FOR hstore LANGUAGE plpython3u;
```

## 호환성 {#SQL-DROPTRANSFORM-COMPAT}

이 형태의 `DROP TRANSFORM`은 PostgreSQL 확장입니다. 자세한 내용은 [CREATE TRANSFORM](sql-createtransform.md)을 참고하세요.

## 함께 보기

-   [CREATE TRANSFORM](sql-createtransform.md)
