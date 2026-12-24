<!-- 원문: https://redis.io/docs/latest/develop/using-commands/keyspace/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 키와 값

Redis에서 키 관리하기: 키 만료, 스캔, 키 공간 변경과 쿼리

Redis 데이터베이스에 저장하는 모든 데이터 객체에는 고유한 *키*가 있습니다. 키는 해당 객체를 가져오거나 데이터를 수정하기 위해 Redis 명령에 전달하는 문자열입니다. 특정 키와 연결된 데이터 객체를 *값*이라고 하며, 이 둘을 합쳐 *키-값 쌍*이라고 합니다.

## 키의 내용

키는 일반적으로 데이터 모델 안에서 의미가 있는 텍스트 이름입니다. 프로그래밍 언어의 변수 이름과 달리 Redis 키의 형식에는 제한이 거의 없으므로, 공백이나 구두점 문자가 있는 키도 대체로 괜찮습니다(예: "1st Attempt", "% of price in $"). 데이터베이스 안에서 Redis는 키의 네임스페이스나 다른 범주를 지원하지 않으므로 이름 충돌을 피하도록 주의해야 합니다(예외는 [논리적 데이터베이스](#logical-databases) 참고). 하지만 콜론 ":" 문자를 사용하여 키를 여러 부분으로 나누는 관례가 있습니다(예: "person:1", "person:2", "office:London", "office:NewYork:1"). 이를 키를 범주로 모으는 간단한 방법으로 사용할 수 있습니다.

키는 보통 텍스트이지만 Redis는 실제로 *바이너리 안전* 키를 구현하므로 JPEG 파일이나 앱의 구조체 값처럼 어떤 바이트 시퀀스든 유효한 키로 사용할 수 있습니다. 빈 문자열도 Redis에서 유효한 키입니다.

키에 대해 염두에 둘 점이 몇 가지 더 있습니다.

- 매우 긴 키는 좋지 않습니다. 예를 들어 1024바이트짜리 키는 메모리 면에서뿐 아니라, 데이터셋에서 키를 조회할 때 비용이 큰 키 비교가 여러 번 필요할 수 있으므로 좋지 않습니다. 큰 값이 존재하는지 확인하는 것이 목적이라 하더라도, 특히 메모리와 대역폭 관점에서 (예를 들어 SHA1로) 해시하는 것이 더 좋습니다.
- 매우 짧은 키도 좋지 않은 경우가 많습니다. "user:1000:followers"라고 쓸 수 있는데 키를 "u1000flw"로 쓰는 것은 별 의미가 없습니다. 전자가 더 읽기 쉽고, 추가되는 공간은 키 객체 자체와 값 객체가 사용하는 공간에 비해 미미합니다. 짧은 키가 메모리를 조금 덜 사용하는 것은 분명하지만 적절한 균형을 찾아야 합니다.
- 스키마를 일관되게 지키세요. 예를 들어 "user:1000"처럼 "object-type:id"가 좋습니다. 여러 단어로 된 필드에는 "comment:4321:reply.to"나 "comment:4321:reply-to"처럼 점이나 대시를 자주 사용합니다.
- 허용되는 최대 키 크기는 512MB입니다.

### 해시 태그 {#hashtags}

Redis는 [해싱](https://en.wikipedia.org/wiki/Hash_table)을 사용하여 키와 연결된 값을 매우 효율적으로 가져옵니다. 해싱은 키의 원시 바이트 값을 결합하여 정수 *인덱스* 번호를 만드는 과정입니다. 그런 다음 인덱스를 사용하여 키의 값이 저장된 *해시 슬롯*을 찾습니다.

보통 해시 인덱스를 계산할 때 전체 키를 사용하지만, 키의 일부만 해시해야 하는 상황이 있습니다. 중괄호 쌍 `{...}`을 사용하여 *해시 태그*를 만들어 해시할 키의 부분을 선택할 수 있습니다. 예를 들어 키 `person:1`과 `person:2`는 서로 다른 해시 인덱스를 만들지만, `{person}:1`과 `{person}:2`는 중괄호 안의 `person` 해시 태그 부분만 해시 계산에 사용되므로 같은 인덱스를 만듭니다.

해시 태그의 흔한 용도는 *클러스터링된* 데이터베이스에서 [다중 키 연산](https://redis.io/docs/latest/operate/rs/databases/durability-ha/clustering/)을 가능하게 하는 것입니다(자세한 내용은 [데이터베이스 클러스터링](https://redis.io/docs/latest/operate/rs/databases/durability-ha/clustering/#multikey-operations) 참고). Redis는 모든 키가 같은 해시 인덱스를 만들지 않는 한 클러스터링된 데이터베이스에서 대부분의 다중 키 연산을 허용하지 않습니다. 예를 들어 [SINTER](https://redis.io/docs/latest/commands/sinter/) 명령은 서로 다른 두 [집합](../data-types/sets.md) 값의 [교집합](https://en.wikipedia.org/wiki/Intersection_(set_theory))을 찾습니다. 따라서 다음 명령은

```bash
SINTER group:1 group:2
```

클러스터링된 데이터베이스에서 동작하지 않지만

```bash
SINTER {group}:1 {group}:2
```

위 명령은 해시 태그가 두 키의 해시 인덱스를 같게 보장하므로 동작합니다.

키가 어떤 해시 슬롯에 매핑되는지 확인하려면 클러스터가 활성화된 서버에서 [`CLUSTER KEYSLOT`](https://redis.io/docs/latest/commands/cluster-keyslot/)을 실행합니다.

```
> CLUSTER KEYSLOT {person}:1
(integer) 1838
> CLUSTER KEYSLOT {person}:2
(integer) 1838
> CLUSTER KEYSLOT person:1
(integer) 1603
```

[다중 키 연산](multi-key-operations.md) 페이지에 키가 같은 슬롯에 있어야 하는 명령이 나열되어 있습니다.

해시 태그는 특정한 경우에 유용하지만 일반적으로 습관처럼 사용해서는 안 된다는 점에 유의하세요. 너무 많은 키가 같은 해시 슬롯에 매핑되면 결국 데이터베이스의 성능이 나빠집니다. 해시 태그를 사용하는 방법에 대한 자세한 내용은 [데이터베이스 클러스터링](https://redis.io/docs/latest/operate/rs/databases/durability-ha/clustering/)을 참고하세요.

## 값

키에 저장된 값은 [문자열](../data-types/strings/index.md), [해시](../data-types/hashes.md), [리스트](../data-types/lists.md), [집합](../data-types/sets.md), [정렬 집합](../data-types/sorted-sets.md), [스트림](../data-types/streams/index.md) 같은 Redis [데이터 타입](../data-types/index.md) 중 무엇이든 될 수 있습니다. 각 키는 한 가지 타입의 값 하나를 담으며, 그 타입의 명령을 사용하여 값을 읽고 변경합니다. 다른 타입을 담은 키에 명령을 실행하면 Redis는 `WRONGTYPE` 오류를 반환합니다. 키가 무엇을 담고 있는지 확인하려면 [`TYPE`](https://redis.io/docs/latest/commands/type/)을 사용합니다.

```
> rpush mylist a b c
(integer) 3
> get mylist
(error) WRONGTYPE Operation against a key holding the wrong kind of value
```

[`SET`](https://redis.io/docs/latest/commands/set/)은 예외입니다. 키가 이전에 어떤 타입을 담고 있었든 덮어씁니다.

리스트, 집합, 정렬 집합, 해시에 첫 번째 요소를 추가하면 Redis가 키를 만들고, 마지막 요소를 제거하면 키를 삭제합니다. 빈 모음을 먼저 만들 필요는 전혀 없습니다.

값에는 타입에 따라 크기 제한이 있습니다.

- 문자열은 최대 512MB입니다.
- 리스트, 집합, 해시는 최대 2^32 - 1(4,294,967,295)개의 요소를 담을 수 있습니다.

자세한 내용은 각 데이터 타입의 페이지를 참고하세요.

## 키 공간 변경하고 쿼리하기

특정 타입에 정의되지 않았지만 키 공간과 상호작용하는 데 유용하여 모든 타입의 키에 사용할 수 있는 명령이 있습니다.

예를 들어 [`EXISTS`](https://redis.io/docs/latest/commands/exists/) 명령은 주어진 키가 데이터베이스에 있는지 여부를 1 또는 0으로 반환하고, [`DEL`](https://redis.io/docs/latest/commands/del/) 명령은 값이 무엇이든 키와 연결된 값을 삭제합니다.

```
> set mykey hello
OK
> exists mykey
(integer) 1
> del mykey
(integer) 1
> exists mykey
(integer) 0
```

예제에서 [`DEL`](https://redis.io/docs/latest/commands/del/) 자체도 키가 제거되었는지(있었는지) 아닌지(그 이름의 키가 없었는지)에 따라 1 또는 0을 반환하는 것을 볼 수 있습니다.

키 공간과 관련된 명령은 많지만, 위의 두 명령과 지정한 키에 저장된 값의 종류를 반환하는 [`TYPE`](https://redis.io/docs/latest/commands/type/) 명령이 핵심입니다.

```
> set mykey x
OK
> type mykey
string
> del mykey
(integer) 1
> type mykey
none
```

모든 타입의 키에 동작하는 다른 명령은 다음과 같습니다.

| 작업 | 명령 |
| --- | --- |
| 키 이름 바꾸기 | [`RENAME`](https://redis.io/docs/latest/commands/rename/)은 대상 키를 덮어씁니다. [`RENAMENX`](https://redis.io/docs/latest/commands/renamenx/)는 새 이름이 없을 때만 이름을 바꿉니다. |
| 키 복사하기 | [`COPY`](https://redis.io/docs/latest/commands/copy/)는 값을 새 키로 복사하며, 선택적으로 다른 데이터베이스에 복사할 수 있습니다. |
| 블로킹 없이 키 삭제하기 | [`UNLINK`](https://redis.io/docs/latest/commands/unlink/)는 키를 즉시 제거하지만 메모리는 백그라운드에서 해제하므로 큰 값에는 [`DEL`](https://redis.io/docs/latest/commands/del/)보다 좋습니다. |
| 키 고르기 | [`RANDOMKEY`](https://redis.io/docs/latest/commands/randomkey/)는 현재 데이터베이스에서 임의의 키 이름을 반환합니다. |
| 키 수 세기 | [`DBSIZE`](https://redis.io/docs/latest/commands/dbsize/)는 현재 데이터베이스의 키 수를 반환합니다. |
| 키 살펴보기 | [`MEMORY USAGE`](https://redis.io/docs/latest/commands/memory-usage/)는 키와 값이 사용하는 바이트 수를 추정합니다. [`OBJECT ENCODING`](https://redis.io/docs/latest/commands/object-encoding/)은 Redis가 값을 내부적으로 저장하는 방식을 보여 줍니다. |
| 키가 얼마나 최근에 사용되었는지 확인하기 | [`OBJECT IDLETIME`](https://redis.io/docs/latest/commands/object-idletime/)과 [`OBJECT FREQ`](https://redis.io/docs/latest/commands/object-freq/)는 [제거 정책](../reference/eviction/index.md)에 따라 접근 정보를 보고합니다. [`TOUCH`](https://redis.io/docs/latest/commands/touch/)는 키의 마지막 접근 시간을 업데이트합니다. |
| 키 내보내고 가져오기 | [`DUMP`](https://redis.io/docs/latest/commands/dump/)는 값을 직렬화하고 [`RESTORE`](https://redis.io/docs/latest/commands/restore/)는 예를 들어 다른 서버에서 값을 다시 만듭니다. |

클러스터링된 데이터베이스에서 `RENAME`과 `COPY` 같은 명령은 두 키가 모두 같은 해시 슬롯에 있어야 합니다. 이렇게 하려면 [해시 태그](#hashtags)를 사용하세요.

## 논리적 데이터베이스 {#logical-databases}

Redis 서버에는 번호가 매겨진 데이터베이스가 여러 개 있을 수 있습니다. 새 연결은 데이터베이스 0을 사용합니다. 서로 다른 데이터베이스의 키는 독립적이므로 같은 키 이름이 각각에 존재할 수 있습니다.

- [`SELECT`](https://redis.io/docs/latest/commands/select/)는 현재 연결의 데이터베이스를 전환합니다.
- [`MOVE`](https://redis.io/docs/latest/commands/move/)는 키를 다른 데이터베이스로 옮기고, `DB` 옵션이 있는 [`COPY`](https://redis.io/docs/latest/commands/copy/)는 키를 복사합니다.
- [`SWAPDB`](https://redis.io/docs/latest/commands/swapdb/)는 두 데이터베이스의 내용을 맞바꿉니다.
- [`FLUSHDB`](https://redis.io/docs/latest/commands/flushdb/)는 현재 데이터베이스의 모든 키를 삭제합니다.

데이터베이스는 한 애플리케이션 안에서 키를 구분하는 데 사용하세요. 같은 서버에서 관련 없는 애플리케이션을 실행하는 데 사용하지 마세요. Redis Cluster는 데이터베이스 0만 지원하고 Redis Software는 여러 데이터베이스를 지원하지 않으므로, `app1:user:1000` 같은 키 이름 접두사가 키를 그룹화하는 이식성 있는 방법입니다.

## 키 만료 {#key-expiration}

더 나아가기 전에, 저장하는 값의 타입과 관계없이 동작하는 중요한 Redis 기능인 키 만료를 살펴봐야 합니다. 키 만료를 사용하면 "TTL(time to live)"이라고도 하는 키의 타임아웃을 설정할 수 있습니다. TTL이 지나면 키는 자동으로 제거됩니다.

키 만료에 대한 몇 가지 중요한 사항은 다음과 같습니다.

- 초 또는 밀리초 정밀도로 설정할 수 있습니다.
- 하지만 만료 시간의 해상도는 항상 1밀리초입니다.
- 만료에 대한 정보는 복제되고 디스크에 영속화되며, Redis 서버가 중지되어 있는 동안에도 시간은 사실상 흘러갑니다(즉 Redis는 키가 만료될 날짜를 저장합니다).

키의 만료를 설정하려면 [`EXPIRE`](https://redis.io/docs/latest/commands/expire/) 명령을 사용합니다.

```
> set key some-value
OK
> expire key 5
(integer) 1
> get key (immediately)
"some-value"
> get key (after some time)
(nil)
```

두 번째 [`GET`](https://redis.io/docs/latest/commands/get/) 호출이 5초 넘게 지연되었으므로 두 호출 사이에 키가 사라졌습니다. 위 예제에서는 [`EXPIRE`](https://redis.io/docs/latest/commands/expire/)를 사용하여 만료를 설정했습니다([`PERSIST`](https://redis.io/docs/latest/commands/persist/)를 사용하여 만료를 제거하고 키를 영구히 유지할 수 있듯이, 이미 만료가 있는 키에 다른 만료를 설정하는 데도 사용할 수 있습니다). 하지만 다른 Redis 명령을 사용하여 만료가 있는 키를 만들 수도 있습니다. 예를 들어 [`SET`](https://redis.io/docs/latest/commands/set/) 옵션을 사용합니다.

```
> set key 100 ex 10
OK
> ttl key
(integer) 9
```

위 예제는 문자열 값이 `100`이고 만료가 10초인 키를 설정합니다. 그 후 [`TTL`](https://redis.io/docs/latest/commands/ttl/) 명령을 호출하여 키의 남은 TTL을 확인합니다.

밀리초 단위로 만료를 설정하고 확인하려면 [`PEXPIRE`](https://redis.io/docs/latest/commands/pexpire/)와 [`PTTL`](https://redis.io/docs/latest/commands/pttl/) 명령, 그리고 [`SET`](https://redis.io/docs/latest/commands/set/) 옵션의 전체 목록을 확인하세요.

### 만료 명령

| 작업 | 명령 |
| --- | --- |
| 현재를 기준으로 타임아웃 설정하기 | [`EXPIRE`](https://redis.io/docs/latest/commands/expire/)(초)와 [`PEXPIRE`](https://redis.io/docs/latest/commands/pexpire/)(밀리초). `NX`, `XX`, `GT`, `LT` 옵션은 키의 현재 만료에 따라 변경을 조건부로 만듭니다. |
| 절대 만료 시각 설정하기 | [`EXPIREAT`](https://redis.io/docs/latest/commands/expireat/)와 [`PEXPIREAT`](https://redis.io/docs/latest/commands/pexpireat/)는 Unix 타임스탬프를 받습니다. |
| 쓰면서 타임아웃 설정하기 | `EX`, `PX`, `EXAT`, `PXAT`가 있는 [`SET`](https://redis.io/docs/latest/commands/set/). [`GETEX`](https://redis.io/docs/latest/commands/getex/)는 문자열을 읽고 만료를 설정합니다. |
| 남은 시간 확인하기 | [`TTL`](https://redis.io/docs/latest/commands/ttl/)과 [`PTTL`](https://redis.io/docs/latest/commands/pttl/)은 키에 만료가 없으면 -1을, 키가 없으면 -2를 반환합니다. [`EXPIRETIME`](https://redis.io/docs/latest/commands/expiretime/)과 [`PEXPIRETIME`](https://redis.io/docs/latest/commands/pexpiretime/)은 절대 만료 시각을 반환합니다. |
| 타임아웃 제거하기 | [`PERSIST`](https://redis.io/docs/latest/commands/persist/)는 키를 영구적으로 만듭니다. |

[`SET`](https://redis.io/docs/latest/commands/set/)과 [`DEL`](https://redis.io/docs/latest/commands/del/)처럼 키를 덮어쓰는 명령은 만료도 지웁니다. 기존 만료를 유지하려면 `SET`에 `KEEPTTL`을 전달하세요. [`INCR`](https://redis.io/docs/latest/commands/incr/), [`LPUSH`](https://redis.io/docs/latest/commands/lpush/), [`HSET`](https://redis.io/docs/latest/commands/hset/)처럼 값을 교체하지 않고 변경하는 명령은 만료를 그대로 둡니다.

전체 키 대신 해시의 개별 필드를 만료시키려면 [`HEXPIRE`](https://redis.io/docs/latest/commands/hexpire/)를 참고하세요.

### Redis가 키를 만료시키는 방식

Redis는 두 가지 방식으로 만료된 키를 제거합니다.

- **수동적**: 명령이 만료된 키에 접근하면 Redis는 키를 삭제하고 없는 것으로 처리합니다.
- **능동적**: Redis는 만료가 있는 키를 주기적으로 표본 추출하여 만료된 키를 삭제하므로, 아무도 읽지 않는 키도 사라집니다.

따라서 만료된 키는 타임아웃 후 잠시 메모리에 남아 있을 수 있지만 읽히는 일은 없습니다. Redis는 만료를 절대 Unix 타임스탬프로 저장하고 RDB와 AOF 파일에 저장하므로 서버가 중지되어 있는 동안에도 시간은 계속 흘러갑니다. 복제본은 스스로 키를 만료시키지 않습니다. 키가 만료되면 프라이머리가 복제본에 [`DEL`](https://redis.io/docs/latest/commands/del/) 명령을 보냅니다. 복제본이 프라이머리로 승격되면 스스로 키를 만료시키기 시작합니다. 자세한 내용은 [`EXPIRE`](https://redis.io/docs/latest/commands/expire/#appendix-redis-expires) 명령 페이지를 참고하세요.

키가 만료되거나 변경될 때 반응하려면 [키스페이스 알림](../pubsub/keyspace-notifications.md)을 참고하세요.

### 만료와 제거

만료와 제거(eviction)는 다릅니다. 만료는 TTL을 지정한 키를 그 시간이 지났을 때 삭제합니다. [제거](../reference/eviction/index.md)는 메모리 사용량이 `maxmemory` 한도에 도달했을 때 `maxmemory-policy` 설정에 따라 서버가 선택한 키를 삭제합니다. 정책에 따라 제거는 모든 키를 대상으로 하거나 만료가 있는 키만 대상으로 할 수 있습니다.

## 키스페이스 탐색하기

### Scan

Redis 데이터베이스의 키를 효율적인 방식으로 점진적으로 반복하려면 [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령을 사용할 수 있습니다.

[`SCAN`](https://redis.io/docs/latest/commands/scan/)은 호출마다 적은 수의 요소만 반환하는 점진적 반복이 가능하므로, 큰 키 모음이나 요소 모음에 대해 호출하면 서버를 오랫동안(심지어 몇 초 동안) 블로킹할 수 있는 [`KEYS`](https://redis.io/docs/latest/commands/keys/)나 [`SMEMBERS`](https://redis.io/docs/latest/commands/smembers/) 같은 명령의 단점 없이 프로덕션에서 사용할 수 있습니다.

하지만 [`SMEMBERS`](https://redis.io/docs/latest/commands/smembers/) 같은 블로킹 명령은 주어진 순간에 집합에 속한 모든 요소를 제공할 수 있는 반면, [`SCAN`](https://redis.io/docs/latest/commands/scan/) 계열 명령은 점진적으로 반복하는 모음이 반복 과정 중에 변경될 수 있으므로 반환되는 요소에 대해 제한적인 보장만 제공합니다.

`MATCH` 옵션(glob 방식 패턴, [Keys](#keys)에서 설명)과 `TYPE` 옵션으로 `SCAN`이 반환하는 키를 필터링할 수 있습니다. `COUNT` 옵션은 Redis가 호출마다 수행하는 작업량을 설정합니다. 예를 들어 이름이 `user:`로 시작하는 해시를 찾으려면 다음과 같이 합니다.

```
> SCAN 0 MATCH user:* COUNT 100 TYPE hash
```

커서 `0`으로 시작하여 커서가 다시 `0`이 될 때까지 이전 응답의 커서로 `SCAN`을 계속 호출합니다. 반복이 끝나지 않았더라도 호출이 키를 반환하지 않을 수 있고 `SCAN`이 같은 키를 두 번 이상 반환할 수도 있으므로 코드에서 두 경우를 모두 처리해야 합니다. 자세한 내용은 [`SCAN`](https://redis.io/docs/latest/commands/scan/)을 참고하세요.

### Keys

키스페이스를 반복하는 또 다른 방법은 [`KEYS`](https://redis.io/docs/latest/commands/keys/) 명령을 사용하는 것입니다. 하지만 [`KEYS`](https://redis.io/docs/latest/commands/keys/)는 모든 키가 반환될 때까지 Redis 서버를 블로킹하므로 주의해서 사용해야 합니다.

**경고**: [`KEYS`](https://redis.io/docs/latest/commands/keys/)는 프로덕션 환경에서 극도로 주의해서만 사용해야 하는 명령으로 생각하세요.

[`KEYS`](https://redis.io/docs/latest/commands/keys/)는 큰 데이터베이스에서 실행하면 성능을 망칠 수 있습니다. 이 명령은 디버깅과 키스페이스 레이아웃 변경 같은 특수 작업을 위한 것입니다. 일반 애플리케이션 코드에서 [`KEYS`](https://redis.io/docs/latest/commands/keys/)를 사용하지 마세요. 키스페이스의 일부에서 키를 찾는 방법을 찾고 있다면 [`SCAN`](https://redis.io/docs/latest/commands/scan/)이나 [집합](../data-types/sets.md)을 사용하는 것을 고려하세요.

[tdts]: ../data-types/index.md#sets

지원되는 glob 방식 패턴은 다음과 같습니다.

- `h?llo`는 `hello`, `hallo`, `hxllo`와 일치합니다
- `h*llo`는 `hllo`와 `heeeello`와 일치합니다
- `h[ae]llo`는 `hello`와 `hallo,`와 일치하지만 `hillo`와는 일치하지 않습니다
- `h[^e]llo`는 `hallo`, `hbllo` 등과 일치하지만 `hello`와는 일치하지 않습니다
- `h[a-b]llo`는 `hallo`와 `hbllo`와 일치합니다

특수 문자를 문자 그대로 일치시키려면 `\`로 이스케이프합니다.
