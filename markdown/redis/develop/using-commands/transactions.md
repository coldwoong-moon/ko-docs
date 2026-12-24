<!-- 원문: https://redis.io/docs/latest/develop/using-commands/transactions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 트랜잭션

Redis에서 트랜잭션이 동작하는 방식

Redis 트랜잭션을 사용하면 명령 그룹을 한 단계로 실행할 수 있으며, [`MULTI`](https://redis.io/docs/latest/commands/multi/), [`EXEC`](https://redis.io/docs/latest/commands/exec/), [`DISCARD`](https://redis.io/docs/latest/commands/discard/), [`WATCH`](https://redis.io/docs/latest/commands/watch/) 명령을 중심으로 이루어집니다. Redis 트랜잭션은 두 가지 중요한 보장을 제공합니다.

- 트랜잭션의 모든 명령은 직렬화되어 순차적으로 실행됩니다. 다른 클라이언트가 보낸 요청이 Redis 트랜잭션 실행 **도중에** 처리되는 일은 없습니다. 이는 명령들이 하나의 격리된 연산으로 실행됨을 보장합니다.

- [`EXEC`](https://redis.io/docs/latest/commands/exec/) 명령은 트랜잭션의 모든 명령을 실행합니다. 따라서 클라이언트가 트랜잭션 중에 [`EXEC`](https://redis.io/docs/latest/commands/exec/) 명령을 호출하기 전에 서버와의 연결이 끊기면 아무 연산도 수행되지 않고, [`EXEC`](https://redis.io/docs/latest/commands/exec/) 명령을 호출하면 모든 연산이 수행됩니다. [추가 전용 파일](../../operate/oss_and_stack/management/persistence.md#append-only-file)을 사용할 때 Redis는 한 번의 write(2) 시스템 호출로 트랜잭션을 디스크에 씁니다. 하지만 Redis 서버가 중단되거나 시스템 관리자에 의해 강제로 종료되면 연산의 일부만 기록될 수 있습니다. Redis는 다시 시작할 때 이 상황을 감지하고 오류와 함께 종료합니다. `redis-check-aof` 도구를 사용하면 추가 전용 파일을 고쳐 부분 트랜잭션을 제거하고 서버를 다시 시작할 수 있습니다.

버전 2.2부터 Redis는 위의 두 가지 외에, CAS(check-and-set) 연산과 매우 비슷한 방식의 낙관적 잠금 형태로 추가 보장을 제공합니다. 이 내용은 이 페이지의 [뒷부분](#cas)에서 설명합니다.

## 사용법

[`MULTI`](https://redis.io/docs/latest/commands/multi/) 명령을 사용하여 Redis 트랜잭션에 들어갑니다. 이 명령은 항상 `OK`로 응답합니다. 이 시점에서 사용자는 여러 명령을 실행할 수 있습니다. Redis는 이 명령들을 실행하는 대신 대기열에 넣습니다. [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 호출하면 모든 명령이 실행됩니다.

대신 [`DISCARD`](https://redis.io/docs/latest/commands/discard/)를 호출하면 트랜잭션 대기열을 비우고 트랜잭션을 종료합니다.

다음 예제는 키 `foo`와 `bar`를 원자적으로 증가시킵니다.

```
> MULTI
OK
> INCR foo
QUEUED
> INCR bar
QUEUED
> EXEC
1) (integer) 1
2) (integer) 1
```

위 세션에서 분명히 알 수 있듯이 [`EXEC`](https://redis.io/docs/latest/commands/exec/)는 응답의 배열을 반환하며, 각 요소는 트랜잭션의 단일 명령에 대한 응답으로 명령을 실행한 순서와 같습니다.

Redis 연결이 [`MULTI`](https://redis.io/docs/latest/commands/multi/) 요청 중이면 모든 명령은 (Redis 프로토콜 관점에서 상태 응답으로 전송되는) 문자열 `QUEUED`로 응답합니다. 대기열에 들어간 명령은 [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 호출할 때 실행되도록 예약될 뿐입니다.

## 트랜잭션 안의 오류

트랜잭션 중에는 두 종류의 명령 오류가 발생할 수 있습니다.

- 명령이 대기열에 들어가지 못할 수 있으므로 [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 호출하기 전에 오류가 발생할 수 있습니다. 예를 들어 명령의 구문이 잘못되었거나(잘못된 인수 수, 잘못된 명령 이름 등), 메모리 부족(서버가 `maxmemory` 지시문으로 메모리 제한을 갖도록 구성된 경우) 같은 심각한 상황이 있을 수 있습니다.
- 명령이 [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 호출한 *후에* 실패할 수 있습니다. 예를 들어 잘못된 값을 가진 키에 연산을 수행한 경우입니다(문자열 값에 리스트 연산을 호출하는 등).

Redis 2.6.5부터 서버는 명령을 모으는 동안 오류를 감지합니다. 그런 다음 [`EXEC`](https://redis.io/docs/latest/commands/exec/) 중에 오류를 반환하며 트랜잭션 실행을 거부하고 트랜잭션을 폐기합니다.

> **Redis < 2.6.5에 대한 참고:** Redis 2.6.5 이전에는 클라이언트가 [`EXEC`](https://redis.io/docs/latest/commands/exec/) 전에 발생하는 오류를 감지하려면

대기열에 넣은 명령의 반환값을 확인해야 했습니다. 명령이 QUEUED로 응답하면 올바르게 대기열에 들어간 것이고, 그렇지 않으면 Redis가 오류를 반환합니다. 명령을 대기열에 넣는 동안 오류가 있으면 대부분의 클라이언트는 트랜잭션을 중단하고 폐기합니다. 그렇지 않고 클라이언트가 트랜잭션을 계속 진행하기로 하면 [`EXEC`](https://redis.io/docs/latest/commands/exec/) 명령은 이전 오류와 관계없이 대기열에 성공적으로 들어간 모든 명령을 실행했습니다.

반면 [`EXEC`](https://redis.io/docs/latest/commands/exec/) *후에* 발생하는 오류는 특별하게 처리되지 않습니다. 트랜잭션 중에 일부 명령이 실패하더라도 다른 모든 명령은 실행됩니다.

이는 프로토콜 수준에서 더 분명합니다. 다음 예제에서는 구문이 올바르더라도 한 명령이 실행될 때 실패합니다.

```
Trying 127.0.0.1...
Connected to localhost.
Escape character is '^]'.
MULTI
+OK
SET a abc
+QUEUED
LPOP a
+QUEUED
EXEC
*2
+OK
-WRONGTYPE Operation against a key holding the wrong kind of value
```

[`EXEC`](https://redis.io/docs/latest/commands/exec/)는 요소가 두 개인 [배열](../reference/protocol-spec.md#arrays)을 반환했습니다. 첫 번째 요소는 단순 문자열 `OK`이고 두 번째는 오류 응답입니다. 사용자에게 오류를 제공하는 적절한 방법을 찾는 것은 클라이언트 라이브러리의 몫입니다.

**명령이 실패하더라도 대기열의 다른 모든 명령은 처리된다**는 점에 유의해야 합니다. Redis는 명령 처리를 중단하지 *않습니다*.

역시 `telnet`으로 와이어 프로토콜을 사용하는 또 다른 예제는 구문 오류가 가능한 한 빨리 보고되는 것을 보여 줍니다.

```
MULTI
+OK
INCR a b c
-ERR wrong number of arguments for 'incr' command
```

이번에는 구문 오류 때문에 잘못된 [`INCR`](https://redis.io/docs/latest/commands/incr/) 명령이 아예 대기열에 들어가지 않습니다.

## 롤백은 어떻게 되나요?

Redis는 트랜잭션의 롤백을 지원하지 않습니다. 롤백을 지원하면 Redis의 단순성과 성능에 큰 영향을 주기 때문입니다.

## 명령 대기열 폐기하기

트랜잭션을 중단하려면 [`DISCARD`](https://redis.io/docs/latest/commands/discard/)를 사용할 수 있습니다. 이 경우 명령이 실행되지 않으며 연결 상태가 정상으로 복원됩니다.

```
> SET foo 1
OK
> MULTI
OK
> INCR foo
QUEUED
> DISCARD
OK
> GET foo
"1"
```

<a name="cas"></a>

## CAS(check-and-set)를 사용한 낙관적 잠금

[`WATCH`](https://redis.io/docs/latest/commands/watch/)는 Redis 트랜잭션에 CAS(check-and-set) 동작을 제공하는 데 사용합니다.

[`WATCH`](https://redis.io/docs/latest/commands/watch/)된 키는 변경을 감지하기 위해 모니터링됩니다. 감시 중인 키가 [`EXEC`](https://redis.io/docs/latest/commands/exec/) 명령 전에 하나라도 수정되면 전체 트랜잭션이 중단되고, [`EXEC`](https://redis.io/docs/latest/commands/exec/)는 트랜잭션이 실패했음을 알리기 위해 RESP2에서는 [null 배열](../reference/protocol-spec.md#null-arrays)을, RESP3에서는 [null](../reference/protocol-spec.md#nulls)을 반환합니다.

예를 들어 키의 값을 원자적으로 1 증가시켜야 한다고 상상해 봅시다(Redis에 [`INCR`](https://redis.io/docs/latest/commands/incr/)이 없다고 가정합니다).

첫 번째 시도는 다음과 같을 수 있습니다.

```
val = GET mykey
val = val + 1
SET mykey $val
```

이 방법은 주어진 시간에 연산을 수행하는 클라이언트가 하나뿐일 때만 안정적으로 동작합니다. 여러 클라이언트가 거의 동시에 키를 증가시키려고 하면 경쟁 상태가 발생합니다. 예를 들어 클라이언트 A와 B가 이전 값인 10을 읽습니다. 두 클라이언트가 모두 값을 11로 증가시키고, 최종적으로 키의 값으로 [`SET`](https://redis.io/docs/latest/commands/set/)합니다. 따라서 최종 값은 12가 아니라 11이 됩니다.

[`WATCH`](https://redis.io/docs/latest/commands/watch/) 덕분에 이 문제를 아주 잘 모델링할 수 있습니다.

```
WATCH mykey
val = GET mykey
val = val + 1
MULTI
SET mykey $val
EXEC
```

위 코드를 사용하면 경쟁 상태가 있어서 [`WATCH`](https://redis.io/docs/latest/commands/watch/) 호출과 [`EXEC`](https://redis.io/docs/latest/commands/exec/) 호출 사이에 다른 클라이언트가 `val`의 결과를 수정한 경우 트랜잭션이 실패합니다.

이번에는 새로운 경쟁이 없기를 바라며 연산을 반복하기만 하면 됩니다. 이런 형태의 잠금을 *낙관적 잠금*이라고 합니다. 많은 사용 사례에서 여러 클라이언트는 서로 다른 키에 접근하므로 충돌이 일어날 가능성이 낮고, 보통 연산을 반복할 필요가 없습니다.

버전 8.4부터 Redis는 문자열 키를 위한 새로운 원자적 비교 후 설정(compare-and-set) 및 비교 후 삭제(compare-and-delete) 명령을 제공합니다.
클라이언트는 `IFEQ`/`IFNE`/`IFDEQ`/`IFDNE` 옵션이 있는 단일 [`SET`](https://redis.io/docs/latest/commands/set/) 명령을 사용하여, 값을 가져온 이후 바뀌지 않은 경우에만 문자열 키를 원자적으로 업데이트할 수 있습니다.
이 방법이 훨씬 간단하고 빠릅니다.
마찬가지로 클라이언트는 단일 [`DELEX`](https://redis.io/docs/latest/commands/delex/) 명령으로 비교 후 삭제를 할 수 있습니다. 즉 문자열 키의 값이 가져온 이후 바뀌지 않았으면 원자적으로 삭제합니다.

## WATCH 설명

그렇다면 [`WATCH`](https://redis.io/docs/latest/commands/watch/)는 실제로 무엇일까요? [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 조건부로 만드는 명령입니다. [`WATCH`](https://redis.io/docs/latest/commands/watch/)된 키 중 아무것도 수정되지 않은 경우에만 트랜잭션을 수행하도록 Redis에 요청하는 것입니다. 여기에는 쓰기 명령처럼 클라이언트가 한 수정과 만료나 제거처럼 Redis 자체가 한 수정이 포함됩니다. 키가 [`WATCH`](https://redis.io/docs/latest/commands/watch/)된 시점과 [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 받은 시점 사이에 수정되면 대신 전체 트랜잭션이 중단됩니다.

**참고**

- Redis 6.0.9 이전 버전에서는 만료된 키 때문에 트랜잭션이 중단되지 않았습니다. [자세한 내용](https://github.com/redis/redis/pull/7920)
- 트랜잭션 안의 명령은 [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 보낼 때까지 대기열에만 들어 있으므로 [`WATCH`](https://redis.io/docs/latest/commands/watch/) 조건을 일으키지 않습니다.

[`WATCH`](https://redis.io/docs/latest/commands/watch/)는 여러 번 호출할 수 있습니다. 모든 [`WATCH`](https://redis.io/docs/latest/commands/watch/) 호출은 호출한 시점부터 [`EXEC`](https://redis.io/docs/latest/commands/exec/)를 호출하는 순간까지 변경을 감시하는 효과가 있습니다. 단일 [`WATCH`](https://redis.io/docs/latest/commands/watch/) 호출에 키를 몇 개든 전달할 수도 있습니다.

[`EXEC`](https://redis.io/docs/latest/commands/exec/)를 호출하면 트랜잭션이 중단되었는지와 관계없이 모든 키가 [`UNWATCH`](https://redis.io/docs/latest/commands/unwatch/)됩니다. 클라이언트 연결이 닫힐 때도 모든 것이 [`UNWATCH`](https://redis.io/docs/latest/commands/unwatch/)됩니다.

(인수 없이) [`UNWATCH`](https://redis.io/docs/latest/commands/unwatch/) 명령을 사용하여 감시 중인 모든 키를 비울 수도 있습니다. 키를 변경하는 트랜잭션을 수행해야 할 수 있어서 몇 개의 키를 낙관적으로 잠갔지만, 키의 현재 내용을 읽은 후 진행하고 싶지 않을 때 유용합니다. 이런 경우 [`UNWATCH`](https://redis.io/docs/latest/commands/unwatch/)를 호출하면 연결을 새 트랜잭션에 바로 자유롭게 사용할 수 있습니다.

### WATCH를 사용하여 ZPOP 구현하기

[`WATCH`](https://redis.io/docs/latest/commands/watch/)를 사용하여 Redis가 지원하지 않는 새로운 원자적 연산을 만드는 방법을 보여 주는 좋은 예는 ZPOP([`ZPOPMIN`](https://redis.io/docs/latest/commands/zpopmin/), [`ZPOPMAX`](https://redis.io/docs/latest/commands/zpopmax/)와 그 블로킹 변형은 버전 5.0에서야 추가되었습니다)을 구현하는 것입니다. ZPOP은 정렬 집합에서 점수가 더 낮은 요소를 원자적으로 팝하는 명령입니다. 가장 간단한 구현은 다음과 같습니다.

```
WATCH zset
element = ZRANGE zset 0 0
MULTI
ZREM zset element
EXEC
```

[`EXEC`](https://redis.io/docs/latest/commands/exec/)가 RESP2에서 null 배열을, RESP3에서 null을 반환하면 연산을 반복하면 됩니다.

## Redis 스크립팅과 트랜잭션

Redis에서 트랜잭션과 비슷한 연산을 위해 고려할 또 다른 것은 트랜잭션 성질을 갖는 [Redis 스크립트](https://redis.io/docs/latest/commands/eval/)입니다. Redis 트랜잭션으로 할 수 있는 모든 일은 스크립트로도 할 수 있으며, 보통 스크립트가 더 간단하고 빠릅니다.
