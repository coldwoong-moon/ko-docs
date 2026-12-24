<!-- 원문: https://redis.io/docs/latest/develop/programmability/functions-intro/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 함수

Redis 7 이상에서 스크립팅하기

Redis 함수는 서버에서 실행할 코드를 관리하기 위한 API입니다. Redis 7에서 사용할 수 있게 된 이 기능은 이전 버전의 Redis에서 사용하던 [EVAL](eval-intro.md)을 대체합니다.

## 서막(또는 Eval 스크립트의 문제는 무엇인가요?)

이전 버전의 Redis에서는 서버에서 실행할 Lua 스크립트를 보낼 수 있는 [`EVAL`](https://redis.io/docs/latest/commands/eval/) 명령을 통해서만 스크립팅을 사용할 수 있었습니다.
[Eval 스크립트](eval-intro.md)의 핵심 사용 사례는 애플리케이션 로직의 일부를 Redis 내부에서 효율적이고 원자적으로 실행하는 것입니다.
이러한 스크립트는 여러 키에 걸쳐 조건부 업데이트를 수행할 수 있으며, 여러 다른 데이터 타입을 결합할 수도 있습니다.

[`EVAL`](https://redis.io/docs/latest/commands/eval/)을 사용하려면 애플리케이션이 매번 실행할 전체 스크립트를 보내야 합니다.
이는 네트워크 및 스크립트 컴파일 오버헤드를 일으키므로, Redis는 [`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/) 명령 형태의 최적화를 제공합니다. 먼저 [`SCRIPT LOAD`](https://redis.io/docs/latest/commands/script-load/)를 호출하여 스크립트의 SHA1을 얻으면, 애플리케이션은 이후 다이제스트만으로 스크립트를 반복해서 호출할 수 있습니다.

설계상 Redis는 로드된 스크립트를 캐싱하기만 합니다.
즉, [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/)를 호출한 후, 서버를 다시 시작한 후, 복제본으로 장애 조치할 때 등 스크립트 캐시는 언제든지 손실될 수 있습니다.
스크립트가 없으면 실행 중에 다시 로드하는 것은 애플리케이션의 책임입니다.
기본 가정은 스크립트가 애플리케이션의 일부이며 Redis 서버가 유지 관리하지 않는다는 것입니다.

이 접근 방식은 많은 가벼운 스크립팅 사용 사례에 적합하지만, 애플리케이션이 복잡해지고 스크립팅에 더 많이 의존하게 되면 다음과 같은 여러 어려움이 생깁니다.

1. 모든 클라이언트 애플리케이션 인스턴스가 모든 스크립트의 사본을 유지해야 합니다. 즉, 스크립트 업데이트를 애플리케이션의 모든 인스턴스에 적용하는 메커니즘이 있어야 합니다.
1. [트랜잭션](../using-commands/transactions.md)의 컨텍스트 안에서 캐싱된 스크립트를 호출하면 스크립트가 없어서 트랜잭션이 실패할 확률이 높아집니다. 실패할 가능성이 높으므로 캐싱된 스크립트를 워크플로의 구성 요소로 사용하는 것이 덜 매력적입니다.
1. SHA1 다이제스트는 의미가 없으므로 시스템 디버깅이 매우 어렵습니다(예: [`MONITOR`](https://redis.io/docs/latest/commands/monitor/) 세션에서).
1. 단순하게 사용하면 [`EVAL`](https://redis.io/docs/latest/commands/eval/)은 클라이언트 애플리케이션이 [`KEYS` 및 `ARGV` Lua API](lua-api.md#runtime-globals)를 책임감 있게 사용하는 대신 스크립트를 그대로 렌더링하는 안티패턴을 조장합니다.
1. 스크립트는 일시적이므로 다른 스크립트를 호출할 수 없습니다. 따라서 클라이언트 쪽 전처리(첫 번째 항목 참고) 없이는 스크립트 간에 코드를 공유하고 재사용하는 것이 거의 불가능합니다.

이미 자리 잡고 사랑받는 일시적 스크립트에 호환성을 깨는 변경을 가하지 않으면서 이러한 요구를 해결하기 위해, Redis v7.0에서는 Redis 함수를 도입했습니다.

## Redis 함수란 무엇인가요?

Redis 함수는 일시적 스크립팅에서 한 단계 진화한 것입니다.

함수는 스크립트와 같은 핵심 기능을 제공하지만 데이터베이스의 일급 소프트웨어 아티팩트입니다.
Redis는 함수를 데이터베이스의 필수적인 부분으로 관리하고 데이터 영속성과 복제를 통해 가용성을 보장합니다.
함수는 데이터베이스의 일부이므로 사용하기 전에 선언되며, 애플리케이션이 실행 중에 함수를 로드할 필요가 없고 트랜잭션이 중단될 위험도 없습니다.
함수를 사용하는 애플리케이션은 데이터베이스에 포함된 스크립트 로직이 아니라 함수의 API에만 의존합니다.

일시적 스크립트는 애플리케이션 도메인의 일부로 간주되지만, 함수는 사용자가 제공한 로직으로 데이터베이스 서버 자체를 확장합니다.
함수는 모듈과 비슷하게 핵심 Redis 명령으로 구성된 더 풍부한 API를 노출하는 데 사용할 수 있으며, 한 번 개발하고 시작할 때 로드하여 여러 애플리케이션/클라이언트에서 반복해서 사용할 수 있습니다.
모든 함수에는 사용자가 정의한 고유한 이름이 있으므로 호출하고 실행을 추적하기가 훨씬 쉽습니다.

Redis 함수의 설계는 함수를 작성하는 데 사용하는 프로그래밍 언어와 서버의 함수 관리를 구분하려고도 합니다.
Redis가 현재 내장 실행 엔진으로 지원하는 유일한 언어 인터프리터인 Lua는 간단하고 배우기 쉽도록 만들어졌습니다.
그러나 언어로 Lua를 선택한 것은 여전히 많은 Redis 사용자에게 어려움을 줍니다.

Redis 함수 기능은 구현 언어에 대해 어떤 가정도 하지 않습니다.
함수 정의의 일부인 실행 엔진이 함수의 실행을 처리합니다.
엔진은 여러 규칙(예: 실행 중인 함수를 종료하는 기능)을 준수하는 한 이론적으로 어떤 언어의 함수든 실행할 수 있습니다.

위에서 언급했듯이 현재 Redis에는 단일 내장 [Lua 5.1](lua-api.md) 엔진이 함께 제공됩니다.
향후 추가 엔진을 지원할 계획이 있습니다.
Redis 함수는 일시적 스크립트에서 사용할 수 있는 Lua의 모든 기능을 사용할 수 있으며, 유일한 예외는 [Redis Lua 스크립트 디버거](lua-debugging.md)입니다.

함수는 코드 공유를 가능하게 하여 개발도 단순화합니다.
모든 함수는 단일 라이브러리에 속하며, 주어진 라이브러리는 여러 함수로 구성될 수 있습니다.
라이브러리의 내용은 변경할 수 없으며, 함수를 선택적으로 업데이트하는 것은 허용되지 않습니다.
대신 라이브러리는 모든 함수와 함께 한 번의 작업으로 전체가 업데이트됩니다.
이를 통해 같은 라이브러리 안의 다른 함수에서 함수를 호출하거나, 언어 네이티브 인수도 받을 수 있는 라이브러리 내부 메서드의 공통 코드를 사용하여 함수 간에 코드를 공유할 수 있습니다.

함수는 위에서 언급한 것처럼 논리적 스키마를 통해 데이터 엔터티에 대한 일관된 뷰를 유지하는 사용 사례를 더 잘 지원하기 위한 것입니다.
따라서 함수는 데이터 자체와 함께 저장됩니다.
함수는 AOF 파일에도 영속화되고 마스터에서 복제본으로 복제되므로, 데이터 자체만큼 내구성이 있습니다.
Redis를 일시적 캐시로 사용하는 경우 함수의 내구성을 높이려면 추가 메커니즘(아래에서 설명)이 필요합니다.

Redis의 다른 모든 작업과 마찬가지로 함수의 실행은 원자적입니다.
함수의 실행은 [트랜잭션](../using-commands/transactions.md)의 의미 체계와 비슷하게 전체 시간 동안 모든 서버 활동을 차단합니다.
이러한 의미 체계는 스크립트의 모든 효과가 아직 일어나지 않았거나 이미 일어났음을 의미합니다.
실행되는 함수의 블로킹 의미 체계는 항상 연결된 모든 클라이언트에 적용됩니다.
함수를 실행하면 Redis 서버가 차단되므로 함수는 빠르게 실행을 마치도록 되어 있으며, 따라서 오래 실행되는 함수를 사용하지 않아야 합니다.

## 라이브러리와 함수 로드하기

몇 가지 구체적인 예제와 Lua 스니펫을 통해 Redis 함수를 살펴보겠습니다.

이 시점에서 Lua 전반, 특히 Redis의 Lua에 익숙하지 않다면, 언어를 더 잘 이해하기 위해 [Eval 스크립트 소개](eval-intro.md)와 [Lua API](lua-api.md) 페이지의 예제를 살펴보는 것이 도움이 될 수 있습니다.

모든 Redis 함수는 Redis에 로드된 단일 라이브러리에 속합니다.
데이터베이스에 라이브러리를 로드하는 것은 [`FUNCTION LOAD`](https://redis.io/docs/latest/commands/function-load/) 명령으로 수행합니다.
이 명령은 라이브러리 페이로드를 입력으로 받으며, 라이브러리 페이로드는 라이브러리에 대한 메타데이터(사용할 엔진과 라이브러리 이름 등)를 제공하는 셔뱅 문으로 시작해야 합니다.
셔뱅 형식은 다음과 같습니다.

```
#!<engine name> name=<library name>
```

빈 라이브러리를 로드해 보겠습니다.

```
redis> FUNCTION LOAD "#!lua name=mylib\n"
(error) ERR No functions registered
```

로드된 라이브러리에 함수가 없으므로 오류가 예상됩니다. 모든 라이브러리가 성공적으로 로드되려면 등록된 함수가 최소 하나 있어야 합니다.
등록된 함수는 이름이 있으며 라이브러리의 진입점 역할을 합니다.
대상 실행 엔진이 [`FUNCTION LOAD`](https://redis.io/docs/latest/commands/function-load/) 명령을 처리할 때 라이브러리의 함수를 등록합니다.

Lua 엔진은 라이브러리 소스 코드를 로드할 때 컴파일하고 평가하며, `redis.register_function()` API를 호출하여 함수가 등록될 것으로 예상합니다.

다음 스니펫은 문자열 응답을 반환하는 _knockknock_ 이라는 단일 함수를 등록하는 간단한 라이브러리를 보여 줍니다.

```lua
#!lua name=mylib
redis.register_function(
  'knockknock',
  function() return 'Who\'s there?' end
)
```

위 예제에서는 Lua의 `redis.register_function()` API에 함수에 대한 두 가지 인수, 즉 등록된 이름과 콜백을 제공합니다.

라이브러리를 로드하고 [`FCALL`](https://redis.io/docs/latest/commands/fcall/)을 사용하여 등록된 함수를 호출할 수 있습니다.

```
redis> FUNCTION LOAD "#!lua name=mylib\nredis.register_function('knockknock', function() return 'Who\\'s there?' end)"
mylib
redis> FCALL knockknock 0
"Who's there?"
```

[`FUNCTION LOAD`](https://redis.io/docs/latest/commands/function-load/) 명령은 로드된 라이브러리의 이름을 반환하며, 이 이름은 나중에 [`FUNCTION LIST`](https://redis.io/docs/latest/commands/function-list/)와 [`FUNCTION DELETE`](https://redis.io/docs/latest/commands/function-delete/)에서 사용할 수 있다는 점에 유의하세요.

[`FCALL`](https://redis.io/docs/latest/commands/fcall/)에 함수의 등록된 이름과 숫자 값 `0`이라는 두 개의 인수를 제공했습니다. 이 숫자 값은 뒤에 오는 키 이름의 개수를 나타냅니다([`EVAL`](https://redis.io/docs/latest/commands/eval/) 및 [`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/)가 작동하는 방식과 같습니다).

함수에서 키 이름과 추가 인수를 어떻게 사용할 수 있는지는 바로 이어서 설명하겠습니다. 이 간단한 예제에는 키가 관련되지 않으므로 지금은 0을 사용합니다.

## 입력 키와 일반 인수

다음 예제로 넘어가기 전에, Redis가 키 이름인 인수와 그렇지 않은 인수를 구분한다는 점을 이해하는 것이 매우 중요합니다.

Redis에서 키 이름은 단순한 문자열이지만, 다른 문자열 값과 달리 데이터베이스의 키를 나타냅니다.
키 이름은 Redis의 기본 개념이며 Redis 클러스터 작동의 기초입니다.

**중요:**
독립형 배포와 클러스터 배포 모두에서 Redis 함수가 올바르게 실행되도록 하려면, 함수가 접근하는 모든 키 이름을 입력 키 인수로 명시적으로 제공해야 합니다.

키 이름이 아닌 함수의 모든 입력은 일반 입력 인수입니다.

이제 애플리케이션이 일부 데이터를 Redis 해시에 저장한다고 가정해 보겠습니다.
이러한 해시의 필드를 설정하고 업데이트하면서 `_last_modified_`라는 새 필드에 마지막 수정 시간을 저장하는, [`HSET`](https://redis.io/docs/latest/commands/hset/)과 비슷한 방법이 필요합니다.
이 모든 작업을 수행하는 함수를 구현할 수 있습니다.

함수는 [`TIME`](https://redis.io/docs/latest/commands/time/)을 호출하여 서버의 시계를 읽고, 새 필드의 값과 수정 타임스탬프로 대상 해시를 업데이트합니다.
구현할 함수는 해시의 키 이름과 업데이트할 필드-값 쌍을 입력 인수로 받습니다.

Redis 함수용 Lua API는 이러한 입력을 함수 콜백의 첫 번째 인수와 두 번째 인수로 접근할 수 있게 합니다.
콜백의 첫 번째 인수는 함수에 입력된 모든 키 이름으로 채워진 Lua 테이블입니다.
마찬가지로 콜백의 두 번째 인수는 모든 일반 인수로 구성됩니다.

다음은 함수와 라이브러리 등록의 가능한 구현입니다.

```lua
#!lua name=mylib

local function my_hset(keys, args)
  local hash = keys[1]
  local time = redis.call('TIME')[1]
  return redis.call('HSET', hash, '_last_modified_', time, unpack(args))
end

redis.register_function('my_hset', my_hset)
```

라이브러리의 정의로 구성된 _mylib.lua_ 라는 새 파일을 만들면, 다음과 같이 (소스 코드에서 유용한 공백을 제거하지 않고) 로드할 수 있습니다.

```bash
$ cat mylib.lua | redis-cli -x FUNCTION LOAD REPLACE
```

기존 라이브러리 정의를 덮어쓰겠다고 Redis에 알리기 위해 [`FUNCTION LOAD`](https://redis.io/docs/latest/commands/function-load/) 호출에 `REPLACE` 수정자를 추가했습니다.
그렇지 않으면 라이브러리가 이미 존재한다는 오류가 Redis에서 발생했을 것입니다.

이제 라이브러리의 업데이트된 코드가 Redis에 로드되었으므로 함수를 호출할 수 있습니다.

```
redis> FCALL my_hset 1 myhash myfield "some value" another_field "another value"
(integer) 3
redis> HGETALL myhash
1) "_last_modified_"
2) "1640772721"
3) "myfield"
4) "some value"
5) "another_field"
6) "another value"
```

이 경우 키 이름 인수의 개수로 _1_ 을 사용하여 [`FCALL`](https://redis.io/docs/latest/commands/fcall/)을 호출했습니다.
즉, 함수의 첫 번째 입력 인수는 키 이름입니다(따라서 콜백의 `keys` 테이블에 포함됩니다).
첫 번째 인수 이후의 모든 입력 인수는 일반 인수로 간주되며, 콜백에 두 번째 인수로 전달되는 `args` 테이블을 구성합니다.

## 라이브러리 확장하기

애플리케이션에 도움이 되도록 라이브러리에 함수를 더 추가할 수 있습니다.
해시에 추가한 메타데이터 필드는 해시의 데이터에 접근할 때 응답에 포함되지 않아야 합니다.
반면 주어진 해시 키의 수정 타임스탬프를 얻는 수단은 제공하고 싶습니다.

이러한 목표를 달성하기 위해 라이브러리에 두 개의 새 함수를 추가하겠습니다.

1. `my_hgetall` Redis 함수는 메타데이터(즉, `_last_modified_` 필드)를 제외하고 주어진 해시 키 이름의 모든 필드와 해당 값을 반환합니다.
1. `my_hlastmodified` Redis 함수는 주어진 해시 키 이름의 수정 타임스탬프를 반환합니다.

라이브러리의 소스 코드는 다음과 같을 수 있습니다.

```lua
#!lua name=mylib

local function my_hset(keys, args)
  local hash = keys[1]
  local time = redis.call('TIME')[1]
  return redis.call('HSET', hash, '_last_modified_', time, unpack(args))
end

local function my_hgetall(keys, args)
  redis.setresp(3)
  local hash = keys[1]
  local res = redis.call('HGETALL', hash)
  res['map']['_last_modified_'] = nil
  return res
end

local function my_hlastmodified(keys, args)
  local hash = keys[1]
  return redis.call('HGET', hash, '_last_modified_')
end

redis.register_function('my_hset', my_hset)
redis.register_function('my_hgetall', my_hgetall)
redis.register_function('my_hlastmodified', my_hlastmodified)
```

위의 모든 내용은 간단하지만, `my_hgetall`이 [`redis.setresp(3)`](lua-api.md#redis.setresp)도 호출한다는 점에 유의하세요.
즉, 이 함수는 `redis.call()`을 호출한 후 [RESP3](https://github.com/redis/redis-specifications/blob/master/protocol/RESP3.md) 응답을 예상합니다. RESP3는 기본 RESP2 프로토콜과 달리 딕셔너리(연관 배열) 응답을 제공합니다.
이렇게 하면 함수가 응답에서 특정 필드를 삭제(또는 Lua 테이블의 경우처럼 `nil`로 설정)할 수 있으며, 이 경우에는 `_last_modified_` 필드가 해당됩니다.

라이브러리의 구현을 _mylib.lua_ 파일에 저장했다고 가정하면, 다음과 같이 라이브러리를 대체할 수 있습니다.

```bash
$ cat mylib.lua | redis-cli -x FUNCTION LOAD REPLACE
```

로드한 후에는 [`FCALL`](https://redis.io/docs/latest/commands/fcall/)로 라이브러리의 함수를 호출할 수 있습니다.

```
redis> FCALL my_hgetall 1 myhash
1) "myfield"
2) "some value"
3) "another_field"
4) "another value"
redis> FCALL my_hlastmodified 1 myhash
"1640772721"
```

[`FUNCTION LIST`](https://redis.io/docs/latest/commands/function-list/) 명령으로 라이브러리의 세부 정보를 가져올 수도 있습니다.

```
redis> FUNCTION LIST
1) 1) "library_name"
   2) "mylib"
   3) "engine"
   4) "LUA"
   5) "functions"
   6) 1) 1) "name"
         2) "my_hset"
         3) "description"
         4) (nil)
         5) "flags"
         6) (empty array)
      2) 1) "name"
         2) "my_hgetall"
         3) "description"
         4) (nil)
         5) "flags"
         6) (empty array)
      3) 1) "name"
         2) "my_hlastmodified"
         3) "description"
         4) (nil)
         5) "flags"
         6) (empty array)
```

새로운 기능으로 라이브러리를 쉽게 업데이트할 수 있다는 것을 알 수 있습니다.

## 라이브러리에서 코드 재사용하기

함수를 데이터베이스가 관리하는 소프트웨어 아티팩트로 묶는 것 외에도, 라이브러리는 코드 공유를 용이하게 합니다.
다른 함수에서 호출하는 오류 처리 도우미 함수를 라이브러리에 추가할 수 있습니다.
도우미 함수 `check_keys()`는 입력 _keys_ 테이블에 키가 하나만 있는지 확인합니다.
성공하면 `nil`을 반환하고, 그렇지 않으면 [오류 응답](lua-api.md#redis.error_reply)을 반환합니다.

업데이트된 라이브러리의 소스 코드는 다음과 같습니다.

```lua
#!lua name=mylib

local function check_keys(keys)
  local error = nil
  local nkeys = table.getn(keys)
  if nkeys == 0 then
    error = 'Hash key name not provided'
  elseif nkeys > 1 then
    error = 'Only one key name is allowed'
  end

  if error ~= nil then
    redis.log(redis.LOG_WARNING, error);
    return redis.error_reply(error)
  end
  return nil
end

local function my_hset(keys, args)
  local error = check_keys(keys)
  if error ~= nil then
    return error
  end

  local hash = keys[1]
  local time = redis.call('TIME')[1]
  return redis.call('HSET', hash, '_last_modified_', time, unpack(args))
end

local function my_hgetall(keys, args)
  local error = check_keys(keys)
  if error ~= nil then
    return error
  end

  redis.setresp(3)
  local hash = keys[1]
  local res = redis.call('HGETALL', hash)
  res['map']['_last_modified_'] = nil
  return res
end

local function my_hlastmodified(keys, args)
  local error = check_keys(keys)
  if error ~= nil then
    return error
  end

  local hash = keys[1]
  return redis.call('HGET', keys[1], '_last_modified_')
end

redis.register_function('my_hset', my_hset)
redis.register_function('my_hgetall', my_hgetall)
redis.register_function('my_hlastmodified', my_hlastmodified)
```

Redis의 라이브러리를 위의 코드로 대체한 후에는 새로운 오류 처리 메커니즘을 바로 시험해 볼 수 있습니다.

```
127.0.0.1:6379> FCALL my_hset 0 myhash nope nope
(error) Hash key name not provided
127.0.0.1:6379> FCALL my_hgetall 2 myhash anotherone
(error) Only one key name is allowed
```

그리고 Redis 로그 파일에는 다음과 비슷한 줄이 있어야 합니다.

```
...
20075:M 1 Jan 2022 16:53:57.688 # Hash key name not provided
20075:M 1 Jan 2022 16:54:01.309 # Only one key name is allowed
```

## 클러스터의 함수

위에서 언급했듯이 Redis는 로드된 함수를 복제본으로 전파하는 것을 자동으로 처리합니다.
Redis 클러스터에서는 모든 클러스터 노드에 함수를 로드해야 합니다. 이는 Redis 클러스터가 자동으로 처리하지 않으며, (모듈 로드, 구성 설정 등과 마찬가지로) 클러스터 관리자가 처리해야 합니다.

함수의 목표 중 하나는 클라이언트 애플리케이션과 별도로 존재하는 것이므로, 이는 Redis 클라이언트 라이브러리의 책임이 되어서는 안 됩니다. 대신 `redis-cli --cluster-only-masters --cluster call host:port FUNCTION LOAD ...`를 사용하여 모든 마스터 노드에서 로드 명령을 실행할 수 있습니다.

또한 `redis-cli --cluster add-node`는 기존 노드 중 하나에서 새 노드로 로드된 함수를 자동으로 전파한다는 점에 유의하세요.

## 함수와 일시적 Redis 인스턴스

함수 집합이 미리 로드된 새 Redis 서버를 시작해야 하는 경우가 있을 수 있습니다. 일반적인 이유는 다음과 같습니다.

- 새 환경에서 Redis 시작하기
- 함수를 사용하는 일시적(캐시 전용) Redis 다시 시작하기

이러한 경우 Redis가 들어오는 사용자 연결과 명령을 받기 전에 미리 로드된 함수를 사용할 수 있도록 해야 합니다.

이를 위해 `redis-cli --functions-rdb`를 사용하여 기존 서버에서 함수를 추출할 수 있습니다. 그러면 Redis가 시작할 때 로드할 수 있는 RDB 파일이 생성됩니다.

## 함수 플래그

리소스 사용 정책을 올바르게 적용하고 데이터 일관성을 유지하려면, Redis는 함수가 실행될 때 어떻게 동작할지에 대한 정보가 필요합니다.

예를 들어 Redis는 읽기 전용 복제본에서 [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/)를 사용하여 특정 함수를 실행하도록 허용하기 전에 해당 함수가 읽기 전용인지 알아야 합니다.

기본적으로 Redis는 모든 함수가 임의의 읽기 또는 쓰기 작업을 수행할 수 있다고 가정합니다. 함수 플래그를 사용하면 등록할 때 더 구체적인 함수 동작을 선언할 수 있습니다. 어떻게 작동하는지 살펴보겠습니다.

이전 예제에서는 데이터를 읽기만 하는 함수 두 개를 정의했습니다. 읽기 전용 복제본에서 [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/)를 사용하여 실행해 볼 수 있습니다.

```
redis > FCALL_RO my_hgetall 1 myhash
(error) ERR Can not execute a function with write flag using fcall_ro.
```

함수는 이론적으로 데이터베이스에 읽기 작업과 쓰기 작업을 모두 수행할 수 있으므로 Redis는 이 오류를 반환합니다.
안전 장치로서 기본적으로 Redis는 함수가 둘 다 수행한다고 가정하므로 실행을 차단합니다.
서버는 다음과 같은 경우에 이 오류로 응답합니다.

1. 읽기 전용 복제본에서 [`FCALL`](https://redis.io/docs/latest/commands/fcall/)로 함수를 실행하는 경우.
2. [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/)를 사용하여 함수를 실행하는 경우.
3. 디스크 오류가 감지된 경우(Redis가 영속화할 수 없으므로 쓰기를 거부합니다).

이러한 경우 함수 등록에 `no-writes` 플래그를 추가하여 안전 장치를 비활성화하고 함수가 실행되도록 허용할 수 있습니다.
플래그가 있는 함수를 등록하려면 `redis.register_function`의 [명명된 인수](lua-api.md#redis.register_function_named_args) 변형을 사용하세요.

라이브러리의 업데이트된 등록 코드 스니펫은 다음과 같습니다.

```lua
redis.register_function('my_hset', my_hset)
redis.register_function{
  function_name='my_hgetall',
  callback=my_hgetall,
  flags={ 'no-writes' }
}
redis.register_function{
  function_name='my_hlastmodified',
  callback=my_hlastmodified,
  flags={ 'no-writes' }
}
```

라이브러리를 대체하면 Redis는 읽기 전용 복제본에서 [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/)로 `my_hgetall`과 `my_hlastmodified`를 모두 실행하도록 허용합니다.

```
redis> FCALL_RO my_hgetall 1 myhash
1) "myfield"
2) "some value"
3) "another_field"
4) "another value"
redis> FCALL_RO my_hlastmodified 1 myhash
"1640772721"
```

전체 플래그 문서는 [스크립트 플래그](lua-api.md#script_flags)를 참고하세요.
