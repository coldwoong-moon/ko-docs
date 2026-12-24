<!-- 원문: https://redis.io/docs/latest/develop/reference/key-specs/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 명령 키 명세

명령 키 명세란 무엇이며 클라이언트에서 어떻게 사용하는지 설명합니다

Redis의 많은 명령은 키 이름을 입력 인수로 받습니다.
[`COMMAND`](https://redis.io/docs/latest/commands/command/)(그리고 [`COMMAND INFO`](https://redis.io/docs/latest/commands/command-info/)) 응답의 아홉 번째 요소는 명령의 키 명세로 구성된 배열입니다.

*키 명세*는 주어진 명령의 인수에서 하나 이상의 키 이름을 추출하는 규칙을 설명합니다.
키 명세는 Redis 7.0 이전까지 사용된 *first key*, *last key*, *step* 방식에 비해 견고하고 유연한 메커니즘을 제공합니다.
이러한 명세가 도입되기 전에 Redis 클라이언트에는 모든 명령에서 키 이름을 추출하는 간단한 프로그래밍 방식의 수단이 없었습니다.

*numkeys* 인수에 의존하는 [`EVAL`](https://redis.io/docs/latest/commands/eval/)과 [`ZUNIONSTORE`](https://redis.io/docs/latest/commands/zunionstore/), 또는 많은 절이 있는 [`SORT`](https://redis.io/docs/latest/commands/sort/) 같은 명령의 경우, 클러스터 인식 Redis 클라이언트는 키 추출 로직을 하드코딩해야 했습니다.
또는 [`COMMAND GETKEYS`](https://redis.io/docs/latest/commands/command-getkeys/)를 사용하여 비슷한 추출 효과를 얻을 수 있지만 지연 시간이 더 깁니다.

Redis 클라이언트가 키 명세를 지원해야 할 의무는 없습니다.
변경되지 않은 [*movablekeys* 플래그](https://redis.io/docs/latest/commands/command/#flags)와 함께 기존의 *first key*, *last key*, *step* 방식을 계속 사용할 수 있습니다.

하지만 키 명세 지원을 구현하는 Redis 클라이언트는 대부분의 키 추출 로직을 통합할 수 있습니다.
클라이언트가 익숙하지 않은 유형의 키 명세를 만나더라도 항상 [`COMMAND GETKEYS`](https://redis.io/docs/latest/commands/command-getkeys/) 명령으로 되돌아갈 수 있습니다.

그렇기는 하지만 대부분의 클러스터 인식 클라이언트는 올바른 명령 라우팅을 수행하는 데 단일 키 이름만 필요하므로, 명령에 익숙하지 않은 명세가 하나 있더라도 클라이언트가 다른 명세를 여전히 사용할 수 있을 수 있습니다.

키 명세는 다음 키를 가진 맵입니다.

1. **begin_search:**: 키 추출의 시작 인덱스입니다.
2. **find_keys:** BS를 기준으로 키를 식별하는 규칙입니다.
3. **notes**: 이 키 명세에 대한 참고 사항입니다(있는 경우).
4. **flags**: 데이터 접근의 유형을 나타냅니다.

## begin_search

명세의 *begin_search* 값은 클라이언트에 추출의 시작점을 알립니다.
값은 맵입니다.
`begin_search`에는 세 가지 유형이 있습니다.

1. **index:** 키 이름 인수가 일정한 인덱스에서 시작합니다.
2. **keyword:** 키 이름이 특정 키워드(토큰) 다음에 시작합니다.
3. **unknown:** 알 수 없는 유형의 명세입니다. 자세한 내용은 [incomplete 플래그 섹션](#incomplete)을 참고하세요.

### index

`begin_search`의 *index* 유형은 입력 키가 일정한 인덱스에 나타남을 나타냅니다.
이는 *spec* 키 아래의 맵이며 단일 키를 가집니다.

1. **index:** 클라이언트가 키 이름 추출을 시작해야 하는 0부터 시작하는 인덱스입니다.

### keyword

`begin_search`의 *keyword* 유형은 리터럴 토큰이 키 이름 인수 앞에 온다는 의미입니다.
이는 *spec* 아래의 맵이며 두 개의 키를 가집니다.

1. **keyword:** 키 이름 인수의 시작을 표시하는 키워드(토큰)입니다.
2. **startfrom:** 클라이언트가 검색을 시작해야 하는 인수 배열의 인덱스입니다.
    이 값은 음수일 수 있으며, 이는 인수 배열의 끝에서 역순으로 검색을 시작해야 한다는 의미입니다.
    예를 들어 *-2*는 끝에서 두 번째 인수부터 역방향으로 검색하라는 의미입니다.

*keyword* 검색 유형의 더 많은 예는 다음과 같습니다.

- [`SET`](https://redis.io/docs/latest/commands/set/)에는 값이 *1*인 *index* 유형의 `begin_search` 명세가 있습니다.
- [`XREAD`](https://redis.io/docs/latest/commands/xread/)에는 *keyword*와 *startfrom*이 각각 *"STREAMS"*와 *1*인 *keyword* 유형의 `begin_search` 명세가 있습니다.
- [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/)에는 값이 *"KEYS"*와 *-2*인 *keyword* 유형의 *start_search* 명세가 있습니다.

## find_keys

키 명세의 `find_keys` 값은 클라이언트에 키 이름 검색을 계속하는 방법을 알려 줍니다.
`find_keys`에는 세 가지 유형이 있습니다.

1. **range:** 키가 특정 인덱스에서, 또는 마지막 인수를 기준으로 멈춥니다.
2. **keynum:** 추가 인수가 입력 키의 수를 지정합니다.
3. **unknown:** 알 수 없는 유형의 명세입니다. 자세한 내용은 [incomplete 플래그 섹션](#incomplete)을 참고하세요.

### range

`find_keys`의 *range* 유형은 *spec* 키 아래의 맵이며 세 개의 키를 가집니다.

1. **lastkey:** `begin_search`를 기준으로 한 마지막 키 인수의 인덱스입니다.
    이 값은 음수일 수 있으며, 그 경우 상대적인 값이 아닙니다.
    예를 들어 *-1*은 마지막 인수까지, *-2*는 마지막에서 하나 앞까지 키를 계속 추출하라는 것을 나타냅니다.
2. **keystep:** 키를 찾은 후 다음 키를 찾기 위해 건너뛰어야 하는 인수의 수입니다.
3. **limit:** *lastkey*의 값이 *-1*이면 *limit*를 사용하여 특정 비율로 검색을 멈춥니다.
    *0*과 *1*은 제한이 없다는 의미입니다.
    *2*는 남은 인수의 절반, 3은 3분의 1을 의미하는 식입니다.

### keynum

`find_keys`의 *keynum* 유형은 *spec* 키 아래의 맵이며 세 개의 키를 가집니다.

- **keynumidx:** `begin_search`를 기준으로 한, 키의 수를 담은 인수의 인덱스입니다.
- **firstkey:** `begin_search`를 기준으로 한 첫 번째 키의 인덱스입니다.
    보통 *keynumidx* 다음 인수이며, 이 경우 값은 1만큼 더 큽니다.
- **keystep:** 키를 찾은 후 다음 키를 찾기 위해 건너뛰어야 하는 인수의 수입니다.

예:

- [`SET`](https://redis.io/docs/latest/commands/set/) 명령의 *range*는 *0*, *1*, *0*입니다.
- [`MSET`](https://redis.io/docs/latest/commands/mset/) 명령의 *range*는 *-1*, *2*, *0*입니다.
- [`XREAD`](https://redis.io/docs/latest/commands/xread/) 명령의 *range*는 *-1*, *1*, *2*입니다.
- [`ZUNION`](https://redis.io/docs/latest/commands/zunion/) 명령에는 값이 *1*인 *index* 유형의 *start_search*와, 값이 *0*, *1*, *1*인 *keynum* 유형의 `find_keys`가 있습니다.

**참고:**
모듈 작성자가 무엇이든 만들어 낼 수 있으므로 이는 완벽한 해결책이 아닙니다.
하지만 이 메커니즘을 사용하면 대다수 명령에서 키 이름 인수를 추출할 수 있습니다.

## notes

해당하는 경우, 분명하지 않은 키 명세 고려 사항에 대한 참고 사항입니다.

## flags

키 명세에는 키에 대한 더 자세한 정보를 제공하는 추가 플래그가 있을 수 있습니다.
이러한 플래그는 아래에 설명된 것처럼 세 그룹으로 나뉩니다.

### 접근 유형 플래그

다음 플래그는 명령이 키의 값이나 메타데이터에 사용하는 접근 유형을 선언합니다.
키의 메타데이터에는 LRU/LFU 카운터, 타입, 카디널리티가 포함됩니다.
이러한 플래그는 클라이언트에 다시 보내는 응답과 관련이 없습니다.

모든 키 명세에는 다음 플래그 중 정확히 하나가 있습니다.

- **RW:** 읽기-쓰기 플래그입니다.
    명령이 키의 값에 저장된 데이터나 메타데이터를 수정합니다.
    이 플래그는 명확하게 삭제, 덮어쓰기, 읽기 전용이 아닌 모든 작업을 표시합니다.
- **RO:** 읽기 전용 플래그입니다.
    명령이 키의 값을 읽기만 합니다(하지만 반드시 반환하는 것은 아닙니다).
- **OW:** 덮어쓰기 플래그입니다.
    명령이 키의 값에 저장된 데이터를 덮어씁니다.
- **RM:** 제거 플래그입니다.
    명령이 키를 삭제합니다.

### 논리적 작업 플래그

다음 플래그는 메타데이터가 아니라, 키의 값으로 저장된 데이터와 TTL(있는 경우)에 대해 수행되는 작업의 유형을 선언합니다.
이러한 플래그는 입력 인수에 따라 명령이 데이터에 실행하는 논리적 작업을 설명합니다.
플래그는 메타데이터(키의 타입, 카디널리티, 존재 여부 등)를 수정하거나 반환하는 것과는 관련이 없습니다.

모든 키 명세에는 다음 플래그가 포함될 수 있습니다.

- **access:** 접근 플래그입니다.
    이 플래그는 명령이 키에 저장된 사용자의 데이터를 반환, 복사하거나 어떤 식으로든 사용함을 나타냅니다.

또한 명세에는 다음 중 정확히 하나가 포함될 수 있습니다.

- **update:** 업데이트 플래그입니다.
    명령이 키의 값에 저장된 데이터를 업데이트합니다.
    새 값은 이전 값에 따라 달라질 수 있습니다.
    이 플래그는 명확하게 삽입이나 삭제가 아닌 모든 작업을 표시합니다.
- **insert:** 삽입 플래그입니다.
    명령이 값에 데이터를 추가하기만 하며, 기존 데이터는 수정되거나 삭제되지 않습니다.
- **delete:** 삭제 플래그입니다.
    명령이 키에 저장된 값에서 데이터를 명시적으로 삭제합니다.

### 기타 플래그

키 명세에는 다음 플래그가 있을 수 있습니다.

- **not_key:** 이 플래그는 지정된 인수가 키가 아님을 나타냅니다.
    이 인수는 Redis 클러스터에서 명령을 할당할 슬롯을 계산할 때 키와 똑같이 취급됩니다.
    다른 모든 목적에서는 이 인수를 키로 간주하면 안 됩니다.
- **incomplete:** 이 플래그는 아래에서 설명합니다.
- **variable_flags:** 이 플래그는 아래에서 설명합니다.

### incomplete

일부 명령은 키를 지정하는 데 특이한 접근 방식을 사용하므로 추출이 어렵습니다.
예를 들어 *AUTH* 절의 인수로 리터럴 문자열 *"KEYS"*를 포함하는 [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/) 호출이 어떻게 될지 생각해 보세요.
키 명세는 목표를 놓치고 잘못된 인덱스에서 추출이 시작될 것입니다.

따라서 키 명세가 불완전하며 모든 키를 추출하지 못할 수 있음을 인정합니다.
하지만 명령이 구문상 올바르다면 불완전한 명세라도 절대 잘못된 키 이름을 산출하지 않는다는 것을 보장합니다.

[`MIGRATE`](https://redis.io/docs/latest/commands/migrate/)의 경우 검색은 끝에서 시작합니다(*startfrom*의 값이 *-1*입니다).
*"KEYS"*라는 이름의 키를 만나면 그 뒤에 오는 키 이름 인수의 부분 집합만 추출합니다.
이것이 [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/)의 키 명세에 *incomplete* 플래그가 있는 이유입니다.

불완전함의 또 다른 사례는 [`SORT`](https://redis.io/docs/latest/commands/sort/) 명령입니다.
여기서 `begin_search`와 `find_keys`는 *unknown* 유형입니다.
클라이언트가 이를 네이티브로 구현하지 않는다면, 인수에서 키 이름을 추출하기 위해 [`COMMAND GETKEYS`](https://redis.io/docs/latest/commands/command-getkeys/) 명령을 호출하는 방식으로 되돌아가야 합니다.
예를 들어 문자열 *"STORE"*가 [`SORT`](https://redis.io/docs/latest/commands/sort/)의 키워드(토큰)이면서 유효한 리터럴 인수이기도 하기 때문에 어려움이 생깁니다.

**참고:**
*incomplete* 키 명세가 있는 명령은 [`SORT`](https://redis.io/docs/latest/commands/sort/)와 [`MIGRATE`](https://redis.io/docs/latest/commands/migrate/)뿐입니다.
앞으로 이러한 명령이 추가될 것으로 예상하지 않습니다.

### variable_flags

일부 명령에서는 같은 키 이름 인수에 대한 플래그가 다른 인수에 따라 달라질 수 있습니다.
예를 들어 [`SET`](https://redis.io/docs/latest/commands/set/) 명령과 선택적 *GET* 인수를 생각해 보세요.
*GET* 인수가 없으면 [`SET`](https://redis.io/docs/latest/commands/set/)은 쓰기 전용이지만, 이 인수가 있으면 읽기 및 쓰기 명령이 됩니다.
이 플래그가 있으면 키 명세 플래그가 가능한 모든 옵션을 포함하지만, 실제로 적용되는 플래그는 다른 인수에 따라 달라진다는 의미입니다.

## 예제

### SET 키 명세

```
  1) 1) "flags"
     2) 1) RW
        2) access
        3) update
     3) "begin_search"
     4) 1) "type"
        2) "index"
        3) "spec"
        4) 1) "index"
           2) (integer) 1
     5) "find_keys"
     6) 1) "type"
        2) "range"
        3) "spec"
        4) 1) "lastkey"
           2) (integer) 0
           3) "keystep"
           4) (integer) 1
           5) "limit"
           6) (integer) 0
```

### ZUNION 키 명세

```
  1) 1) "flags"
     2) 1) RO
        2) access
     3) "begin_search"
     4) 1) "type"
        2) "index"
        3) "spec"
        4) 1) "index"
           2) (integer) 1
     5) "find_keys"
     6) 1) "type"
        2) "keynum"
        3) "spec"
        4) 1) "keynumidx"
           2) (integer) 0
           3) "firstkey"
           4) (integer) 1
           5) "keystep"
           6) (integer) 1
```
