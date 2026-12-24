<!-- 원문: https://redis.io/docs/latest/develop/data-types/streams/idempotency/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 멱등 메시지 처리

Redis 스트림의 멱등 메시지 처리

Redis 8.6에서 스트림은 최소 한 번 전달 패턴을 사용할 때 중복 항목을 방지하는 멱등 메시지 처리(최대 한 번 생산)를 지원합니다. 이 기능은 자동 중복 제거를 통해 신뢰할 수 있는 메시지 제출을 가능하게 합니다.

멱등 메시지 처리는 같은 메시지를 여러 번 처리해도 한 번 처리한 것과 같은 시스템 상태가 되도록 보장합니다.

Redis 8.6부터 스트림은 생산자가 메시지를 다시 보낼 때 중복 항목을 방지하는 멱등 메시지 처리(최대 한 번 생산)를 지원합니다.

생산자는 두 가지 상황에서 메시지를 다시 보내야 할 수 있습니다.

1. 생산자와 Redis 사이의 네트워크 문제(연결 끊김과 재연결).

    생산자가 `XADD`를 실행한 뒤 응답을 받기 전에 연결이 끊기면 생산자는 메시지가 전달되었는지 알 방법이 없습니다.

1. 생산자가 중단되었다가 다시 시작됨.

    생산자가 `XADD`를 호출한 뒤 응답을 받고 메시지를 전달됨으로 표시하기 전에 중단되면, 다시 시작한 후 생산자는 메시지가 전달되었는지 알 방법이 없습니다.

두 경우 모두 메시지가 스트림에 추가되도록 보장하려면 생산자가 같은 메시지로 `XADD`를 다시 호출해야 합니다. 멱등 메시지 처리가 없으면 재시도 때문에 메시지가 두 번 전달될 수 있습니다. 멱등 메시지 처리를 사용하면 이런 상황에서도 생산자가 최대 한 번 생산을 보장할 수 있습니다.

스트림에 추가되는 각 메시지에는 멱등 ID 또는 *iid*라고 하는 고유 ID가 연결됩니다.
iid를 할당하는 방법은 두 가지입니다.

1. 생산자가 각 메시지에 고유한 iid를 제공합니다. iid는 트랜잭션 ID, 카운터, UUID처럼 이 메시지와 이미 연결된 식별자일 수 있습니다.
1. Redis가 각 메시지의 내용을 바탕으로 iid를 생성합니다.

같은 메시지를 스트림에 두 번 이상 추가할 때는 생산자가 같은 iid를 제공해야 합니다.
(1)의 경우 이는 생산자의 책임이며, (2)의 경우 메시지 내용이 바뀌지 않는 한 Redis가 같은 iid를 계산합니다.

## 멱등성 모드

[`XADD`](https://redis.io/docs/latest/commands/xadd/) 명령을 멱등성 매개변수 `IDMP` 또는 `IDMPAUTO`와 함께 사용합니다.

```
XADD mystream IDMP producer-1 iid-1 * field value      # producer-1 (pid) and iid-1 (iid) are provided manually
XADD mystream IDMPAUTO producer-2 * field value        # producer-2 (pid) is provided manually, Redis provides the iid
```

### 수동 모드(`IDMP`)

생산자 ID(pid)와 iid를 모두 명시적으로 지정합니다.

```
XADD mystream IDMP producer1 msg1 * field value
```

- `pid`: 메시지 생산자의 고유 식별자입니다.
- `iid`: 특정 메시지의 고유 식별자입니다.
- 성능: 처리가 더 빠릅니다(해시 계산 없음).
- 제어: ID 생성과 고유성을 완전히 제어합니다.

### 자동 모드(`IDMPAUTO`)

pid만 지정하면 Redis가 메시지 내용에서 iid를 생성합니다.

```
XADD mystream IDMPAUTO producer1 * field value
```

- `pid`: 메시지 생산자의 고유 식별자입니다.
- 자동 중복 제거: Redis가 필드-값 쌍에서 iid를 계산합니다.
- 내용 기반: 같은 내용은 같은 iid를 만듭니다.
- 성능: 해시 계산 때문에 약간 더 느립니다.

IDMP와 IDMPAUTO 모두 각 생산자 애플리케이션은 다시 시작한 후에도 같은 pid를 사용해야 합니다.

IDMP의 경우 각 생산자 애플리케이션은 다음을 책임집니다.

- 각 항목에 고유한 iid 제공(전역적으로 또는 각 pid에 대해서만).
- 메시지를 다시 보낼 때(다시 시작한 후에도) 같은 (pid, iid) 재사용.

다음은 멱등 생산이 있을 때와 없을 때 Redis 스트림의 메시지 처리가 어떻게 동작하는지 보여 주는 그림입니다.

![Redis 스트림의 멱등 메시지 처리](../../../../../redis/img/dev_stream_stream-idempotency.png.webp)

## 스트림 구성

[`XCFGSET`](https://redis.io/docs/latest/commands/xcfgset/)을 사용하여 스트림의 멱등성 설정을 구성합니다.

```
XCFGSET mystream IDMP-DURATION 300 IDMP-MAXSIZE 1000
```

### 매개변수

- `IDMP-DURATION`: iid를 보존하는 기간(초)입니다(1-86400초, 기본값은 100).
- `IDMP-MAXSIZE`: 추적할 생산자별 최대 iid 수입니다(1-10,000개 항목, 기본값은 100).

### 만료 동작

멱등 ID는 다음 조건 중 하나를 만족하면 제거됩니다.

- 시간 기반: iid는 구성된 `IDMP-DURATION`이 지나면 만료됩니다.
- 용량 기반: `IDMP-MAXSIZE`에 도달하면 가장 오래된 iid가 제거됩니다. Redis는 pid당 `IDMP-MAXSIZE`개보다 많은 iid를 유지하지 않습니다. 즉 `IDMP-MAXSIZE`가 `IDMP-DURATION`보다 *우선*합니다.

### 최적의 구성 값 정하기

`IDMP-DURATION`은 운영상의 보장입니다. Redis는 이전에 보낸 iid를 지정된 기간 동안 버리지 않습니다(그 생산자의 iid가 `IDMP-MAXSIZE`개에 도달하지 않는 한).
생산자 애플리케이션이 중단되어 Redis에 메시지를 보내지 않게 되면 Redis는 각 iid를 `IDMP-DURATION`초 동안 유지한 뒤 버립니다.
생산자 애플리케이션이 중단에서 복구되어 메시지를 다시 보내기 시작할 때까지 얼마나 걸릴 수 있는지 알고 그에 맞게 `IDMP-DURATION`을 설정해야 합니다.
`IDMP-DURATION`을 너무 크게 설정하면 Redis가 필요 이상으로 오래 iid를 보존하여 메모리를 낭비합니다.

**예**: 생산자가 중단되었을 때 복구되어 메시지를 다시 보내기 시작할 때까지 최대 1,000초가 걸릴 수 있다면 `IDMP-DURATION`을 1000으로 설정해야 합니다.

생산자 애플리케이션은 Redis에서 `XADD` 응답을 받으면 보통 트랜잭션 데이터베이스나 로그 파일에 메시지를 *전달됨*으로 표시합니다.
애플리케이션이 중단되면 복구된 후 전달되지 않은 메시지를 다시 보내야 합니다.
중단 때문에 일부 메시지가 전달됨으로 표시되지 않았을 수 있으므로 애플리케이션이 이 메시지들을 다시 보낼 가능성이 있습니다.
iid를 사용하면 Redis가 이런 중복 메시지를 감지하고 걸러 낼 수 있습니다.
`IDMP-MAXSIZE`를 올바르게 설정하면 Redis가 최근 iid를 충분히 보존합니다.
`IDMP-MAXSIZE`를 너무 크게 설정하면 Redis가 너무 많은 iid를 보존하여 메모리를 낭비합니다.
보통 이 수는 매우 작아도 되며 *하나*로 충분한 경우도 많습니다.
애플리케이션이 메시지를 비동기적으로 전달됨으로 표시한다면 Redis에서 `XADD` 응답을 받은 시점부터 메시지가 전달됨으로 표시될 때까지 얼마나 걸리는지 알아야 합니다. 이 기간을 *mark-delay*라고 합니다. `IDMP-MAXSIZE`는 다음과 같이 설정해야 합니다.

`mark-delay [in msec] * (messages / msec) + some margin.`

**예**: 생산자가 초당 1K개의 메시지(1msg/msec)를 보내고 각 메시지를 전달됨으로 표시하는 데 최대 80msec가 걸린다면 `IDMP-MAXSIZE`를 `1 * 80 + margin = 100`개의 iid로 설정해야 합니다.

## 생산자 격리

각 생산자는 독립적으로 멱등성을 추적합니다.

```
XADD mystream IDMP producer-1 iid-1 * field value    # producer-1 is tracking
XADD mystream IDMP producer-2 iid-1 * field value    # producer-2 is tracking (independent)
```

pid가 다르면 생산자들이 충돌 없이 같은 iid를 사용할 수 있습니다.

## 모니터링

[`XINFO STREAM`](https://redis.io/docs/latest/commands/xinfo-stream/)을 사용하여 멱등성 지표를 모니터링합니다.

```
XINFO STREAM mystream
```

멱등성을 사용 중이면 다음 추가 필드를 반환합니다.

- `idmp-duration`: 현재 기간 설정입니다.
- `idmp-maxsize`: 현재 최대 크기 설정입니다.
- `pids-tracked`: 스트림에서 현재 추적 중인 pid의 수입니다.
- `iids-tracked`: 현재 추적 중인 iid의 전체 수입니다.
- `iids-added`: 멱등 ID가 있는 메시지의 누적 수입니다.
- `iids-duplicates`: 방지된 중복의 누적 수입니다.

## 모범 사례

### 생산자 ID 선택

전역적으로 고유하고 지속되는 생산자 ID를 사용합니다.

- 권장: 메모리를 절약하고 성능을 높이려면 짧은 생산자 ID를 사용합니다.
- 지속성: 멱등성 추적을 유지하려면 다시 시작한 후에도 같은 생산자 ID를 사용합니다.

### 구성 튜닝

- 기간: 재시도 타임아웃 패턴에 따라 설정합니다.
- 최대 크기: 메모리 사용량과 필요한 중복 제거 구간의 균형을 맞춥니다.
- 모니터링: `iids-duplicates`를 추적하여 중복 제거의 효과를 확인합니다.

### 오류 처리

다음 오류 상황을 처리합니다.

- `WRONGTYPE`: 키가 있지만 스트림이 아닙니다.
- `ERR no such key`: 스트림이 없습니다(NOMKSTREAM을 사용할 때).
- `ERR syntax error`: 명령 구문이 유효하지 않습니다.

## 성능 특성

멱등성의 오버헤드는 아주 작습니다.

- 처리량: 표준 XADD에 비해 2-5% 감소.
- 메모리: 추가 메모리 사용량 1.5% 미만.
- 지연 시간: 연산별 지연 시간에 미치는 영향은 무시할 만함.

수동 모드(IDMP)는 해시 계산을 하지 않으므로 자동 모드(IDMPAUTO)보다 약간 빠릅니다.

## 영속성

멱등성 추적은 Redis를 다시 시작해도 유지됩니다.

- RDB/AOF: 모든 생산자-멱등 ID 쌍이 저장됩니다.
- 복구: 다시 시작한 후에도 추적이 활성 상태로 유지됩니다.
- 구성: `IDMP-DURATION`과 `IDMP-MAXSIZE` 설정이 유지됩니다.
- 중요: 특정 키의 현재 값과 다른 `IDMP-DURATION` 또는 `IDMP-MAXSIZE` 값으로 `XCFGSET`을 실행하면 그 키의 IDMP 맵이 지워집니다.
