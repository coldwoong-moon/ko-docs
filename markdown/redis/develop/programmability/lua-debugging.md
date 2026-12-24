<!-- 원문: https://redis.io/docs/latest/develop/programmability/lua-debugging/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis에서 Lua 스크립트 디버깅하기

내장 Lua 디버거를 사용하는 방법

버전 3.2부터 Redis에는 완전한 Lua 디버거가 포함되어 있으며, 이를 사용하여
복잡한 Redis 스크립트를 작성하는 작업을 훨씬 단순하게 만들 수 있습니다.

LDB라는 코드명의 Redis Lua 디버거에는 다음과 같은 중요한 기능이 있습니다.

- 서버-클라이언트 모델을 사용하는 원격 디버거입니다.
    Redis 서버가 디버깅 서버 역할을 하고, 기본 클라이언트는 `redis-cli`입니다.
    하지만 서버가 구현하는 단순한 프로토콜을 따라 다른 클라이언트를 개발할 수 있습니다.
- 기본적으로 모든 새 디버깅 세션은 포크된 세션입니다.
    즉 Redis Lua 스크립트를 디버깅하는 동안 서버가 차단되지 않으며, 개발에 사용하거나 여러 디버깅 세션을 병렬로 실행할 수 있습니다.
    이는 또한 스크립트 디버깅 세션이 끝난 후 변경 사항이 **롤백됨**을 의미하므로, 이전 디버깅 세션과 정확히 같은 Redis 데이터 집합을 사용하여 새 디버깅 세션을 다시 시작할 수 있습니다.
- 데이터 집합의 변경 사항을 유지할 수 있도록, 요청 시 대체 동기(포크하지 않는) 디버깅 모델을 사용할 수 있습니다.
    이 모드에서는 디버깅 세션이 활성화된 동안 서버가 차단됩니다.
- 단계별 실행 지원.
- 정적 및 동적 중단점 지원.
- 디버깅하는 스크립트에서 디버거 콘솔로의 로깅 지원.
- Lua 변수 검사.
- 스크립트가 실행하는 Redis 명령 추적.
- Redis 및 Lua 값을 보기 좋게 출력.
- 무한 루프와 긴 실행 감지. 감지하면 중단점을 시뮬레이션합니다.

## 빠른 시작

Lua 디버거를 시작하는 간단한 방법은 다음 소개 동영상을 보는
것입니다.

<iframe width="560" height="315" src="https://www.youtube.com/embed/IMvRfStaoyM" frameborder="0" allowfullscreen></iframe>

> 중요 참고: Redis 프로덕션 서버를 사용하여 Lua 스크립트를 디버깅하지 않도록 하세요.

대신 개발 서버를 사용하세요.
또한 동기 디버깅 모드(기본값이 아님)를 사용하면 디버깅 세션이 지속되는 동안 내내 Redis 서버가 차단된다는 점에 유의하세요.

`redis-cli`를 사용하여 새 디버깅 세션을 시작하려면 다음과 같이 합니다.

1. 선호하는 편집기로 파일에 스크립트를 만듭니다. `/tmp/script.lua`에 있는 Redis Lua 스크립트를 편집하고 있다고 가정하겠습니다.
2. 다음 명령으로 디버깅 세션을 시작합니다.

    ./redis-cli --ldb --eval /tmp/script.lua

`redis-cli`의 `--eval` 옵션을 사용하면 다음 예제와 같이 쉼표로 구분하여 키 이름과 인수를 스크립트에 전달할 수 있습니다.

```
./redis-cli --ldb --eval /tmp/script.lua mykey somekey , arg1 arg2
```

`redis-cli`가 더 이상 일반 명령을 받지 않고, 대신 도움말 화면을 출력하고
수정되지 않은 디버깅 명령을 Redis에 직접 전달하는 특수 모드로
들어갑니다.

Redis 디버거에 전달되지 않는 명령은 다음뿐입니다.

- `quit` -- 디버깅 세션을 종료합니다.
    모든 중단점을 제거하고 `continue` 디버깅 명령을 사용하는 것과 같습니다.
    또한 이 명령은 `redis-cli`에서 나갑니다.
- `restart` -- 디버깅 세션이 처음부터 다시 시작되며, **파일에서 스크립트의 새 버전을 다시 로드합니다**.
    따라서 일반적인 디버깅 주기는 어느 정도 디버깅한 후 스크립트를 수정하고, `restart`를 호출하여 새 스크립트 변경 사항으로 디버깅을 다시 시작하는 것입니다.
- `help` -- 이 명령은 Redis Lua 디버거에 전달되며, 디버거는 다음과 같은 명령 목록을 출력합니다.

```
lua debugger> help
Redis Lua debugger help:
[h]elp               Show this help.
[s]tep               Run current line and stop again.
[n]ext               Alias for step.
[c]ontinue           Run till next breakpoint.
[l]ist               List source code around current line.
[l]ist [line]        List source code around [line].
                     line = 0 means: current position.
[l]ist [line] [ctx]  In this form [ctx] specifies how many lines
                     to show before/after [line].
[w]hole              List all source code. Alias for 'list 1 1000000'.
[p]rint              Show all the local variables.
[p]rint <var>        Show the value of the specified variable.
                     Can also show global vars KEYS and ARGV.
[b]reak              Show all breakpoints.
[b]reak <line>       Add a breakpoint to the specified line.
[b]reak -<line>      Remove breakpoint from the specified line.
[b]reak 0            Remove all breakpoints.
[t]race              Show a backtrace.
[e]val <code>        Execute some Lua code (in a different callframe).
[r]edis <cmd>        Execute a Redis command.
[m]axlen [len]       Trim logged Redis replies and Lua var dumps to len.
                     Specifying zero as <len> means unlimited.
[a]bort              Stop the execution of the script. In sync
                     mode dataset changes will be retained.

Debugger functions you can call from Lua scripts:
redis.debug()        Produce logs in the debugger console.
redis.breakpoint()   Stop execution as if there was a breakpoint in the
                     next line of code.
```

디버거를 시작하면 **스테핑 모드**로 시작한다는 점에 유의하세요.
실제로 무언가를 하는 스크립트의 첫 번째 줄에서, 그 줄을 실행하기 전에 멈춥니다.

이 시점부터는 보통 `step`을 호출하여 줄을 실행하고 다음 줄로 이동합니다.
한 단계씩 진행하는 동안 Redis는 다음 예제와 같이 서버가 실행한 모든 명령을 보여 줍니다.

```
* Stopped at 1, stop reason = step over
-> 1   redis.call('ping')
lua debugger> step
<redis> ping
<reply> "+PONG"
* Stopped at 2, stop reason = step over
```

`<redis>`와 `<reply>` 줄은 방금 실행한 줄이 실행한 명령과 서버의 응답을
보여 줍니다. 이는 스테핑 모드에서만 일어난다는 점에 유의하세요.
`continue`를 사용하여 다음 중단점까지 스크립트를 실행하면 출력이 너무 많아지지 않도록 명령이 화면에 표시되지 않습니다.

## 디버깅 세션 종료

스크립트가 자연스럽게 종료되면 디버깅 세션이 끝나고 `redis-cli`는
디버깅하지 않는 일반 모드로 돌아갑니다. 평소처럼 `restart` 명령을 사용하여
세션을 다시 시작할 수 있습니다.

디버깅 세션을 중지하는 또 다른 방법은 `Ctrl+C`를 눌러 `redis-cli`를 수동으로
중단하는 것입니다. `redis-cli`와 `redis-server` 사이의 연결을 끊는 모든
이벤트도 디버깅 세션을 중단한다는 점에
유의하세요.

서버가 종료되면 포크된 모든 디버깅 세션이
종료됩니다.

## 디버깅 명령 줄여 쓰기

디버깅은 매우 반복적인 작업일 수 있습니다. 이런 이유로 모든 Redis 디버거
명령은 서로 다른 문자로 시작하며, 첫 글자 하나만 사용하여 명령을
가리킬 수 있습니다.

예를 들어 `step`을 입력하는 대신 `s`만 입력할 수 있습니다.

## 중단점

온라인 도움말에 설명된 것처럼 중단점을 추가하고 제거하는 것은 간단합니다.
`b 1 2 3 4`를 사용하면 1, 2, 3, 4번 줄에 중단점을 추가합니다.
`b 0` 명령은 모든 중단점을 제거합니다. 제거하려는 중단점이 있는 줄 번호 앞에
빼기 기호를 붙여 인수로 사용하면 선택한 중단점을 제거할 수 있습니다.
예를 들어 `b -3`은 3번 줄의 중단점을 제거합니다.

지역 변수 선언이나 주석처럼 Lua가 절대 실행하지 않는 줄에 중단점을 추가하면 동작하지 않는다는 점에 유의하세요.
중단점은 추가되지만 스크립트의 이 부분은 절대 실행되지 않으므로 프로그램이 멈추지 않습니다.

## 동적 중단점

`breakpoint` 명령을 사용하면 특정 줄에 중단점을 추가할 수 있습니다. 하지만 때로는
특별한 일이 발생했을 때만 프로그램 실행을 멈추고 싶을 수 있습니다. 그렇게
하려면 Lua 스크립트 안에서 `redis.breakpoint()` 함수를 사용할 수 있습니다.
호출하면 다음에 실행될 줄에 중단점이 있는 것처럼
시뮬레이션합니다.

```
if counter > 10 then redis.breakpoint() end
```

이 기능은 디버깅할 때 매우 유용합니다. 주어진 조건을 만날 때까지
스크립트 실행을 여러 번 수동으로 계속하지 않아도
되기 때문입니다.

## 동기 모드

앞에서 설명한 것처럼 기본적으로 LDB는 디버깅하는 동안 스크립트가 수행한 모든
데이터 변경을 롤백하는 포크된 세션을 사용합니다. 디버깅 중에는 보통
결정성이 있는 것이 좋습니다. 그래야 데이터베이스 내용을 원래 상태로
재설정하지 않고도 연속된 디버깅 세션을 시작할 수
있습니다.

하지만 특정 버그를 추적하려면 각 디버깅 세션이 키 공간에 수행한 변경을
유지하고 싶을 수 있습니다. 이것이 좋은 생각인 경우에는 `redis-cli`에서 특수
옵션 `ldb-sync-mode`를 사용하여 디버거를 시작해야 합니다.

```
./redis-cli --ldb-sync-mode --eval /tmp/script.lua
```

> 참고: 이 모드에서는 디버깅 세션 중에 Redis 서버에 접근할 수 없으므로 주의해서 사용하세요.

이 특수 모드에서 `abort` 명령은 데이터 집합에 수행한 변경을 유지하면서 스크립트를 중간에 멈출 수 있습니다.
이는 디버깅 세션을 정상적으로 끝내는 것과 다르다는 점에 유의하세요.
`redis-cli`를 그냥 중단하면 스크립트가 완전히 실행된 다음 세션이 종료됩니다.
반면 `abort`를 사용하면 스크립트 실행을 중간에 중단하고 필요하면 새 디버깅 세션을 시작할 수 있습니다.

## 스크립트에서 로깅하기

`redis.debug()` 명령은 디버그 콘솔에 무언가를 로깅하기 위해 Redis Lua
스크립트 안에서 호출할 수 있는 강력한 디버깅
기능입니다.

```
lua debugger> list
-> 1   local a = {1,2,3}
   2   local b = false
   3   redis.debug(a,b)
lua debugger> continue
<debug> line 3: {1; 2; 3}, false
```

디버깅 세션 외부에서 스크립트를 실행하면 `redis.debug()`는 아무 효과가 없습니다.
이 함수는 여러 인수를 받으며, 출력에서는 쉼표와 공백으로 구분된다는 점에 유의하세요.

스크립트를 디버깅하는 프로그래머가 값을 쉽게 관찰할 수 있도록 테이블과 중첩된 테이블이 올바르게 표시됩니다.

## `print`와 `eval`로 프로그램 상태 검사하기

`redis.debug()` 함수를 사용하여 Lua 스크립트 안에서 직접 값을 출력할 수 있지만,
한 단계씩 진행하는 동안이나 중단점에서 멈췄을 때 프로그램의 지역 변수를
관찰하는 것이 유용한 경우가 많습니다.

`print` 명령이 바로 그 일을 하며, 현재 호출 프레임에서 시작하여 이전 프레임을
거쳐 최상위 수준까지 호출 프레임에서 조회를 수행합니다. 즉 Lua 스크립트
안의 중첩된 함수에 있더라도 `print foo`를 사용하여 호출한 함수의 컨텍스트에서
`foo`의 값을 볼 수 있습니다. 변수 이름 없이 호출하면 `print`는 모든 변수와
각각의 값을 출력합니다.

`eval` 명령은 **현재 호출 프레임의 컨텍스트 외부에서** 작은 Lua 스크립트 조각을 실행합니다(현재 Lua 내부 구조에서는 현재 호출 프레임의 컨텍스트 안에서 평가할 수 없습니다).
하지만 이 명령을 사용하여 Lua 함수를 테스트할 수 있습니다.

```
lua debugger> e redis.sha1hex('foo')
<retval> "0beec7b5ea3f0fdbc95d0dd47f3c5bc275da8a33"
```

## 디버깅 클라이언트

LDB는 Redis 서버가 [RESP](../reference/protocol-spec.md)를 사용하여 통신하는 디버깅 서버 역할을 하는 클라이언트-서버 모델을 사용합니다. `redis-cli`가 기본 디버그 클라이언트이지만, 다음 조건 중 하나를 충족하면 어떤 클라이언트든 디버깅에 사용할 수 있습니다.

1. 클라이언트가 디버그 모드를 설정하고 디버그 세션을 제어하는 네이티브 인터페이스를 제공합니다.
2. 클라이언트가 RESP를 통해 임의의 명령을 보내는 인터페이스를 제공합니다.
3. 클라이언트가 Redis 서버에 원시 메시지를 보낼 수 있습니다.

예를 들어 [ZeroBrane Studio](http://studio.zerobrane.com/)용 [Redis 플러그인](https://redis.com/blog/zerobrane-studio-plugin-for-redis-lua-scripts)은 [redis-lua](https://github.com/nrk/redis-lua)를 사용하여 LDB와 통합됩니다. 다음 Lua 코드는 플러그인이 이를 달성하는 방법을 단순화한 예제입니다.

```lua
local redis = require 'redis'

-- add LDB's Continue command
redis.commands['ldbcontinue'] = redis.command('C')

-- script to be debugged
local script = [[
  local x, y = tonumber(ARGV[1]), tonumber(ARGV[2])
  local result = x * y
  return result
]]

local client = redis.connect('127.0.0.1', 6379)
client:script("DEBUG", "YES")
print(unpack(client:eval(script, 0, 6, 9)))
client:ldbcontinue()
```
