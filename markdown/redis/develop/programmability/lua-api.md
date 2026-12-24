<!-- 원문: https://redis.io/docs/latest/develop/programmability/lua-api/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Lua API 참조

Redis에서 Lua 실행하기

Redis에는 내장된 [Lua 5.1](https://www.lua.org/) 인터프리터가 포함되어 있습니다.
인터프리터는 사용자가 정의한 [임시 스크립트](eval-intro.md)와 [함수](functions-intro.md)를 실행합니다. 스크립트는 샌드박스 컨텍스트에서 실행되며 특정 Lua 패키지에만 접근할 수 있습니다. 이 페이지에서는 실행 컨텍스트 안에서 사용할 수 있는 패키지와 API를 설명합니다.

## 샌드박스 컨텍스트

샌드박스 처리된 Lua 컨텍스트는 우발적인 오용을 방지하고 서버 환경의 잠재적 위협을 줄이려고 합니다.

스크립트는 Redis 서버의 기반 호스트 시스템에 절대 접근하려고 해서는 안 됩니다.
여기에는 파일 시스템, 네트워크, 그리고 API가 지원하는 것 이외의 시스템 호출을 수행하려는 모든 시도가 포함됩니다.

스크립트는 Redis에 저장된 데이터와 실행 인수로 제공된 데이터에 대해서만 동작해야 합니다.

### 전역 변수와 함수

샌드박스 처리된 Lua 실행 컨텍스트는 전역 변수와 함수의 선언을 차단합니다.
전역 변수를 차단하는 것은 스크립트와 함수가 Redis에 저장된 데이터 외의 런타임 컨텍스트를 유지하려고 하지 않게 하기 위해서입니다.
실행 사이에 컨텍스트를 유지해야 하는 (다소 드문) 사용 사례에서는
컨텍스트를 Redis의 키 공간에 저장해야 합니다.

다음 코드 조각을 실행하려고 하면 Redis는 "Script attempted to create global variable 'my_global_variable" 오류를 반환합니다.

```lua
my_global_variable = 'some value'
```

다음 전역 함수 선언도 마찬가지입니다.

```lua
function my_global_function()
  -- Do something amazing
end
```

스크립트가 런타임 컨텍스트에 정의되지 않은 전역 변수에 접근하려고 할 때도 비슷한 오류가 발생합니다.

```lua
-- The following will surely raise an error
return an_undefined_global_variable
```

대신 모든 변수와 함수 정의는 지역으로 선언해야 합니다.
그렇게 하려면 선언 앞에 [*local*](https://www.lua.org/manual/5.1/manual.html#2.4.7) 키워드를 붙여야 합니다.
예를 들어 Redis는 다음 코드 조각을 완전히 유효한 것으로 간주합니다.

```lua
local my_local_variable = 'some value'

local function my_local_function()
  -- Do something else, but equally amazing
end
```

**참고:**
샌드박스는 전역의 사용을 방지하려고 합니다.
Lua의 디버깅 기능을 사용하거나, 전역 보호를 구현하는 데 사용하는 메타 테이블을 변경하는 등의 다른 방법으로 샌드박스를 우회하는 것은 어렵지 않습니다.
하지만 실수로 보호를 우회하기는 어렵습니다.
사용자가 Lua 전역 상태를 건드리면 AOF와 복제의 일관성을 보장할 수 없습니다.
다시 말해, 그냥 하지 마세요.

### 가져온 Lua 모듈

샌드박스 처리된 실행 컨텍스트 안에서는 가져온 Lua 모듈을 사용할 수 없습니다.
샌드박스 처리된 실행 컨텍스트는 Lua의 [`require` 함수](https://www.lua.org/pil/8.1.html)를 비활성화하여 모듈 로드를 방지합니다.

Redis와 함께 제공되며 스크립트에서 사용할 수 있는 라이브러리는 [런타임 라이브러리](#runtime-libraries) 절에 나열된 것뿐입니다.

## 런타임 전역

샌드박스는 사용자가 전역을 선언하지 못하게 하지만, 실행 컨텍스트에는 몇 가지 전역이 미리 채워져 있습니다.

### *redis* 싱글턴

*redis* 싱글턴은 모든 스크립트에서 접근할 수 있는 객체 인스턴스입니다.
스크립트에서 Redis와 상호 작용하는 API를 제공합니다.
설명은 [아래](#redis_object)에 이어집니다.

### *KEYS* 전역 변수 {#the-keys-global-variable}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 아니요

**중요:**
독립 실행형 배포와 클러스터 배포 모두에서 스크립트가 올바르게 실행되도록 하려면, 함수가 접근하는 모든 키 이름을 입력 키 인수로 명시적으로 제공해야 합니다.
스크립트는 이름이 입력 인수로 주어진 키에**만 접근해야 합니다**.
스크립트는 프로그래밍 방식으로 생성된 이름의 키나 데이터베이스에 저장된 데이터 구조의 내용에 기반한 키에 **절대 접근해서는 안 됩니다**.

*KEYS* 전역 변수는 [임시 스크립트](eval-intro.md)에서만 사용할 수 있습니다.
모든 키 이름 입력 인수로 미리 채워져 있습니다.

### *ARGV* 전역 변수 {#the-argv-global-variable}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 아니요

*ARGV* 전역 변수는 [임시 스크립트](eval-intro.md)에서만 사용할 수 있습니다.
모든 일반 입력 인수로 미리 채워져 있습니다.

## *redis* 객체 {#redis_object}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

Redis Lua 실행 컨텍스트는 항상 *redis*라는 객체의 싱글턴 인스턴스를 제공합니다.
*redis* 인스턴스를 사용하면 스크립트가 자신을 실행하는 Redis 서버와 상호 작용할 수 있습니다.
다음은 *redis* 객체 인스턴스가 제공하는 API입니다.

### `redis.call(command [,arg...])` {#redis.call}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

`redis.call()` 함수는 주어진 Redis 명령을 호출하고 그 응답을 반환합니다.
입력은 명령과 인수이며, 호출하면 Redis에서 명령을 실행하고 응답을 반환합니다.

예를 들어 다음과 같이 스크립트에서 [`ECHO`](https://redis.io/docs/latest/commands/echo/) 명령을 호출하고 그 응답을 반환할 수 있습니다.

```lua
return redis.call('ECHO', 'Echo, echo... eco... o...')
```

`redis.call()`이 런타임 예외를 일으키면 원시 예외가 자동으로 사용자에게 오류로 다시 발생합니다.
따라서 [`ECHO`](https://redis.io/docs/latest/commands/echo/)는 정확히 하나의 인수를 받으므로, 다음 임시 스크립트를 실행하려고 하면 실패하고 런타임 예외가 발생합니다.

```lua
redis> EVAL "return redis.call('ECHO', 'Echo,', 'echo... ', 'eco... ', 'o...')" 0
(error) ERR Wrong number of args calling Redis command from script script: b0345693f4b77517a711221050e76d24ae60b7f7, on @user_script:1.
```

호출은 여러 이유로 실패할 수 있다는 점에 유의하세요. [메모리가 부족한 상태에서의 실행](eval-intro.md#execution-under-low-memory-conditions)과 [스크립트 플래그](#script_flags)를 참고하세요.

Redis 런타임 오류를 처리하려면 대신 `redis.pcall()`을 사용하세요.

### `redis.pcall(command [,arg...])` {#redis.pcall}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

이 함수를 사용하면 Redis 서버에서 발생한 런타임 오류를 처리할 수 있습니다.
`redis.pcall()` 함수는 다음을 제외하고 [`redis.call()`](#redis.call)과 똑같이 동작합니다.

- 항상 응답을 반환합니다.
- 런타임 예외를 절대 던지지 않으며, 서버가 런타임 예외를 던진 경우 대신 [`redis.error_reply`](#redis.error_reply)를 반환합니다.

다음은 임시 스크립트의 컨텍스트 안에서 `redis.pcall()`을 사용하여 런타임 예외를 가로채고 처리하는 방법을 보여 줍니다.

```lua
local reply = redis.pcall('ECHO', unpack(ARGV))
if reply['err'] ~= nil then
  -- Handle the error sometime, but for now just log it
  redis.log(redis.LOG_WARNING, reply['err'])
  reply['err'] = 'ERR Something is wrong, but no worries, everything is under control'
end
return reply
```

둘 이상의 인수로 이 스크립트를 평가하면 다음이 반환됩니다.

```
redis> EVAL "..." 0 hello world
(error) ERR Something is wrong, but no worries, everything is under control
```

### `redis.error_reply(x)` {#redis.error_reply}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

[오류 응답](../reference/protocol-spec.md#simple-errors)을 반환하는 도우미 함수입니다.
이 도우미는 단일 문자열 인수를 받아, *err* 필드가 해당 문자열로 설정된 Lua 테이블을 반환합니다.

다음 코드의 결과로 *error1*과 *error2*는 사실상 완전히 같습니다.

```lua
local text = 'ERR My very special error'
local reply1 = { err = text }
local reply2 = redis.error_reply(text)
```

따라서 두 형태 모두 스크립트에서 오류 응답을 반환하는 수단으로 유효합니다.

```
redis> EVAL "return { err = 'ERR My very special table error' }" 0
(error) ERR My very special table error
redis> EVAL "return redis.error_reply('ERR My very special reply error')" 0
(error) ERR My very special reply error
```

Redis 상태 응답을 반환하는 방법은 [`redis.status_reply()`](#redis.status_reply)를 참고하세요.
다른 응답 타입을 반환하는 방법은 [데이터 타입 변환](#data-type-conversion)을 참고하세요.

**참고:**
관례상 Redis는 오류 문자열의 첫 번째 단어를 특정 오류의 고유한 오류 코드로 사용하거나, 일반적인 오류에는 `ERR`을 사용합니다.
위의 예제에서 보듯이 스크립트도 이 관례를 따르는 것이 좋지만 필수는 아닙니다.

### `redis.status_reply(x)` {#redis.status_reply}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

[단순 문자열 응답](../reference/protocol-spec.md#simple-strings)을 반환하는 도우미 함수입니다.
"OK"는 표준 Redis 상태 응답의 예입니다.
Lua API는 상태 응답을 단순 상태 문자열로 설정된 단일 필드 *ok*가 있는 테이블로 나타냅니다.

다음 코드의 결과로 *status1*과 *status2*는 사실상 완전히 같습니다.

```lua
local text = 'Frosty'
local status1 = { ok = text }
local status2 = redis.status_reply(text)
```

따라서 두 형태 모두 스크립트에서 상태 응답을 반환하는 수단으로 유효합니다.

```
redis> EVAL "return { ok = 'TICK' }" 0
TICK
redis> EVAL "return redis.status_reply('TOCK')" 0
TOCK
```

Redis 오류 응답을 반환하는 방법은 [`redis.error_reply()`](#redis.error_reply)를 참고하세요.
다른 응답 타입을 반환하는 방법은 [데이터 타입 변환](#data-type-conversion)을 참고하세요.

### `redis.sha1hex(x)` {#redis.sha1hex}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

이 함수는 단일 문자열 인수의 SHA1 16진수 다이제스트를 반환합니다.

예를 들어 빈 문자열의 SHA1 다이제스트를 얻을 수 있습니다.

```
redis> EVAL "return redis.sha1hex('')" 0
"da39a3ee5e6b4b0d3255bfef95601890afd80709"
```

### `redis.log(level, message)` {#redis.log}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

이 함수는 Redis 서버 로그에 기록합니다.

로그 수준과 메시지라는 두 개의 입력 인수를 받습니다.
메시지는 로그 파일에 기록할 문자열입니다.
로그 수준은 다음 중 하나입니다.

- `redis.LOG_DEBUG`
- `redis.LOG_VERBOSE`
- `redis.LOG_NOTICE`
- `redis.LOG_WARNING`

이러한 수준은 서버의 로그 수준에 매핑됩니다.
로그에는 서버의 `loglevel` 구성 지시어와 같거나 더 높은 수준의 메시지만 기록됩니다.

다음 코드 조각은

```lua
redis.log(redis.LOG_WARNING, 'Something is terribly wrong')
```

서버 로그에 다음과 비슷한 줄을 생성합니다.

```
[32343] 22 Mar 15:21:39 # Something is terribly wrong
```

### `redis.setresp(x)` {#redis.setresp}

- 도입 버전: 6.0.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

이 함수를 사용하면 실행 중인 스크립트가 [`redis.call()`](#redis.call)과 [`redis.pcall()`](#redis.pcall)이 반환하는 응답의 [Redis 직렬화 프로토콜(RESP)](../reference/protocol-spec.md) 버전을 전환할 수 있습니다.
프로토콜 버전을 나타내는 단일 숫자 인수를 받습니다.
기본 프로토콜 버전은 *2*이지만 버전 *3*으로 전환할 수 있습니다.

다음은 RESP3 응답으로 전환하는 예제입니다.

```lua
redis.setresp(3)
```

타입 변환에 대한 자세한 내용은 [데이터 타입 변환](#data-type-conversion)을 참고하세요.

### `redis.set_repl(x)` {#redis.set_repl}

- 도입 버전: 3.2.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 아니요

**참고:**
이 기능은 스크립트 효과 복제를 사용할 때만 사용할 수 있습니다.
스크립트 원문 복제를 사용할 때 호출하면 오류가 발생합니다.
Redis 버전 2.6.0부터 스크립트는 원문 그대로 복제되었습니다. 즉 스크립트의 소스 코드가 복제본에서 실행되도록 전송되고 AOF에 저장되었습니다.
버전 3.2.0에 추가된 대체 복제 모드에서는 스크립트의 효과만 복제할 수 있습니다.
Redis 버전 7.0부터는 스크립트 복제가 더 이상 지원되지 않으며, 사용할 수 있는 유일한 복제 모드는 스크립트 효과 복제입니다.

**경고:**
이는 고급 기능입니다. 잘못 사용하면 Redis 마스터, 복제본, AOF 내용이 같은 논리적 내용을 갖도록 묶는 계약을 위반하여 손상을 일으킬 수 있습니다.

이 함수를 사용하면 스크립트가 그 효과를 이후에 복제본과 AOF로 전파하는 방식을 제어할 수 있습니다.
스크립트의 효과란 스크립트가 호출하는 Redis 쓰기 명령입니다.

기본적으로 스크립트가 실행하는 모든 쓰기 명령이 복제됩니다.
하지만 때로는 이 동작을 더 잘 제어하는 것이 도움이 될 수 있습니다.
예를 들어 중간 값을 마스터에만 저장하는 경우가 그렇습니다.

두 집합의 교집합을 구하고 그 결과를 [`SUNIONSTORE`](https://redis.io/docs/latest/commands/sunionstore/)로 임시 키에 저장하는 스크립트를 생각해 보세요.
그런 다음 교집합에서 임의의 요소 다섯 개를 골라([`SRANDMEMBER`](https://redis.io/docs/latest/commands/srandmember/)) 다른 집합에 저장합니다([`SADD`](https://redis.io/docs/latest/commands/sadd/)).
마지막으로 반환하기 전에 두 소스 집합의 교집합을 저장하는 임시 키를 삭제합니다.

이 경우 임의로 선택한 요소 다섯 개가 있는 새 집합만 복제하면 됩니다.
[`SUNIONSTORE`](https://redis.io/docs/latest/commands/sunionstore/) 명령과 임시 키의 삭제([`DEL`](https://redis.io/docs/latest/commands/del/))를 복제하는 것은 불필요하고 낭비입니다.

`redis.set_repl()` 함수는 이후의 쓰기 명령을 복제 측면에서 어떻게 처리할지 서버에 지시합니다.
다음 중 하나만 될 수 있는 단일 입력 인수를 받습니다.

- `redis.REPL_ALL`: 효과를 AOF와 복제본에 복제합니다.
- `redis.REPL_AOF`: 효과를 AOF에만 복제합니다.
- `redis.REPL_REPLICA`: 효과를 복제본에만 복제합니다.
- `redis.REPL_SLAVE`: `REPL_REPLICA`와 같으며 하위 호환성을 위해 유지됩니다.
- `redis.REPL_NONE`: 효과 복제를 완전히 비활성화합니다.

기본적으로 스크립트가 실행을 시작할 때 스크립팅 엔진은 `redis.REPL_ALL` 설정으로 초기화됩니다.
스크립트 실행 중 언제든지 `redis.set_repl()` 함수를 호출하여 여러 복제 모드 사이를 전환할 수 있습니다.

다음은 간단한 예제입니다.

```lua
redis.replicate_commands() -- Enable effects replication in versions lower than Redis v7.0
redis.call('SET', KEYS[1], ARGV[1])
redis.set_repl(redis.REPL_NONE)
redis.call('SET', KEYS[2], ARGV[2])
redis.set_repl(redis.REPL_ALL)
redis.call('SET', KEYS[3], ARGV[3])
```

`EVAL "..." 3 A B C 1 2 3`을 호출하여 이 스크립트를 실행하면 복제본과 AOF에는 키 *A*와 *C*만 생성됩니다.

### `redis.replicate_commands()` {#redis.replicate_commands}

- 도입 버전: 3.2.0
- 지원 종료 버전: 7.0.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 아니요

이 함수는 스크립트의 복제 모드를 원문 복제에서 효과 복제로 전환합니다.
버전 7.0까지 Redis가 사용한 기본 스크립트 원문 복제 모드를 재정의하는 데 사용할 수 있습니다.

**참고:**
Redis v7.0부터 스크립트 원문 복제는 더 이상 지원되지 않습니다.
기본이자 유일하게 지원되는 스크립트 복제 모드는 스크립트 효과 복제입니다.
자세한 내용은 [`스크립트 대신 명령 복제하기`](eval-intro.md#replicating-commands-instead-of-scripts)를 참고하세요.

### `redis.breakpoint()` {#redis.breakpoint}

- 도입 버전: 3.2.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 아니요

이 함수는 [Redis Lua 디버거](lua-debugging.md)를 사용할 때 중단점을 발생시킵니다.

### `redis.debug(x)` {#redis.debug}

- 도입 버전: 3.2.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 아니요

이 함수는 [Redis Lua 디버거](lua-debugging.md) 콘솔에 인수를 출력합니다.

### `redis.acl_check_cmd(command [,arg...])` {#redis.acl_check_cmd}

- 도입 버전: 7.0.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

이 함수는 스크립트를 실행하는 현재 사용자가 주어진 인수로 주어진 명령을 실행할 수 있는 [ACL](../../operate/oss_and_stack/management/security/acl.md) 권한이 있는지 확인하는 데 사용합니다.

반환 값은 불리언입니다. 현재 사용자에게 ([redis.call](#redis.call) 또는 [redis.pcall](#redis.pcall) 호출을 통해) 명령을 실행할 권한이 있으면 `true`, 없으면 `false`입니다.

전달된 명령이나 인수가 유효하지 않으면 함수가 오류를 발생시킵니다.

### `redis.register_function` {#redis.register_function}

- 도입 버전: 7.0.0
- 스크립트에서 사용 가능: 아니요
- 함수에서 사용 가능: 예

이 함수는 [`FUNCTION LOAD`](https://redis.io/docs/latest/commands/function-load/) 명령의 컨텍스트에서만 사용할 수 있습니다.
호출하면 로드된 라이브러리에 함수를 등록합니다.
이 함수는 위치 인수나 명명된 인수로 호출할 수 있습니다.

#### 위치 인수: `redis.register_function(name, callback)` {#redis.register_function_pos_args}

`redis.register_function`의 첫 번째 인수는 함수 이름을 나타내는 Lua 문자열입니다.
`redis.register_function`의 두 번째 인수는 Lua 함수입니다.

사용 예:

```
redis> FUNCTION LOAD "#!lua name=mylib\n redis.register_function('noop', function() end)"
```

#### 명명된 인수:  `redis.register_function{function_name=name, callback=callback, flags={flag1, flag2, ..}, description=description}` {#redis.register_function_named_args}

명명된 인수 형태는 다음 인수를 받습니다.

- *function\_name*: 함수의 이름.
- *callback*: 함수의 콜백.
- *flags*: 각각 함수 플래그인 문자열의 배열(선택 사항).
- *description*: 함수의 설명(선택 사항).

*function\_name*과 *callback*은 모두 필수입니다.

사용 예:

```
redis> FUNCTION LOAD "#!lua name=mylib\n redis.register_function{function_name='noop', callback=function() end, flags={ 'no-writes' }, description='Does nothing'}"
```

#### 스크립트 플래그 {#script_flags}

**중요:**
스크립트 플래그는 주의해서 사용하세요. 잘못 사용하면 부정적인 영향을 줄 수 있습니다.
Eval 스크립트의 기본값은 아래에서 언급하는 함수의 기본값과 다르다는 점에 유의하세요. [Eval 플래그](eval-intro.md#eval-flags)를 참고하세요.

함수를 등록하거나 Eval 스크립트를 로드할 때 서버는 이들이 데이터베이스에 어떻게 접근하는지 알지 못합니다.
기본적으로 Redis는 모든 스크립트가 데이터를 읽고 쓴다고 가정합니다.
그 결과 다음과 같이 동작합니다.

1. 데이터를 읽고 쓸 수 있습니다.
1. 클러스터 모드에서 실행할 수 있으며, 서로 다른 해시 슬롯의 키에 접근하는 명령은 실행할 수 없습니다.
1. 일관되지 않은 읽기를 피하기 위해 오래된 복제본에 대한 실행이 거부됩니다.
1. 구성된 임곗값을 초과하지 않도록 메모리가 부족한 상태에서의 실행이 거부됩니다.

다음 플래그를 사용하여 서버가 스크립트 실행을 다르게 처리하도록 지시할 수 있습니다.

- `no-writes`: 이 플래그는 스크립트가 데이터를 읽기만 하고 절대 쓰지 않음을 나타냅니다.

    기본적으로 Redis는 플래그가 지정된 스크립트([셔뱅](eval-intro.md#eval-flags)이 있는 함수와 Eval 스크립트)가 쓰기를 시도할 수 있으므로 읽기 전용 복제본에 대한 실행을 거부합니다.
    마찬가지로 서버는 [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/) / [`EVAL_RO`](https://redis.io/docs/latest/commands/eval_ro/)로 스크립트를 호출하는 것을 허용하지 않습니다.
    마지막으로 디스크 오류로 인해 데이터 영속성이 위험할 때도 실행이 차단됩니다.

    이 플래그를 사용하면 다음과 같은 경우에 스크립트를 실행할 수 있습니다.

    1. [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/) / [`EVAL_RO`](https://redis.io/docs/latest/commands/eval_ro/)를 사용하는 경우
    2. 읽기 전용 복제본의 경우.
    3. 디스크 오류가 있는 경우(Redis가 영속화할 수 없어 쓰기를 거부함).
    4. 메모리 제한을 초과한 경우. 스크립트가 메모리 소비를 늘리지 않는다는 것을 의미하기 때문입니다(아래의 `allow-oom` 참고)

    하지만 스크립트가 쓰기 명령을 호출하려고 하면 서버가 오류를 반환한다는 점에 유의하세요.
    또한 현재 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/), [`SPUBLISH`](https://redis.io/docs/latest/commands/spublish/), [`PFCOUNT`](https://redis.io/docs/latest/commands/pfcount/)도 복제본과 AOF 파일에 명령을 전파하려고 할 수 있으므로 스크립트에서 쓰기 명령으로 간주된다는 점에 유의하세요.

    자세한 내용은 [읽기 전용 스크립트](index.md#read-only-scripts)를 참고하세요.

- `allow-oom`: 서버의 메모리가 부족할 때(OOM) 스크립트를 실행할 수 있게 하려면 이 플래그를 사용합니다.

    사용하지 않으면 Redis는 OOM 상태일 때 플래그가 지정된 스크립트([셔뱅](eval-intro.md#eval-flags)이 있는 함수와 Eval 스크립트)의 실행을 거부합니다.
    또한 이 플래그를 사용하면 스크립트는 보통 이 상태에서 허용되지 않는 명령을 포함하여 모든 Redis 명령을 호출할 수 있습니다.
    `no-writes`를 지정하거나 [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/) / [`EVAL_RO`](https://redis.io/docs/latest/commands/eval_ro/)를 사용하는 것도 (`allow-oom`을 지정하지 않아도) 스크립트가 OOM 상태에서 실행될 수 있음을 의미합니다.

- `allow-stale`: `replica-serve-stale-data` 구성이 `no`로 설정되어 있을 때 플래그가 지정된 스크립트([셔뱅](eval-intro.md#eval-flags)이 있는 함수와 Eval 스크립트)를 오래된 복제본에 대해 실행할 수 있게 하는 플래그입니다.

    Redis는 오래된 복제본이 런타임 오류를 반환하게 하여 오래된 데이터 사용으로 인한 데이터 일관성 문제를 방지하도록 설정할 수 있습니다.
    데이터에 접근하지 않는 스크립트의 경우, 이 플래그를 설정하여 오래된 Redis 복제본이 스크립트를 실행할 수 있게 할 수 있습니다.
    하지만 스크립트는 여전히 오래된 데이터에 접근하는 명령을 실행할 수 없다는 점에 유의하세요.

- `no-cluster`: 이 플래그는 Redis 클러스터 모드에서 스크립트가 오류를 반환하게 합니다.

    Redis는 독립 실행형 모드와 클러스터 모드 모두에서 스크립트를 실행할 수 있게 합니다.
    이 플래그를 설정하면 클러스터의 노드에 대해 스크립트를 실행할 수 없습니다.

- `allow-cross-slot-keys`: 스크립트가 여러 슬롯의 키에 접근할 수 있게 하는 플래그입니다.

    Redis는 일반적으로 단일 명령이 여러 슬롯으로 해시되는 키에 접근하지 못하게 합니다.
    이 플래그를 사용하면 스크립트가 이 규칙을 어기고 스크립트 안에서 여러 슬롯의 키에 접근할 수 있습니다.
    스크립트에 선언된 키는 여전히 항상 단일 슬롯으로 해시되어야 합니다.
    애플리케이션은 한 번에 단일 슬롯의 키에만 접근하도록 설계하여 슬롯이 Redis 서버 사이를 이동할 수 있게 해야 하므로, 여러 슬롯의 키에 접근하는 것은 권장하지 않습니다.

    클러스터 모드가 비활성화되어 있으면 이 플래그는 효과가 없습니다.

자세한 예제는 [함수 플래그](functions-intro.md#function-flags)와 [Eval 플래그](eval-intro.md#eval-flags)를 참고하세요.

### `redis.REDIS_VERSION` {#redis.redis_version}

- 도입 버전: 7.0.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

현재 Redis 서버 버전을 Lua 문자열로 반환합니다.
응답의 형식은 `MM.mm.PP`이며 각 부분은 다음과 같습니다.

- **MM:** 주 버전입니다.
- **mm:** 부 버전입니다.
- **PP:** 패치 수준입니다.

### `redis.REDIS_VERSION_NUM` {#redis.redis_version_num}

- 도입 버전: 7.0.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

현재 Redis 서버 버전을 숫자로 반환합니다.
응답은 `0x00MMmmPP` 구조의 16진수 값이며 각 부분은 다음과 같습니다.

- **MM:** 주 버전입니다.
- **mm:** 부 버전입니다.
- **PP:** 패치 수준입니다.

## 데이터 타입 변환 {#data-type-conversion}

런타임 예외가 발생하지 않는 한 `redis.call()`과 `redis.pcall()`은 실행된 명령의 응답을 Lua 스크립트에 반환합니다.
이러한 함수에서 반환된 Redis의 응답은 Lua의 네이티브 데이터 타입으로 자동 변환됩니다.

마찬가지로 Lua 스크립트가 `return` 키워드로 응답을 반환하면
해당 응답은 Redis의 프로토콜로 자동 변환됩니다.

다시 말해 Redis의 응답과 Lua의 데이터 타입 사이에 일대일 매핑이 있고, Lua의 데이터 타입과 [Redis 프로토콜](../reference/protocol-spec.md) 데이터 타입 사이에도 일대일 매핑이 있습니다.
기본 설계는 Redis 타입을 Lua 타입으로 변환한 다음 다시 Redis 타입으로 변환하면 결과가 초깃값과 같도록 되어 있습니다.

Redis 프로토콜 응답(즉 `redis.call()`과 `redis.pcall()`의 응답)에서 Lua 데이터 타입으로의 타입 변환은 스크립트가 사용하는 Redis 직렬화 프로토콜 버전에 따라 달라집니다.
스크립트 실행 중의 기본 프로토콜 버전은 RESP2입니다.
스크립트는 `redis.setresp()` 함수를 호출하여 응답의 프로토콜 버전을 전환할 수 있습니다.

스크립트가 반환한 Lua 데이터 타입에서의 타입 변환은 사용자가 선택한 프로토콜에 따라 달라집니다([`HELLO`](https://redis.io/docs/latest/commands/hello/) 명령 참고).

다음 절에서는 프로토콜 버전별로 Lua와 Redis 사이의 타입 변환 규칙을 설명합니다.

### RESP2에서 Lua로의 타입 변환 {#resp2-to-lua-type-conversion}

다음 타입 변환 규칙은 기본적으로, 그리고 `redis.setresp(2)`를 호출한 후에 실행 컨텍스트에 적용됩니다.

- [RESP2 정수 응답](../reference/protocol-spec.md#integers) -> Lua 숫자
- [RESP2 벌크 문자열 응답](../reference/protocol-spec.md#bulk-strings) -> Lua 문자열
- [RESP2 배열 응답](../reference/protocol-spec.md#arrays) -> Lua 테이블(다른 Redis 데이터 타입이 중첩될 수 있음)
- [RESP2 상태 응답](../reference/protocol-spec.md#simple-strings) -> 상태 문자열이 들어 있는 단일 *ok* 필드가 있는 Lua 테이블
- [RESP2 오류 응답](../reference/protocol-spec.md#simple-errors) -> 오류 문자열이 들어 있는 단일 *err* 필드가 있는 Lua 테이블
- [RESP2 null 벌크 응답](../reference/protocol-spec.md#bulk-strings) 및 [RESP2 null 멀티 벌크 응답](../reference/protocol-spec.md#arrays) -> Lua false 불리언 타입

## Lua에서 RESP2로의 타입 변환 {#lua-to-resp2-type-conversion}

다음 타입 변환 규칙은 기본적으로, 그리고 사용자가 `HELLO 2`를 호출한 후에 적용됩니다.

- Lua 숫자 -> [RESP2 정수 응답](../reference/protocol-spec.md#integers)(숫자가 정수로 변환됨)
- Lua 문자열 -> [RESP2 벌크 문자열 응답](../reference/protocol-spec.md#bulk-strings)
- Lua 테이블(인덱스가 있는 비연관 배열) -> [RESP2 배열 응답](../reference/protocol-spec.md#arrays)(테이블에 Lua `nil` 값이 있으면 처음 나타나는 위치에서 잘림)
- 단일 *ok* 필드가 있는 Lua 테이블 -> [RESP2 상태 응답](../reference/protocol-spec.md#simple-strings)
- 단일 *err* 필드가 있는 Lua 테이블 -> [RESP2 오류 응답](../reference/protocol-spec.md#simple-errors)
- Lua 불리언 false -> [RESP2 null 벌크 응답](../reference/protocol-spec.md#bulk-strings)

대응하는 Redis에서 Lua로의 변환 규칙이 없는 Lua에서 Redis로의 추가 변환 규칙이 있습니다.

- Lua 불리언 `true` -> 값이 1인 [RESP2 정수 응답](../reference/protocol-spec.md#integers).

Lua를 Redis 데이터 타입으로 변환할 때 유의할 추가 규칙이 세 가지 있습니다.

- Lua에는 Lua 숫자라는 단일 숫자 타입이 있습니다.
    정수와 부동 소수점의 구분이 없습니다.
    따라서 항상 Lua 숫자를 정수 응답으로 변환하며, 소수 부분이 있으면 제거합니다.
    **Lua 부동 소수점을 반환하려면 문자열로 반환해야 합니다**.
    Redis 자체가 하는 방식과 똑같습니다(예: [`ZSCORE`](https://redis.io/docs/latest/commands/zscore/) 명령 참고).
- Lua의 테이블 의미론 때문에 [Lua 배열 안에 nil을 넣는 간단한 방법이
    없습니다](http://www.lua.org/pil/19.1.html).
    따라서 Redis가 Lua 배열을 RESP로 변환할 때 Lua `nil` 값을 만나면 변환을 중지합니다.
- Lua 테이블이 키와 각각의 값을 포함하는 연관 배열이면, 변환된 Redis 응답에는 이들이 포함되지 **않습니다**.

Lua에서 RESP2로의 타입 변환 예제는 다음과 같습니다.

```
redis> EVAL "return 10" 0
(integer) 10

redis> EVAL "return { 1, 2, { 3, 'Hello World!' } }" 0
1) (integer) 1
2) (integer) 2
3) 1) (integer) 3
   1) "Hello World!"

redis> EVAL "return redis.call('get','foo')" 0
"bar"
```

마지막 예제는 Lua에서 `redis.call()`(또는 `redis.pcall()`)의 정확한 반환 값을 받아, 명령을 직접 호출했을 때 반환되는 것과 똑같이 반환하는 방법을 보여 줍니다.

다음 예제는 부동 소수점과, nil 및 키가 포함된 배열을 처리하는 방식을 보여 줍니다.

```
redis> EVAL "return { 1, 2, 3.3333, somekey = 'somevalue', 'foo', nil , 'bar' }" 0
1) (integer) 1
2) (integer) 2
3) (integer) 3
4) "foo"
```

보시다시피 부동 소수점 값 *3.333*은 정수 *3*으로 변환되고, *somekey* 키와 그 값은 생략되며, "bar" 문자열은 앞에 `nil` 값이 있으므로 반환되지 않습니다.

### RESP3에서 Lua로의 타입 변환

[RESP3](https://github.com/redis/redis-specifications/blob/master/protocol/RESP3.md)은 [Redis 직렬화 프로토콜](../reference/protocol-spec.md)의 새로운 버전입니다.
Redis v6.0부터 옵트인 방식으로 선택하여 사용할 수 있습니다.

실행 중인 스크립트는 실행 중에 [`redis.setresp`](#redis.setresp) 함수를 호출하여, ([`redis.call()`](#redis.call) 또는 [`redis.pcall()`](#redis.pcall)을 통해 호출할 수 있는) Redis 명령의 응답을 반환하는 데 사용하는 프로토콜 버전을 전환할 수 있습니다.

Redis의 응답이 RESP3 프로토콜이 되면 [RESP2에서 Lua로의 변환](#resp2-to-lua-type-conversion) 규칙이 모두 적용되며, 다음이 추가됩니다.

- [RESP3 맵 응답](../reference/protocol-spec.md#maps) -> 맵의 필드와 값을 나타내는 Lua 테이블이 들어 있는 단일 *map* 필드가 있는 Lua 테이블.
- [RESP 집합 응답](../reference/protocol-spec.md#sets) -> 집합의 요소를 필드로 나타내고 각각 Lua 불리언 값 `true`를 갖는 Lua 테이블이 들어 있는 단일 *set* 필드가 있는 Lua 테이블.
- [RESP3 null](../reference/protocol-spec.md#nulls) -> Lua `nil`.
- [RESP3 true 응답](../reference/protocol-spec.md#booleans) -> Lua true 불리언 값.
- [RESP3 false 응답](../reference/protocol-spec.md#booleans) -> Lua false 불리언 값.
- [RESP3 double 응답](../reference/protocol-spec.md#doubles) -> double 값을 나타내는 Lua 숫자가 들어 있는 단일 *double* 필드가 있는 Lua 테이블.
- [RESP3 큰 수 응답](../reference/protocol-spec.md#big-numbers) -> 큰 수 값을 나타내는 Lua 문자열이 들어 있는 단일 *big_number* 필드가 있는 Lua 테이블.
- [Redis verbatim 문자열 응답](../reference/protocol-spec.md#verbatim-strings) -> 단일 *verbatim_string* 필드가 있는 Lua 테이블. 이 필드에는 verbatim 문자열과 그 형식을 각각 나타내는 *string*과 *format* 두 필드가 있는 Lua 테이블이 들어 있음.

**참고:**
RESP3 [큰 수](../reference/protocol-spec.md#big-numbers) 및 [verbatim 문자열](../reference/protocol-spec.md#verbatim-strings) 응답은 Redis v7.0 이상에서만 지원됩니다.
또한 현재 RESP3의 [속성](../reference/protocol-spec.md#attributes), [스트리밍 문자열](../reference/protocol-spec.md#streamed-strings), [스트리밍 집계 데이터 타입](../reference/protocol-spec.md#streamed-aggregated-data-types)은 Redis Lua API에서 지원되지 않습니다.

### Lua에서 RESP3으로의 타입 변환

스크립트가 `redis.call()`이나 `redis.pcall()`을 호출할 때 [`redis.setresp()` 함수]로 응답에 설정한 프로토콜 버전과 관계없이, 사용자는 연결에 RESP3을 사용하도록(`HELLO 3` 명령으로) 옵트인할 수 있습니다.
들어오는 클라이언트 연결의 기본 프로토콜은 RESP2이지만, 스크립트는 사용자의 선호를 존중하고 적절한 타입의 RESP3 응답을 반환해야 합니다. 따라서 이 경우에는 [Lua에서 RESP2로의 타입 변환](#lua-to-resp2-type-conversion) 절에 지정된 규칙에 더하여 다음 규칙이 적용됩니다.

- Lua 불리언 -> [RESP3 불리언 응답](../reference/protocol-spec.md#booleans)(이는 RESP2와 비교하여 달라진 점입니다. RESP2에서는 불리언 Lua `true`를 반환하면 Redis 클라이언트에 숫자 1이 반환되고, `false`를 반환하면 `null`이 반환되었습니다).
- 연관 Lua 테이블로 설정된 단일 *map* 필드가 있는 Lua 테이블 -> [RESP3 맵 응답](../reference/protocol-spec.md#maps).
- 연관 Lua 테이블로 설정된 단일 *set* 필드가 있는 Lua 테이블 -> [RESP3 집합 응답](../reference/protocol-spec.md#sets). 값은 무엇으로든 설정할 수 있으며 어차피 버려집니다.
- 연관 Lua 테이블에 대한 단일 *double* 필드가 있는 Lua 테이블 -> [RESP3 double 응답](../reference/protocol-spec.md#doubles).
- Lua nil -> [RESP3 null](../reference/protocol-spec.md#nulls).

하지만 연결이 RESP2 프로토콜을 사용하도록 설정되어 있으면, 스크립트가 RESP3 타입의 응답을 반환하더라도 일반 명령의 경우와 마찬가지로 Redis가 응답을 RESP3에서 RESP2로 자동 변환합니다.
예를 들어 RESP2 연결에 RESP3 맵 타입을 반환하면, 응답은 RESP3 맵이 아니라 필드 이름과 값이 번갈아 나오는 평면 RESP2 배열로 변환됩니다.

## 스크립팅에 대한 추가 참고 사항

### 스크립트 안에서 `SELECT` 사용하기

일반적인 클라이언트 연결에서처럼 Lua 스크립트에서 [`SELECT`](https://redis.io/docs/latest/commands/select/) 명령을 호출할 수 있습니다.
하지만 Redis 버전 2.8.11과 2.8.12 사이에 동작의 미묘한 측면 하나가 바뀌었습니다.
Redis 버전 2.8.12 이전에는 Lua 스크립트가 선택한 데이터베이스가 이를 호출한 클라이언트 연결의 *현재 데이터베이스로 설정*되었습니다.
Redis 버전 2.8.12부터는 Lua 스크립트가 선택한 데이터베이스가 스크립트의 실행 컨텍스트에만 영향을 주고, 스크립트를 호출한 클라이언트가 선택한 데이터베이스는 수정하지 않습니다.
이전 동작은 본질적으로 Redis의 복제와 호환되지 않고 버그를 일으켰으므로, 패치 수준 릴리스 사이의 이러한 의미 변경이 필요했습니다.

## 런타임 라이브러리 {#runtime-libraries}

Redis Lua 런타임 컨텍스트에는 항상 미리 가져온 여러 라이브러리가 함께 제공됩니다.

다음 [표준 Lua 라이브러리](https://www.lua.org/manual/5.1/manual.html#5)를 사용할 수 있습니다.

- [*문자열 조작(string)* 라이브러리](https://www.lua.org/manual/5.1/manual.html#5.4)
- [*테이블 조작(table)* 라이브러리](https://www.lua.org/manual/5.1/manual.html#5.5)
- [*수학 함수(math)* 라이브러리](https://www.lua.org/manual/5.1/manual.html#5.6)
- [*운영 체제 기능(os)* 라이브러리](#os-library)

또한 다음 외부 라이브러리가 로드되어 스크립트에서 접근할 수 있습니다.

- [*struct* 라이브러리](#struct-library)
- [*cjson* 라이브러리](#cjson-library)
- [*cmsgpack* 라이브러리](#cmsgpack-library)
- [*bitop* 라이브러리](#bitop-library)

### *os* 라이브러리 {#os-library}

- 도입 버전: 7.4
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

*os*는 날짜, 시간, 시스템 명령을 다루는 함수 집합을 제공합니다.
자세한 내용은 [운영 체제 기능](https://www.lua.org/manual/5.1/manual.html#5.8)에서 확인할 수 있습니다.
샌드박스 보안을 위해 현재 다음 os 함수만 노출된다는 점에 유의하세요.

- `os.clock()`

### *struct* 라이브러리 {#struct-library}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

*struct*는 Lua에서 C와 비슷한 구조체를 패킹하고 언패킹하는 라이브러리입니다.
다음 함수를 제공합니다.

- [`struct.pack()`](#struct.pack)
- [`struct.unpack()`](#struct.unpack)
- [`struct.size()`](#struct.size)

*struct*의 모든 함수는 첫 번째 인수로 [형식 문자열](#struct-formats)을 받습니다.

#### *struct* 형식 {#struct-formats}

다음은 *struct*의 함수에 유효한 형식 문자열입니다.

- `>`: 빅 엔디언
- `<`: 리틀 엔디언
- `![num]`: 정렬
- `x`: 패딩
- `b/B`: 부호 있는/부호 없는 byte
- `h/H`: 부호 있는/부호 없는 short
- `l/L`: 부호 있는/부호 없는 long
- `T`: size_t
- `i/In`: 크기가 *n*인 부호 있는/부호 없는 정수(기본값은 int의 크기)
- `cn`: *n*개 문자의 시퀀스(문자열에서/문자열로). 패킹할 때 n == 0은
    전체 문자열을 의미하고, 언패킹할 때 n == 0은 이전에 읽은 숫자를
    문자열의 길이로 사용함을 의미합니다.
- `s`: 0으로 끝나는 문자열
- `f`: float
- `d`: double
- ` `(공백): 무시됨

#### `struct.pack(x)` {#struct.pack}

이 함수는 값에서 struct로 인코딩된 문자열을 반환합니다.
첫 번째 인수로 [*struct* 형식 문자열](#struct-formats)을 받고, 그 뒤에 인코딩할 값을 받습니다.

사용 예:

```
redis> EVAL "return struct.pack('HH', 1, 2)" 0
"\x01\x00\x02\x00"
```

#### `struct.unpack(x)` {#struct.unpack}

이 함수는 struct에서 디코딩된 값을 반환합니다.
첫 번째 인수로 [*struct* 형식 문자열](#struct-formats)을 받고, 그 뒤에 인코딩된 struct의 문자열을 받습니다.

사용 예:

```
redis> EVAL "return { struct.unpack('HH', ARGV[1]) }" 0 "\x01\x00\x02\x00"
1) (integer) 1
2) (integer) 2
3) (integer) 5
```

#### `struct.size(x)` {#struct.size}

이 함수는 struct의 크기를 바이트 단위로 반환합니다.
유일한 인수로 [*struct* 형식 문자열](#struct-formats)을 받습니다.

사용 예:

```
redis> EVAL "return struct.size('HH')" 0
(integer) 4
```

### *cjson* 라이브러리 {#cjson-library}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

*cjson* 라이브러리는 Lua에서 빠른 [JSON](https://json.org) 인코딩과 디코딩을 제공합니다.
다음 함수를 제공합니다.

#### `cjson.encode(x)` {#cjson.encode}

이 함수는 인수로 제공된 Lua 데이터 타입에 대해 JSON으로 인코딩된 문자열을 반환합니다.

사용 예:

```
redis> EVAL "return cjson.encode({ ['foo'] = 'bar' })" 0
"{\"foo\":\"bar\"}"
```

#### `cjson.decode(x)` {#cjson.decode()}

이 함수는 인수로 제공된 JSON 인코딩 문자열에서 Lua 데이터 타입을 반환합니다.

사용 예:

```
redis> EVAL "return cjson.decode(ARGV[1])['foo']" 0 '{"foo":"bar"}'
"bar"
```

### *cmsgpack* 라이브러리 {#cmsgpack-library}

- 도입 버전: 2.6.0
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

*cmsgpack* 라이브러리는 Lua에서 빠른 [MessagePack](https://msgpack.org/index.html) 인코딩과 디코딩을 제공합니다.
다음 함수를 제공합니다.

#### `cmsgpack.pack(x)` {#cmsgpack.pack()}

이 함수는 인수로 받은 Lua 데이터 타입의 패킹된 문자열 인코딩을 반환합니다.

사용 예:

```
redis> EVAL "return cmsgpack.pack({'foo', 'bar', 'baz'})" 0
"\x93\xa3foo\xa3bar\xa3baz"
```

#### `cmsgpack.unpack(x)` {#cmsgpack.unpack()}

이 함수는 입력 문자열 인수를 디코딩하여 언패킹된 값을 반환합니다.

사용 예:

```
redis> EVAL "return cmsgpack.unpack(ARGV[1])" 0 "\x93\xa3foo\xa3bar\xa3baz"
1) "foo"
2) "bar"
3) "baz"
```

### *bit* 라이브러리 {#bitop-library}

- 도입 버전: 2.8.18
- 스크립트에서 사용 가능: 예
- 함수에서 사용 가능: 예

*bit* 라이브러리는 숫자에 대한 비트 연산을 제공합니다.
문서는 [Lua BitOp 문서](http://bitop.luajit.org/api.html)에 있습니다.
다음 함수를 제공합니다.

#### `bit.tobit(x)` {#bit.tobit()}

숫자를 비트 연산의 숫자 범위로 정규화하여 반환합니다.

사용 예:

```
redis> EVAL 'return bit.tobit(1)' 0
(integer) 1
```

#### `bit.tohex(x [,n])` {#bit.tohex()}

첫 번째 인수를 16진수 문자열로 변환합니다. 16진수 자릿수는 선택적 두 번째 인수의 절댓값으로 지정합니다.

사용 예:

```
redis> EVAL 'return bit.tohex(422342)' 0
"000671c6"
```

#### `bit.bnot(x)` {#bit.bnot()}

인수의 비트 **not**을 반환합니다.

#### `bit.bnot(x)` `bit.bor(x1 [,x2...])`, `bit.band(x1 [,x2...])` 및 `bit.bxor(x1 [,x2...])` {#bit.ops}

모든 인수의 비트 **or**, 비트 **and** 또는 비트 **xor**를 반환합니다.
인수를 두 개보다 많이 사용할 수 있다는 점에 유의하세요.

사용 예:

```
redis> EVAL 'return bit.bor(1,2,4,8,16,32,64,128)' 0
(integer) 255
```

#### `bit.lshift(x, n)`, `bit.rshift(x, n)` 및 `bit.arshift(x, n)` {#bit.shifts}

첫 번째 인수를 두 번째 인수로 지정한 비트 수만큼 비트 논리 **왼쪽 시프트**, 비트 논리 **오른쪽 시프트** 또는 비트 **산술 오른쪽 시프트**한 값을 반환합니다.

#### `bit.rol(x, n)` 및 `bit.ror(x, n)` {#bit.ro}

첫 번째 인수를 두 번째 인수로 지정한 비트 수만큼 비트 **왼쪽 회전** 또는 비트 **오른쪽 회전**한 값을 반환합니다.
한쪽으로 밀려난 비트는 다른 쪽으로 다시 들어옵니다.

#### `bit.bswap(x)` {#bit.bswap()}

인수의 바이트를 맞바꾸어 반환합니다.
리틀 엔디언 32비트 숫자를 빅 엔디언 32비트 숫자로, 또는 그 반대로 변환하는 데 사용할 수 있습니다.
