<!-- 원문: https://www.postgresql.org/docs/19/sql-unlisten.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# UNLISTEN {#SQL-UNLISTEN}

UNLISTEN: 알림 수신 대기를 중지합니다

## 개요

```text
UNLISTEN { channel | * }
```

## 설명

`UNLISTEN`은 `NOTIFY` 이벤트에 대한 기존 등록을 제거하는 데 사용됩니다. `UNLISTEN`은 `channel`이라는 이름의 알림 채널에 대한 수신자로서의 현재 PostgreSQL 세션의 기존 등록을 취소합니다. 특수 와일드카드 `*`는 현재 세션의 모든 수신자 등록을 취소합니다.

[NOTIFY](sql-notify.md)에는 `LISTEN`과 `NOTIFY`의 사용에 관한 더 광범위한 설명이 들어 있습니다.

## 매개변수

`channel`
:   알림 채널의 이름(임의의 식별자)입니다.

`*`
:   이 세션의 현재 수신 등록이 모두 지워집니다.

## 참고

수신 대기하고 있지 않던 것에 대해 unlisten을 할 수도 있습니다. 경고나 오류는 나타나지 않습니다.

각 세션이 끝날 때 `UNLISTEN *`가 자동으로 실행됩니다.

`UNLISTEN`을 실행한 트랜잭션은 2단계 커밋을 위해 준비할 수 없습니다.

## 예제

등록하려면 다음과 같이 합니다.

```sql
LISTEN virtual;
NOTIFY virtual;
Asynchronous notification "virtual" received from server process with PID 8448.
```

`UNLISTEN`을 실행하면 이후의 `NOTIFY` 메시지는 무시됩니다.

```text
UNLISTEN virtual;
NOTIFY virtual;
-- no NOTIFY event is received
```

## 호환성

SQL 표준에는 `UNLISTEN` 명령이 없습니다.

## 함께 보기

-   [LISTEN](sql-listen.md)
-   [NOTIFY](sql-notify.md)
