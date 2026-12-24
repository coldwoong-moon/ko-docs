<!-- 원문: https://www.postgresql.org/docs/19/sql-listen.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# LISTEN {#SQL-LISTEN}

LISTEN: 알림을 수신 대기합니다

## 개요

```text
LISTEN channel
```

## 설명

`LISTEN`은 현재 세션을 `channel`이라는 이름의 알림 채널에 대한 수신자로 등록합니다. 현재 세션이 이미 이 알림 채널의 수신자로 등록되어 있으면 아무것도 하지 않습니다.

이 세션이나 같은 데이터베이스에 연결된 다른 세션이 `NOTIFY channel` 명령을 호출할 때마다, 현재 그 알림 채널에서 수신 대기 중인 모든 세션이 알림을 받고, 각 세션은 다시 연결된 클라이언트 애플리케이션에 알립니다.

`UNLISTEN` 명령을 사용하여 주어진 알림 채널에 대한 세션의 등록을 취소할 수 있습니다. 세션의 수신 등록은 세션이 끝날 때 자동으로 지워집니다.

클라이언트 애플리케이션이 알림 이벤트를 감지하기 위해 사용해야 하는 방법은 사용하는 PostgreSQL 애플리케이션 프로그래밍 인터페이스에 따라 다릅니다. libpq 라이브러리를 사용하면 애플리케이션은 `LISTEN`을 일반적인 SQL 명령으로 실행한 다음, 함수 `PQnotifies`를 주기적으로 호출하여 알림 이벤트를 받았는지 확인해야 합니다. libpgtcl과 같은 다른 인터페이스는 알림 이벤트를 처리하기 위한 더 높은 수준의 방법을 제공합니다. 실제로 libpgtcl을 사용하는 애플리케이션 프로그래머는 `LISTEN`이나 `UNLISTEN`을 직접 실행하지도 않아야 합니다. 자세한 내용은 사용하는 인터페이스의 문서를 참고하세요.

## 매개변수

`channel`
:   알림 채널의 이름(임의의 식별자)입니다.

## 참고

`LISTEN`은 트랜잭션을 커밋할 때 효력이 발생합니다. 나중에 롤백되는 트랜잭션 안에서 `LISTEN`이나 `UNLISTEN`을 실행하면, 수신 대기 중인 알림 채널의 집합은 변경되지 않습니다.

`LISTEN`을 실행한 트랜잭션은 2단계 커밋을 위해 준비할 수 없습니다.

수신 대기 세션을 처음 설정할 때 경쟁 상태가 있습니다. 동시에 커밋하는 트랜잭션들이 알림 이벤트를 보내고 있으면, 새로 수신 대기하는 세션은 그 가운데 정확히 어느 것을 받게 될까요? 답은 세션이 트랜잭션의 커밋 단계 중 어떤 순간 이후에 커밋된 모든 이벤트를 받는다는 것입니다. 하지만 이는 트랜잭션이 질의에서 관찰할 수 있었던 어떤 데이터베이스 상태보다 약간 늦습니다. 따라서 `LISTEN`을 사용할 때는 다음 규칙을 따라야 합니다. 먼저 그 명령을 실행하고 (커밋하고!), 그런 다음 새 트랜잭션에서 애플리케이션 로직에 필요한 대로 데이터베이스 상태를 검사하고, 그 후에는 알림에 의존하여 데이터베이스 상태의 이후 변경을 알아내세요. 처음에 받은 몇 개의 알림은 초기 데이터베이스 검사에서 이미 관찰한 갱신을 가리킬 수 있지만, 이는 보통 해롭지 않습니다.

[NOTIFY](sql-notify.md)에는 `LISTEN`과 `NOTIFY`의 사용에 관한 더 광범위한 설명이 들어 있습니다.

## 예제

psql에서 수신/알림 과정을 구성하고 실행하려면 다음과 같이 합니다.

```sql
LISTEN virtual;
NOTIFY virtual;
Asynchronous notification "virtual" received from server process with PID 8448.
```

## 호환성

SQL 표준에는 `LISTEN` 문이 없습니다.

## 함께 보기

-   [NOTIFY](sql-notify.md)
-   [UNLISTEN](sql-unlisten.md)
-   [max_notify_queue_pages](runtime-config-resource.md#GUC-MAX-NOTIFY-QUEUE-PAGES)
