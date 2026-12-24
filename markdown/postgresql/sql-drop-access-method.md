<!-- 원문: https://www.postgresql.org/docs/19/sql-drop-access-method.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP ACCESS METHOD {#SQL-DROP-ACCESS-METHOD}

DROP ACCESS METHOD: 접근 메서드를 제거합니다

## 개요

```text
DROP ACCESS METHOD [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP ACCESS METHOD`는 기존 접근 메서드를 제거합니다. 슈퍼유저만 접근 메서드를 삭제할 수 있습니다.

## 매개변수

`IF EXISTS`
:   접근 메서드가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 접근 메서드의 이름입니다.

`CASCADE`
:   접근 메서드에 의존하는 객체(예: 연산자 클래스, 연산자 패밀리, 인덱스)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 접근 메서드의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

접근 메서드 `heptree`를 삭제하려면 다음과 같이 합니다.

```sql
DROP ACCESS METHOD heptree;
```

## 호환성

`DROP ACCESS METHOD`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE ACCESS METHOD](sql-create-access-method.md)
