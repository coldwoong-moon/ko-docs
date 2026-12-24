<!-- 원문: https://redis.io/docs/latest/develop/pubsub/keyspace-notifications/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 키스페이스 알림

Redis 키와 값의 변경 사항을 실시간으로 모니터링하기

키스페이스 알림을 사용하면 클라이언트가 Pub/Sub 채널을 구독하여 Redis 데이터셋에 어떤 식으로든 영향을 주는 이벤트를 받을 수 있습니다.

받을 수 있는 이벤트의 예는 다음과 같습니다.

- 주어진 키에 영향을 주는 모든 명령.
- LPUSH 연산을 받는 모든 키.
- 데이터베이스 0에서 만료되는 모든 키.

참고: Redis Pub/Sub은 *보내고 잊는* 방식입니다. 즉 Pub/Sub 클라이언트의 연결이 끊어졌다가 나중에 다시 연결되면 연결이 끊긴 동안 전달된 모든 이벤트가 손실됩니다.

### 이벤트 타입

키스페이스 알림은 Redis 데이터 공간에 영향을 주는 모든 연산에 대해 서로 다른 두 가지 타입의 이벤트를 보내는 방식으로 구현됩니다. 예를 들어 데이터베이스 `0`에 있는 `mykey`라는 키를 대상으로 하는 [`DEL`](https://redis.io/docs/latest/commands/del/) 연산은 다음 두 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/) 명령과 정확히 동등한 두 메시지의 전달을 일으킵니다.

```
PUBLISH __keyspace@0__:mykey del
PUBLISH __keyevent@0__:del mykey
```

첫 번째 채널은 키 `mykey`를 대상으로 하는 모든 이벤트를 수신하고, 다른 채널은 키 `mykey`에 대한 `del` 연산 이벤트만 수신합니다

채널에 `keyspace` 접두사가 있는 첫 번째 종류의 이벤트를 **키 공간 알림(Key-space notification)**이라고 하고, `keyevent` 접두사가 있는 두 번째를 **키 이벤트 알림(Key-event notification)**이라고 합니다.

앞의 예제에서 키 `mykey`에 대해 `del` 이벤트가 생성되어 두 개의 메시지가 만들어졌습니다.

- 키 공간 채널은 이벤트의 이름을 메시지로 받습니다.
- 키 이벤트 채널은 키의 이름을 메시지로 받습니다.

관심 있는 이벤트의 일부만 전달하도록 한 종류의 알림만 활성화할 수 있습니다.

### 구성

키스페이스 이벤트 알림은 CPU 자원을 어느 정도 사용하므로 기본적으로 비활성화되어 있습니다. redis.conf의 `notify-keyspace-events`를 사용하거나 **CONFIG SET**을 통해 알림을 활성화합니다.

매개변수를 빈 문자열로 설정하면 알림이 비활성화됩니다. 이 기능을 활성화하려면 여러 문자로 구성된 비어 있지 않은 문자열을 사용하며, 각 문자는 다음 표에 따라 특별한 의미를 갖습니다.

```
K     Keyspace events, published with __keyspace@<db>__ prefix.
E     Keyevent events, published with __keyevent@<db>__ prefix.
g     Generic commands (non-type specific) like DEL, EXPIRE, RENAME, ...
$     String commands
l     List commands
s     Set commands
h     Hash commands
z     Sorted set commands
t     Stream commands
a     Array commands
d     Module key type events
x     Expired events (events generated every time a key expires)
e     Evicted events (events generated when a key is evicted for maxmemory)
m     Key miss events generated when a key that doesn't exist is accessed (Note: not included in the 'A' class)
n     New key events generated whenever a new key is created (Note: not included in the 'A' class)
o     Overwritten events generated every time a key is overwritten (Note: not included in the 'A' class)
c     Type-changed events generated every time a key's type changes (Note: not included in the 'A' class)
A     Alias for "g$lshztdxea", so that the "AKE" string means all the events except "m", "n", "o" and "c".
```

문자열에는 `K` 또는 `E`가 하나 이상 있어야 합니다. 그렇지 않으면 문자열의 나머지 부분과 관계없이 이벤트가 전달되지 않습니다.

예를 들어 리스트에 대한 키 공간 이벤트만 활성화하려면 구성 매개변수를 `Kl`로 설정해야 합니다.

`KEA` 문자열을 사용하여 대부분의 이벤트 타입을 활성화할 수 있습니다.

### 여러 명령이 생성하는 이벤트

명령마다 다음 목록에 따라 서로 다른 종류의 이벤트를 생성합니다.

- [`APPEND`](https://redis.io/docs/latest/commands/append/)는 `append` 이벤트를 생성합니다.
- [`COPY`](https://redis.io/docs/latest/commands/copy/)는 `copy_to` 이벤트를 생성합니다.
- [`DEL`](https://redis.io/docs/latest/commands/del/)은 삭제된 키마다 `del` 이벤트를 생성합니다.
- [`EXPIRE`](https://redis.io/docs/latest/commands/expire/)와 그 모든 변형([`PEXPIRE`](https://redis.io/docs/latest/commands/pexpire/), [`EXPIREAT`](https://redis.io/docs/latest/commands/expireat/), [`PEXPIREAT`](https://redis.io/docs/latest/commands/pexpireat/))은 양수 타임아웃(또는 미래의 타임스탬프)으로 호출하면 `expire` 이벤트를 생성합니다. 이 명령들을 음수 타임아웃 값이나 과거의 타임스탬프로 호출하면 키가 삭제되고 대신 `del` 이벤트만 생성된다는 점에 유의하세요.
- [`HDEL`](https://redis.io/docs/latest/commands/hdel/)은 단일 `hdel` 이벤트를 생성하며, 결과 해시가 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다.
- [`HEXPIRE`](https://redis.io/docs/latest/commands/hexpire/)와 그 모든 변형([`HEXPIREAT`](https://redis.io/docs/latest/commands/hpexpireat/), [`HPEXPIRE`](https://redis.io/docs/latest/commands/hpexpire/), [`HPEXPIREAT`](https://redis.io/docs/latest/commands/hpexpireat/))은 `hexpired` 이벤트를 생성합니다. 또한 필드가 만료될 때 `hexpired` 이벤트가 생성됩니다.
- [`HINCRBYFLOAT`](https://redis.io/docs/latest/commands/hincrbyfloat/)는 `hincrbyfloat` 이벤트를 생성합니다.
- [`HINCRBY`](https://redis.io/docs/latest/commands/hincrby/)는 `hincrby` 이벤트를 생성합니다.
- [`HPERSIST`](https://redis.io/docs/latest/commands/hpersist/)는 `hpersist` 이벤트를 생성합니다.
- [`HSET`](https://redis.io/docs/latest/commands/hset/), [`HSETNX`](https://redis.io/docs/latest/commands/hsetnx/), [`HMSET`](https://redis.io/docs/latest/commands/hmset/)은 모두 단일 `hset` 이벤트를 생성합니다.
- [`INCRBYFLOAT`](https://redis.io/docs/latest/commands/incrbyfloat/)는 `incrbyfloat` 이벤트를 생성합니다.
- [`INCR`](https://redis.io/docs/latest/commands/incr/), [`DECR`](https://redis.io/docs/latest/commands/decr/), [`INCRBY`](https://redis.io/docs/latest/commands/incrby/), [`DECRBY`](https://redis.io/docs/latest/commands/decrby/) 명령은 모두 `incrby` 이벤트를 생성합니다.
- [`INCREX`](https://redis.io/docs/latest/commands/increx/)는 `incrby` 이벤트(`BYFLOAT`와 함께 사용하면 `incrbyfloat`)를 생성합니다. 추가로 `EX`/`PX`/`EXAT`/`PXAT`를 사용하면 `expire` 이벤트가, `PERSIST`를 사용하면 `persist` 이벤트가, 지정한 만료가 이미 과거여서 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`LINSERT`](https://redis.io/docs/latest/commands/linsert/)는 `linsert` 이벤트를 생성합니다.
- [`LMOVE`](https://redis.io/docs/latest/commands/lmove/)와 [`BLMOVE`](https://redis.io/docs/latest/commands/blmove/)는 (whereto 인수에 따라) `lpush`/`rpush` 이벤트와 (wherefrom 인수에 따라) `lpop`/`rpop` 이벤트를 생성합니다. 두 경우 모두 순서가 보장됩니다(`lpush`/`rpush` 이벤트는 항상 `lpop`/`rpop` 이벤트보다 먼저 전달됩니다). 추가로 결과 리스트의 길이가 0이 되어 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`LPOP`](https://redis.io/docs/latest/commands/lpop/)은 `lpop` 이벤트를 생성합니다. 추가로 리스트의 마지막 요소가 팝되어 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`LPUSH`](https://redis.io/docs/latest/commands/lpush/)와 [`LPUSHX`](https://redis.io/docs/latest/commands/lpushx/)는 가변 인수의 경우에도 단일 `lpush` 이벤트를 생성합니다.
- [`LREM`](https://redis.io/docs/latest/commands/lrem/)은 `lrem` 이벤트를 생성하며, 결과 리스트가 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다.
- [`LSET`](https://redis.io/docs/latest/commands/lset/)은 `lset` 이벤트를 생성합니다.
- [`LTRIM`](https://redis.io/docs/latest/commands/ltrim/)은 `ltrim` 이벤트를 생성하며, 결과 리스트가 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다.
- [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/)는 원본 키가 제거되면 `del` 이벤트를 생성합니다.
- [`MOVE`](https://redis.io/docs/latest/commands/move/)는 원본 키에 대한 `move_from` 이벤트와 대상 키에 대한 `move_to` 이벤트, 두 개의 이벤트를 생성합니다.
- [`MSET`](https://redis.io/docs/latest/commands/mset/)은 키마다 별도의 `set` 이벤트를 생성합니다.
- [`PERSIST`](https://redis.io/docs/latest/commands/persist/)는 키와 연결된 만료 시간이 성공적으로 삭제되면 `persist` 이벤트를 생성합니다.
- [`RENAME`](https://redis.io/docs/latest/commands/rename/)은 원본 키에 대한 `rename_from` 이벤트와 대상 키에 대한 `rename_to` 이벤트, 두 개의 이벤트를 생성합니다.
- [`RESTORE`](https://redis.io/docs/latest/commands/restore/)는 키에 대한 `restore` 이벤트를 생성합니다.
- [`RPOPLPUSH`](https://redis.io/docs/latest/commands/rpoplpush/)와 [`BRPOPLPUSH`](https://redis.io/docs/latest/commands/brpoplpush/)는 `lpush` 이벤트와 `rpop` 이벤트를 생성합니다. 두 경우 모두 순서가 보장됩니다(`lpush` 이벤트는 항상 `rpop` 이벤트보다 먼저 전달됩니다). 추가로 결과 리스트의 길이가 0이 되어 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`RPOP`](https://redis.io/docs/latest/commands/rpop/)은 `rpop` 이벤트를 생성합니다. 추가로 리스트의 마지막 요소가 팝되어 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`RPUSH`](https://redis.io/docs/latest/commands/rpush/)와 [`RPUSHX`](https://redis.io/docs/latest/commands/rpushx/)는 가변 인수의 경우에도 단일 `rpush` 이벤트를 생성합니다.
- [`SADD`](https://redis.io/docs/latest/commands/sadd/)는 가변 인수의 경우에도 단일 `sadd` 이벤트를 생성합니다.
- [`SADDEX`](https://redis.io/docs/latest/commands/saddex/)는 단일 `sadd` 이벤트를 생성하며, 멤버의 만료를 지정하면 `sexpire` 이벤트를 추가로 생성합니다. 만료가 0이거나 과거이면 대신 `srem` 이벤트를 생성하고, 결과 집합이 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다.
- [`SETRANGE`](https://redis.io/docs/latest/commands/setrange/)는 `setrange` 이벤트를 생성합니다.
- [`SET`](https://redis.io/docs/latest/commands/set/)과 그 모든 변형([`SETEX`](https://redis.io/docs/latest/commands/setex/), [`SETNX`](https://redis.io/docs/latest/commands/setnx/), [`GETSET`](https://redis.io/docs/latest/commands/getset/))은 `set` 이벤트를 생성합니다. 다만 [`SETEX`](https://redis.io/docs/latest/commands/setex/)는 `expire` 이벤트도 생성합니다.
- [`SEXPIRE`](https://redis.io/docs/latest/commands/sexpire/)와 그 모든 변형([`SEXPIREAT`](https://redis.io/docs/latest/commands/sexpireat/), [`SPEXPIRE`](https://redis.io/docs/latest/commands/spexpire/), [`SPEXPIREAT`](https://redis.io/docs/latest/commands/spexpireat/))은 `sexpire` 이벤트를 생성합니다. TTL을 0이나 과거 시각으로 호출하면 대신 `srem` 이벤트를 생성하고, 결과 집합이 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다. 또한 멤버가 만료되면 `sexpired` 이벤트가 생성되고, 마지막 멤버가 만료되어 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`SINTERSTORE`](https://redis.io/docs/latest/commands/sinterstore/), [`SUNIONSTORE`](https://redis.io/docs/latest/commands/sunionstore/), [`SDIFFSTORE`](https://redis.io/docs/latest/commands/sdiffstore/)는 각각 `sinterstore`, `sunionstore`, `sdiffstore` 이벤트를 생성합니다. 결과 집합이 비어 있고 결과를 저장할 키가 이미 있는 특수한 경우에는 키가 제거되므로 `del` 이벤트가 생성됩니다.
- [`SMOVE`](https://redis.io/docs/latest/commands/smove/)는 원본 키에 대한 `srem` 이벤트와 대상 키에 대한 `sadd` 이벤트를 생성합니다. 옮긴 멤버에 만료가 있으면 대상 키에 대해 `sexpire` 이벤트가 추가로 생성됩니다. 이동으로 인해 대상 집합에서 멤버가 갖고 있던 만료가 제거되면 대신 대상 키에 대해 `spersist` 이벤트가 생성됩니다. 추가로 원본 집합이 비어 키가 제거되면 `del` 이벤트가 생성됩니다.
- [`SORT`](https://redis.io/docs/latest/commands/sort/)는 `STORE`를 사용하여 새 키를 설정하면 `sortstore` 이벤트를 생성합니다. 결과 리스트가 비어 있고 `STORE` 옵션을 사용했으며 그 이름의 키가 이미 있었다면 키가 삭제되므로 이 조건에서는 `del` 이벤트가 생성됩니다.
- [`SPERSIST`](https://redis.io/docs/latest/commands/spersist/)는 `spersist` 이벤트를 생성합니다.
- [`SPOP`](https://redis.io/docs/latest/commands/spop/)은 `spop` 이벤트를 생성하며, 결과 집합이 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다.
- [`SREM`](https://redis.io/docs/latest/commands/srem/)은 단일 `srem` 이벤트를 생성하며, 결과 집합이 비어 키가 제거되면 `del` 이벤트를 추가로 생성합니다.
- [`XADD`](https://redis.io/docs/latest/commands/xadd/)는 `xadd` 이벤트를 생성하며, `MAXLEN` 하위 명령과 함께 사용하면 뒤이어 `xtrim` 이벤트가 생성될 수 있습니다.
- [`XDEL`](https://redis.io/docs/latest/commands/xdel/)은 여러 항목이 삭제되더라도 단일 `xdel` 이벤트를 생성합니다.
- [`XGROUP CREATECONSUMER`](https://redis.io/docs/latest/commands/xgroup-createconsumer/)는 `xgroup-createconsumer` 이벤트를 생성합니다.
- [`XGROUP CREATE`](https://redis.io/docs/latest/commands/xgroup-create/)는 `xgroup-create` 이벤트를 생성합니다.
- [`XGROUP DELCONSUMER`](https://redis.io/docs/latest/commands/xgroup-delconsumer/)는 `xgroup-delconsumer` 이벤트를 생성합니다.
- [`XGROUP DESTROY`](https://redis.io/docs/latest/commands/xgroup-destroy/)는 `xgroup-destroy` 이벤트를 생성합니다.
- [`XGROUP SETID`](https://redis.io/docs/latest/commands/xgroup-setid/)는 `xgroup-setid` 이벤트를 생성합니다.
- [`XSETID`](https://redis.io/docs/latest/commands/xsetid/)는 `xsetid` 이벤트를 생성합니다.
- [`XTRIM`](https://redis.io/docs/latest/commands/xtrim/)은 `xtrim` 이벤트를 생성합니다.
- [`ZADD`](https://redis.io/docs/latest/commands/zadd/)는 여러 요소가 추가되더라도 단일 `zadd` 이벤트를 생성합니다.
- [`ZDIFFSTORE`](https://redis.io/docs/latest/commands/zdiffstore/), [`ZINTERSTORE`](https://redis.io/docs/latest/commands/zinterstore/), [`ZUNIONSTORE`](https://redis.io/docs/latest/commands/zunionstore/)는 각각 `zdiffstore`, `zinterstore`, `zunionstore` 이벤트를 생성합니다. 결과 정렬 집합이 비어 있고 결과를 저장할 키가 이미 있는 특수한 경우에는 키가 제거되므로 `del` 이벤트가 생성됩니다.
- [`ZINCRBY`](https://redis.io/docs/latest/commands/zincrby/)는 `zincr` 이벤트를 생성합니다.
- [`ZREMRANGEBYRANK`](https://redis.io/docs/latest/commands/zremrangebyrank/)는 단일 `zrembyrank` 이벤트를 생성합니다. 결과 정렬 집합이 비어 있고 키가 생성되면 `del` 이벤트가 추가로 생성됩니다.
- [`ZREMRANGEBYSCORE`](https://redis.io/docs/latest/commands/zremrangebyscore/)는 단일 `zrembyscore` 이벤트를 생성합니다. 결과 정렬 집합이 비어 있고 키가 생성되면 `del` 이벤트가 추가로 생성됩니다.
- [`ZREM`](https://redis.io/docs/latest/commands/zrem/)은 여러 요소가 삭제되더라도 단일 `zrem` 이벤트를 생성합니다. 결과 정렬 집합이 비어 있고 키가 생성되면 `del` 이벤트가 추가로 생성됩니다.
- TTL이 연결된 키가 만료되어 데이터셋에서 제거될 때마다 `expired` 이벤트가 생성됩니다.
- `maxmemory` 정책의 결과로 메모리를 확보하기 위해 키가 데이터셋에서 제거(eviction)될 때마다 `evicted` 이벤트가 생성됩니다.
- 데이터셋에 새 키가 추가될 때마다 `new` 이벤트가 생성됩니다.
- 키를 덮어쓸 때마다 `overwritten` 이벤트가 생성됩니다.
- 키의 타입이 바뀔 때마다 `type_changed` 이벤트가 생성됩니다.

**중요** 모든 명령은 대상 키가 실제로 수정될 때만 이벤트를 생성합니다. 예를 들어 집합에서 없는 요소를 삭제하는 [`SREM`](https://redis.io/docs/latest/commands/srem/)은 실제로 키의 값을 바꾸지 않으므로 이벤트가 생성되지 않습니다.

주어진 명령에 대해 이벤트가 어떻게 생성되는지 확실하지 않다면 직접 관찰하는 것이 가장 간단합니다.

```
$ redis-cli config set notify-keyspace-events KEA
$ redis-cli --csv psubscribe '__key*__:*'
Reading messages... (press Ctrl-C to quit)
"psubscribe","__key*__:*",1
```

이 시점에서 다른 터미널의 `redis-cli`를 사용하여 Redis 서버에 명령을 보내고 생성되는 이벤트를 관찰합니다.

```
"pmessage","__key*__:*","__keyspace@0__:foo","set"
"pmessage","__key*__:*","__keyevent@0__:set","foo"
...
```

### 만료 이벤트의 시점

TTL이 연결된 키는 Redis가 두 가지 방식으로 만료시킵니다.

- 명령이 키에 접근했는데 만료된 것으로 확인될 때.
- 접근되지 않는 키도 수거할 수 있도록, 백그라운드에서 만료된 키를 점진적으로 찾는 백그라운드 시스템을 통해.

`expired` 이벤트는 위 시스템 중 하나가 키에 접근하여 만료된 것을 발견했을 때 생성됩니다. 따라서 키의 TTL이 0이 되는 시점에 Redis 서버가 `expired` 이벤트를 생성할 수 있다는 보장은 없습니다.

키를 계속 대상으로 하는 명령이 없고 TTL이 연결된 키가 많으면, 키의 TTL이 0이 되는 시점과 `expired` 이벤트가 생성되는 시점 사이에 상당한 지연이 있을 수 있습니다.

만료(`expired`) 이벤트는 TTL이 이론적으로 0에 도달할 때가 아니라 Redis 서버가 키를 삭제할 때 생성됩니다.

### 클러스터의 이벤트

Redis 클러스터의 모든 노드는 위에서 설명한 대로 키스페이스 중 자신이 담당하는 부분에 대한 이벤트를 생성합니다. 하지만 클러스터의 일반 Pub/Sub 통신과 달리 이벤트 알림은 모든 노드에 브로드캐스트되지 **않습니다**. 다르게 말하면 키스페이스 이벤트는 노드별로 다릅니다. 즉 클러스터의 모든 키스페이스 이벤트를 받으려면 클라이언트가 각 노드를 구독해야 합니다.

## 함께 보기

하위 키 알림(예: 해시 키의 개별 필드)에 대한 정보는 [하위 키 알림](subkeyspace-notifications.md) 페이지를 참고하세요.

**변경 이력**

- `>= 6.0`: 키 미스 이벤트가 추가되었습니다.
- `>= 7.0`: 이벤트 타입 `new`가 추가되었습니다
