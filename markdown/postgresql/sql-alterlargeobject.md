<!-- 원문: https://www.postgresql.org/docs/19/sql-alterlargeobject.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER LARGE OBJECT {#SQL-ALTERLARGEOBJECT}

ALTER LARGE OBJECT: 대형 객체의 정의를 변경합니다

## 개요

```text
ALTER LARGE OBJECT large_object_oid OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
```

## 설명

`ALTER LARGE OBJECT`는 대형 객체의 정의를 변경합니다.

`ALTER LARGE OBJECT`를 사용하려면 대형 객체를 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`도 할 수 있어야 합니다. (하지만 슈퍼유저는 어쨌든 모든 대형 객체를 변경할 수 있습니다.) 현재 유일한 기능은 새 소유자를 지정하는 것이므로 두 제한이 항상 모두 적용됩니다.

## 매개변수

`large_object_oid`
:   변경할 대형 객체의 OID

`new_owner`
:   대형 객체의 새 소유자

## 호환성

SQL 표준에는 `ALTER LARGE OBJECT` 문이 없습니다.

## 함께 보기

-   [33장](https://www.postgresql.org/docs/19/largeobjects.html)
