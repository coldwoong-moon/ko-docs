<!-- 원문: https://www.postgresql.org/docs/19/sql-discard.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DISCARD {#SQL-DISCARD}

DISCARD: 세션 상태를 버립니다

## 개요

```text
DISCARD { ALL | PLANS | SEQUENCES | TEMPORARY | TEMP }
```

## 설명

`DISCARD`는 데이터베이스 세션과 연관된 내부 자원을 해제합니다. 이 명령은 세션의 상태를 부분적으로 또는 완전히 재설정하는 데 유용합니다. 서로 다른 유형의 자원을 해제하는 여러 하위 명령이 있습니다. `DISCARD ALL` 변형은 다른 모든 것을 포함하며 추가 상태도 재설정합니다.

## 매개변수

`PLANS`
:   캐시된 모든 질의 플랜을 해제하여, 다음에 연관된 준비된 문을 사용할 때 플랜을 다시 만들도록 강제합니다.

`SEQUENCES`
:   `currval()`/`lastval()` 정보와 `nextval()`이 아직 반환하지 않은 미리 할당된 시퀀스 값을 포함하여, 캐시된 모든 시퀀스 관련 상태를 버립니다. (미리 할당된 시퀀스 값에 관한 설명은 [CREATE SEQUENCE](sql-createsequence.md)를 참고하세요.)

`TEMPORARY` 또는 `TEMP`
:   현재 세션에서 만든 모든 임시 테이블을 삭제합니다.

`ALL`
:   현재 세션과 연관된 모든 임시 자원을 해제하고 세션을 초기 상태로 재설정합니다. 현재 이는 다음 일련의 문을 실행하는 것과 같은 효과를 냅니다.

    ```text
    CLOSE ALL;
    SET SESSION AUTHORIZATION DEFAULT;
    RESET ALL;
    DEALLOCATE ALL;
    UNLISTEN *;
    SELECT pg_advisory_unlock_all();
    DISCARD PLANS;
    DISCARD TEMP;
    DISCARD SEQUENCES;
    ```

## 참고

`DISCARD ALL`은 트랜잭션 블록 안에서 실행할 수 없습니다.

## 호환성

`DISCARD`는 PostgreSQL 확장입니다.
