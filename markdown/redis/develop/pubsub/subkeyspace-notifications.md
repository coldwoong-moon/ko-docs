<!-- 원문: https://redis.io/docs/latest/develop/pubsub/subkeyspace-notifications/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 하위 키 알림

개별 하위 키의 변경 사항을 실시간으로 모니터링하기

Redis 8.8에서 추가된 하위 키 알림은 Redis의 기존 [키스페이스 알림](keyspace-notifications.md) 시스템을 확장하여 키, 하위 키(예: 해시의 필드, 집합의 멤버, JSON 문서의 경로, 배열의 요소), 이벤트 타입을 포함합니다.

표준 키스페이스 알림에서는 [`HSET`](https://redis.io/docs/latest/commands/hset/), [`HDEL`](https://redis.io/docs/latest/commands/hdel/), [`HEXPIRE`](https://redis.io/docs/latest/commands/hexpire/)로 해시 필드가 수정되면 구독자가 키 이름과 이벤트 타입은 받지만 어떤 특정 필드가 영향을 받았는지는 받지 못합니다. 하위 키 알림은 영향을 받은 필드 이름을 메시지 페이로드에 실어 이 문제를 해결합니다. [`SEXPIRE`](https://redis.io/docs/latest/commands/sexpire/) 같은 집합 멤버 만료 명령이 변경한 집합 멤버에도 같은 내용이 적용됩니다.

하위 키 알림은 Pub/Sub 채널을 통해 전달되며 표준 keyspace/keyevent 알림 채널과 독립적입니다. 하위 키 알림을 활성화해도 표준 키스페이스 알림이 암묵적으로 활성화되지 **않으며**, 그 반대도 마찬가지입니다.

참고: Redis Pub/Sub은 *보내고 잊는* 방식입니다. Pub/Sub 클라이언트의 연결이 끊어졌다가 나중에 다시 연결되면 연결이 끊긴 동안 전달된 모든 이벤트가 손실됩니다.

### 알림 채널

네 가지 새 채널 타입을 사용할 수 있으며, 각각 다른 구독 패턴에 적합합니다.

| 채널 형식 | 페이로드 |
|---|---|
| `__subkeyspace@<db>__:<key>` | `<event>\|<len>:<subkey>[,...]` |
| `__subkeyevent@<db>__:<event>` | `<key_len>:<key>\|<len>:<subkey>[,...]` |
| `__subkeyspaceitem@<db>__:<key>\n<subkey>` | `<event>` |
| `__subkeyspaceevent@<db>__:<event>\|<key>` | `<len>:<subkey>[,...]` |

**설계 근거:**

- **Subkeyspace**(`__subkeyspace@<db>__:<key>`): 특정 키를 구독합니다. 각 메시지에는 이벤트 타입과 하위 키 이름이 들어 있습니다.
- **Subkeyevent**(`__subkeyevent@<db>__:<event>`): 특정 이벤트 타입을 구독합니다. 각 메시지에는 키 이름과 하위 키 이름이 들어 있습니다.
- **Subkeyspaceitem**(`__subkeyspaceitem@<db>__:<key>\n<subkey>`): 특정 키와 하위 키 이름의 조합을 구독합니다. 각 메시지에는 이벤트 타입이 들어 있습니다.
- **Subkeyspaceevent**(`__subkeyspaceevent@<db>__:<event>|<key>`): 특정 이벤트와 키의 조합을 구독합니다. 각 메시지에는 하위 키 이름이 들어 있습니다.

페이로드의 하위 키는 구분 문자를 포함할 수 있는 바이너리 안전 하위 키 이름을 지원하기 위해 길이 접두사 형식(`<len>:<subkey>`)으로 인코딩됩니다.

**안전장치:**

- 파싱의 모호함을 피하기 위해 `__subkeyspace`와 `__subkeyspaceevent` 채널에서는 이름에 `|`가 포함된 이벤트를 건너뜁니다.
- 줄바꿈이 키/하위 키 구분자이므로 `__subkeyspaceitem` 채널에서는 `\n`이 포함된 키를 건너뜁니다.
- 하위 키 이벤트는 하위 키가 하나 이상 있을 때만 발행됩니다.

### 구성

하위 키 알림은 기존 `notify-keyspace-events` 구성 문자열로 제어합니다. 네 개의 새 플래그 문자가 추가되었습니다.

```
S     Subkeyspace events, published with __subkeyspace@<db>__ prefix.
T     Subkeyevent events, published with __subkeyevent@<db>__ prefix.
I     Subkeyspaceitem events, published with __subkeyspaceitem@<db>__ prefix.
V     Subkeyspaceevent events, published with __subkeyspaceevent@<db>__ prefix.
h     Hash commands.
s     Set commands.
```

이 플래그들은 기존 키 수준 플래그(`K`, `E` 등)와 **독립적**입니다. 어떤 조합이든 활성화할 수 있습니다. 하지만 Redis는 클래스 플래그도 활성화된 데이터 타입의 하위 키 이벤트만 전달합니다. 클래스 플래그는 해시의 경우 `h`, 집합의 경우 `s`, 모든 타입의 경우 `A`입니다. 예를 들어 해시에 대해 subkeyspace와 subkeyevent 채널만 활성화하려면 다음과 같이 합니다.

```
$ redis-cli config set notify-keyspace-events STh
```

해시와 집합에 대해 네 가지 하위 키 채널 타입을 모두 활성화하려면 다음과 같이 합니다.

```
$ redis-cli config set notify-keyspace-events STIVhs
```

### 하위 키 알림을 내보내는 명령

다음 해시 및 집합 명령은 하위 키 알림을 내보냅니다. [`SADD`](https://redis.io/docs/latest/commands/sadd/), [`SREM`](https://redis.io/docs/latest/commands/srem/), [`SMOVE`](https://redis.io/docs/latest/commands/smove/)를 포함한 다른 집합 명령은 키 수준 이벤트만 생성합니다.

| 명령 | 이벤트 | 포함되는 하위 키 |
|---|---|---|
| [`HSET`](https://redis.io/docs/latest/commands/hset/) / [`HMSET`](https://redis.io/docs/latest/commands/hmset/) | `hset` | 설정되는 모든 필드 |
| [`HSETNX`](https://redis.io/docs/latest/commands/hsetnx/) | `hset` | 해당 필드(설정된 경우에만) |
| [`HDEL`](https://redis.io/docs/latest/commands/hdel/) | `hdel` | 삭제된 모든 필드 |
| [`HGETDEL`](https://redis.io/docs/latest/commands/hgetdel/) | `hdel` / `hexpired` | 삭제되었거나 지연 만료된 필드 |
| [`HGETEX`](https://redis.io/docs/latest/commands/hgetex/) | `hexpire` / `hpersist` / `hdel` / `hexpired` | 이벤트 타입별로 영향을 받은 필드 |
| [`HINCRBY`](https://redis.io/docs/latest/commands/hincrby/) | `hincrby` | 해당 필드 |
| [`HINCRBYFLOAT`](https://redis.io/docs/latest/commands/hincrbyfloat/) | `hincrbyfloat` | 해당 필드 |
| [`HEXPIRE`](https://redis.io/docs/latest/commands/hexpire/) / [`HPEXPIRE`](https://redis.io/docs/latest/commands/hpexpire/) / [`HEXPIREAT`](https://redis.io/docs/latest/commands/hexpireat/) / [`HPEXPIREAT`](https://redis.io/docs/latest/commands/hpexpireat/) | `hexpire` | TTL이 업데이트된 필드 |
| [`HPERSIST`](https://redis.io/docs/latest/commands/hpersist/) | `hpersist` | 만료가 제거된 필드 |
| [`HSETEX`](https://redis.io/docs/latest/commands/hsetex/) | `hset` / `hdel` / `hexpire` / `hexpired` | 이벤트 타입별로 영향을 받은 필드 |
| 하위 키 만료(능동 또는 지연) | `hexpired` | 만료된 모든 필드를 단일 알림으로 묶음 |
| [`SADDEX`](https://redis.io/docs/latest/commands/saddex/) | `sadd` / `srem` / `sexpire` | 이벤트 타입별로 영향을 받은 멤버 |
| [`SEXPIRE`](https://redis.io/docs/latest/commands/sexpire/) / [`SPEXPIRE`](https://redis.io/docs/latest/commands/spexpire/) / [`SEXPIREAT`](https://redis.io/docs/latest/commands/sexpireat/) / [`SPEXPIREAT`](https://redis.io/docs/latest/commands/spexpireat/) | `sexpire` / `srem` | TTL이 업데이트된 멤버, 또는 TTL이 0이거나 과거 시각이어서 제거된 멤버 |
| [`SPERSIST`](https://redis.io/docs/latest/commands/spersist/) | `spersist` | 만료가 제거된 멤버 |
| 집합 멤버 만료(능동 또는 지연) | `sexpired` | 만료된 멤버 |

### 이벤트를 실시간으로 관찰하기

하위 키 알림을 관찰하려면 원하는 채널 타입을 활성화하고 `redis-cli`로 glob 패턴을 구독합니다.

```
$ redis-cli config set notify-keyspace-events STh
$ redis-cli --csv psubscribe '__subkey*'
Reading messages... (press Ctrl-C to quit)
"psubscribe","__subkey*",1
```

그런 다음 다른 터미널에서 명령을 실행합니다.

```
$ redis-cli hset myhash field1 val1 field2 val2
```

다음과 비슷한 메시지가 표시됩니다.

```
"pmessage","__subkey*","__subkeyspace@0__:myhash","hset|6:field1,6:field2"
"pmessage","__subkey*","__subkeyevent@0__:hset","6:myhash|6:field1,6:field2"
```
