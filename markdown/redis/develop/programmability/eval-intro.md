<!-- 원문: https://redis.io/docs/latest/develop/programmability/eval-intro/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Lua로 스크립팅하기

Redis에서 Lua 실행하기

Redis에서는 사용자가 서버에 Lua 스크립트를 업로드하고 실행할 수 있습니다.
스크립트는 프로그래밍 방식의 제어 구조를 사용할 수 있으며, 실행하는 동안 대부분의 [명령](https://redis.io/docs/latest/commands/)을 사용하여 데이터베이스에 접근할 수 있습니다.
스크립트는 서버에서 실행되므로 스크립트에서 데이터를 읽고 쓰는 것은 매우 효율적입니다.

Redis는 스크립트의 원자적 실행을 보장합니다.
스크립트를 실행하는 동안 전체 실행 시간에 걸쳐 모든 서버 활동이 차단됩니다.
이러한 의미 체계는 스크립트의 모든 효과가 아직 일어나지 않았거나 이미 일어났음을 의미합니다.

스크립팅은 많은 경우에 유용할 수 있는 여러 특성을 제공합니다.
여기에는 다음이 포함됩니다.

- 데이터가 있는 곳에서 로직을 실행하여 지역성을 제공합니다. 데이터 지역성은 전체 지연 시간을 줄이고 네트워킹 리소스를 절약합니다.
- 스크립트의 원자적 실행을 보장하는 블로킹 의미 체계.
- Redis에 없거나 Redis의 일부가 되기에는 너무 특수한 간단한 기능들을 조합할 수 있게 합니다.

Lua를 사용하면 애플리케이션 로직의 일부를 Redis 내부에서 실행할 수 있습니다.
이러한 스크립트는 여러 키에 걸쳐 조건부 업데이트를 수행할 수 있으며, 여러 다른 데이터 타입을 원자적으로 결합할 수도 있습니다.

스크립트는 Redis에서 내장된 실행 엔진이 실행합니다.
현재 Redis는 단일 스크립팅 엔진인 [Lua 5.1](https://www.lua.org/) 인터프리터를 지원합니다.
전체 문서는 [Redis Lua API 레퍼런스](lua-api.md) 페이지를 참고하세요.

서버가 실행하기는 하지만 Eval 스크립트는 클라이언트 쪽 애플리케이션의 일부로 간주되므로, 이름이 지정되거나 버전이 관리되거나 영속화되지 않습니다.
따라서 (서버 재시작, 복제본으로의 장애 조치 등의 이후에) 스크립트가 없으면 애플리케이션이 언제든지 모든 스크립트를 다시 로드해야 할 수 있습니다.
버전 7.0부터 [Redis 함수](functions-intro.md)는 추가로 프로그래밍한 로직으로 서버 자체를 확장할 수 있는, 프로그래밍 기능에 대한 대안적 접근 방식을 제공합니다.

## 시작하기

[`EVAL`](https://redis.io/docs/latest/commands/eval/) 명령을 사용하여 Redis 스크립팅을 시작하겠습니다.

첫 번째 예제는 다음과 같습니다.

```
> EVAL "return 'Hello, scripting!'" 0
"Hello, scripting!"
```

이 예제에서 [`EVAL`](https://redis.io/docs/latest/commands/eval/)은 두 개의 인수를 받습니다.
첫 번째 인수는 스크립트의 Lua 소스 코드로 구성된 문자열입니다.
스크립트에는 Lua 함수의 정의를 포함할 필요가 없습니다.
이는 Redis 엔진의 컨텍스트에서 실행되는 Lua 프로그램일 뿐입니다.

두 번째 인수는 스크립트 본문 뒤에 세 번째 인수부터 이어지는, Redis 키 이름을 나타내는 인수의 개수입니다.
이 예제에서는 키 이름이든 아니든 스크립트에 인수를 제공하지 않았으므로 값 *0*을 사용했습니다.

## 스크립트 매개변수화

매우 권장하지 않지만, 애플리케이션이 필요에 따라 스크립트 소스 코드를 동적으로 생성하도록 할 수 있습니다.
예를 들어 애플리케이션은 완전히 다르지만 동시에 완벽하게 동일한 다음 두 스크립트를 보낼 수 있습니다.

```
redis> EVAL "return 'Hello'" 0
"Hello"
redis> EVAL "return 'Scripting!'" 0
"Scripting!"
```

Redis가 이 작동 방식을 차단하지는 않지만, 스크립트 캐시 고려 사항 때문에 이는 안티패턴입니다(자세한 내용은 아래에서 설명합니다).
애플리케이션이 같은 스크립트의 미묘한 변형을 생성하게 하는 대신, 스크립트를 매개변수화하고 실행하는 데 필요한 인수를 전달할 수 있습니다.

다음 예제는 매개변수화를 통해 위와 같은 효과를 얻는 방법을 보여 줍니다.

```
redis> EVAL "return ARGV[1]" 0 Hello
"Hello"
redis> EVAL "return ARGV[1]" 0 Parameterization!
"Parameterization!"
```

이 시점에서 Redis가 키 이름인 입력 인수와 그렇지 않은 입력 인수를 구분한다는 점을 이해하는 것이 중요합니다.

Redis에서 키 이름은 단순한 문자열이지만, 다른 문자열 값과 달리 데이터베이스의 키를 나타냅니다.
키 이름은 Redis의 기본 개념이며 Redis 클러스터 작동의 기초입니다.

**중요:**
독립형 배포와 클러스터 배포 모두에서 스크립트가 올바르게 실행되도록 하려면, 스크립트가 접근하는 모든 키 이름을 입력 키 인수로 명시적으로 제공해야 합니다.
스크립트는 입력 인수로 이름이 주어진 키에**만** 접근**해야 합니다**.
스크립트는 프로그래밍 방식으로 생성된 이름이나 데이터베이스에 저장된 데이터 구조의 내용을 기반으로 한 이름의 키에 **절대** 접근**해서는 안 됩니다**.

키 이름이 아닌 함수의 모든 입력은 일반 입력 인수입니다.

위 예제에서 *Hello*와 *Parameterization!*은 모두 스크립트의 일반 입력 인수입니다.
스크립트가 어떤 키도 건드리지 않으므로, 키 이름 인수가 없음을 지정하기 위해 숫자 인수 *0*을 사용합니다.
실행 컨텍스트는 [_KEYS_](lua-api.md#the-keys-global-variable)와 [_ARGV_](lua-api.md#the-argv-global-variable) 전역 런타임 변수를 통해 스크립트에서 인수를 사용할 수 있게 합니다.
_KEYS_ 테이블은 실행 전에 스크립트에 제공된 모든 키 이름 인수로 미리 채워지며, _ARGV_ 테이블은 일반 인수에 대해 비슷한 역할을 합니다.

다음은 스크립트의 *KEYS*와 _ARGV_ 런타임 전역 변수 사이에 입력 인수가 어떻게 분배되는지 보여 줍니다.

```
redis> EVAL "return { KEYS[1], KEYS[2], ARGV[1], ARGV[2], ARGV[3] }" 2 key1 key2 arg1 arg2 arg3
1) "key1"
2) "key2"
3) "arg1"
4) "arg2"
5) "arg3"
```

**참고:**
위에서 볼 수 있듯이 Lua의 테이블 배열은 [RESP2 배열 응답](../reference/protocol-spec.md)으로 반환되므로, 클라이언트 라이브러리가 이를 프로그래밍 언어의 기본 배열 데이터 타입으로 변환할 가능성이 높습니다.
더 관련 있는 정보는 [데이터 타입 변환](lua-api.md#data-type-conversion) 규칙을 참고하세요.

## 스크립트에서 Redis와 상호 작용하기

[`redis.call()`](lua-api.md#redis.call) 또는 [`redis.pcall()`](lua-api.md#redis.pcall)을 통해 Lua 스크립트에서 Redis 명령을 호출할 수 있습니다.

둘은 거의 동일합니다.
둘 다 제공된 인수가 올바른 형식의 명령을 나타내면 해당 인수와 함께 Redis 명령을 실행합니다.
그러나 두 함수의 차이점은 런타임 오류(예: 구문 오류)를 처리하는 방식에 있습니다.
`redis.call()` 함수를 호출할 때 발생한 오류는 이를 실행한 클라이언트에 직접 반환됩니다.
반대로 `redis.pcall()` 함수를 호출할 때 발생한 오류는 처리할 수 있도록 스크립트의 실행 컨텍스트로 반환됩니다.

예를 들어 다음을 살펴보세요.

```
> EVAL "return redis.call('SET', KEYS[1], ARGV[1])" 1 foo bar
OK
```

위 스크립트는 키 이름 하나와 값 하나를 입력 인수로 받습니다.
실행되면 스크립트는 [`SET`](https://redis.io/docs/latest/commands/set/) 명령을 호출하여 입력 키 *foo*를 문자열 값 "bar"로 설정합니다.

## 스크립트 캐시

지금까지는 [`EVAL`](https://redis.io/docs/latest/commands/eval/) 명령을 사용하여 스크립트를 실행했습니다.

[`EVAL`](https://redis.io/docs/latest/commands/eval/)을 호출할 때마다 요청에 스크립트의 소스 코드도 포함합니다.
같은 매개변수화된 스크립트 집합을 실행하기 위해 [`EVAL`](https://redis.io/docs/latest/commands/eval/)을 반복해서 호출하면 네트워크 대역폭이 낭비되고 Redis에도 약간의 오버헤드가 발생합니다.
당연히 네트워크와 컴퓨팅 리소스를 절약하는 것이 중요하므로, Redis는 대신 스크립트를 위한 캐싱 메커니즘을 제공합니다.

[`EVAL`](https://redis.io/docs/latest/commands/eval/)로 실행하는 모든 스크립트는 서버가 유지하는 전용 캐시에 저장됩니다.
캐시의 내용은 스크립트의 SHA1 다이제스트 합으로 구성되므로, 스크립트의 SHA1 다이제스트 합은 캐시에서 해당 스크립트를 고유하게 식별합니다.
[`EVAL`](https://redis.io/docs/latest/commands/eval/)을 실행한 다음 [`INFO`](https://redis.io/docs/latest/commands/info/)를 호출하여 이 동작을 확인할 수 있습니다.
새 스크립트를 실행할 때마다 _used_memory_scripts_eval_ 및 _number_of_cached_scripts_ 메트릭이 증가하는 것을 볼 수 있습니다.

위에서 언급했듯이 동적으로 생성된 스크립트는 안티패턴입니다.
애플리케이션 실행 중에 스크립트를 생성하면 이를 캐싱하느라 호스트의 메모리 리소스가 고갈될 수 있으며, 아마도 그렇게 될 것입니다.
대신 스크립트는 가능한 한 범용적이어야 하며 인수를 통해 맞춤 실행을 제공해야 합니다.

[`SCRIPT LOAD`](https://redis.io/docs/latest/commands/script-load/) 명령을 호출하고 소스 코드를 제공하면 스크립트가 서버의 캐시에 로드됩니다.
서버는 스크립트를 실행하지 않고 컴파일하여 서버의 캐시에 로드하기만 합니다.
로드한 후에는 서버가 반환한 SHA1 다이제스트로 캐싱된 스크립트를 실행할 수 있습니다.

다음은 캐싱된 스크립트를 로드한 다음 실행하는 예제입니다.

```
redis> SCRIPT LOAD "return 'Immabe a cached script'"
"c664a3bf70bd1d45c4284ffebb65a6f2299bfc9f"
redis> EVALSHA c664a3bf70bd1d45c4284ffebb65a6f2299bfc9f 0
"Immabe a cached script"
```

### 캐시 휘발성

Redis 스크립트 캐시는 **항상 휘발성**입니다.
데이터베이스의 일부로 간주되지 않으며 **영속화되지 않습니다**.
캐시는 서버가 다시 시작될 때, 복제본이 마스터 역할을 맡는 장애 조치 중에, 또는 [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/)로 명시적으로 지워질 수 있습니다.
즉, 캐싱된 스크립트는 일시적이며 캐시의 내용은 언제든지 손실될 수 있습니다.

스크립트를 사용하는 애플리케이션은 항상 [`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/)를 호출하여 스크립트를 실행해야 합니다.
스크립트의 SHA1 다이제스트가 캐시에 없으면 서버는 오류를 반환합니다.
예를 들면 다음과 같습니다.

```
redis> EVALSHA ffffffffffffffffffffffffffffffffffffffff 0
(error) NOSCRIPT No matching script
```

이 경우 애플리케이션은 먼저 [`SCRIPT LOAD`](https://redis.io/docs/latest/commands/script-load/)로 스크립트를 로드한 다음, [`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/)를 다시 한 번 호출하여 SHA1 합으로 캐싱된 스크립트를 실행해야 합니다.
대부분의 Redis 클라이언트는 이를 자동으로 수행하는 유틸리티 API를 이미 제공합니다.
구체적인 내용은 클라이언트의 문서를 참고하세요.

### 파이프라이닝 컨텍스트의 `EVALSHA`

[파이프라인 요청](../using-commands/pipelining.md)의 컨텍스트에서 [`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/)를 실행할 때는 특별히 주의해야 합니다.
파이프라인 요청의 명령은 전송된 순서대로 실행되지만, 그 사이에 다른 클라이언트의 명령이 끼어들어 실행될 수 있습니다.
이 때문에 파이프라인 요청에서 `NOSCRIPT` 오류가 반환될 수 있지만 이를 처리할 수는 없습니다.

따라서 클라이언트 라이브러리의 구현은 파이프라인 컨텍스트에서 매개변수화된 일반 [`EVAL`](https://redis.io/docs/latest/commands/eval/)을 사용하도록 되돌아가야 합니다.

### 스크립트 캐시 의미 체계

정상 작동 중에 애플리케이션의 스크립트는 캐시에 무기한으로(즉, 서버가 다시 시작되거나 캐시가 플러시될 때까지) 남아 있도록 되어 있습니다.
그 근거는 잘 작성된 애플리케이션의 스크립트 캐시 내용은 계속해서 커질 가능성이 낮다는 것입니다.
수백 개의 캐싱된 스크립트를 사용하는 대규모 애플리케이션도 캐시 메모리 사용량 면에서 문제가 되지 않아야 합니다.

스크립트 캐시를 플러시하는 유일한 방법은 [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/) 명령을 명시적으로 호출하는 것입니다.
이 명령을 실행하면 스크립트 캐시를 *완전히 플러시*하여 지금까지 실행한 모든 스크립트를 제거합니다.
일반적으로 이는 클라우드 환경에서 인스턴스를 다른 고객이나 애플리케이션을 위해 인스턴스화할 때만 필요합니다.

또한 이미 언급했듯이 Redis 인스턴스를 다시 시작하면 영속적이지 않은 스크립트 캐시가 플러시됩니다.
그러나 Redis 클라이언트의 관점에서 두 개의 서로 다른 명령 사이에 Redis 인스턴스가 다시 시작되지 않았음을 확인하는 방법은 두 가지뿐입니다.

- 서버와의 연결이 영속적이며 지금까지 한 번도 닫히지 않았습니다.
- 클라이언트가 [`INFO`](https://redis.io/docs/latest/commands/info/) 명령의 `run_id` 필드를 명시적으로 확인하여 서버가 다시 시작되지 않았고 여전히 같은 프로세스인지 확인합니다.

실질적으로 클라이언트는 관리자가 [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/) 명령을 명시적으로 호출하지 않는 한, 주어진 연결의 컨텍스트에서 캐싱된 스크립트가 존재한다고 보장된다고 가정하는 것이 훨씬 간단합니다.
Redis가 캐싱된 스크립트를 유지할 것이라고 사용자가 믿을 수 있다는 사실은 파이프라이닝 컨텍스트에서 의미상 유용합니다.

## `SCRIPT` 명령

Redis [`SCRIPT`](https://redis.io/docs/latest/commands/script/)는 스크립팅 하위 시스템을 제어하는 여러 방법을 제공합니다.
다음과 같습니다.

- [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/): 이 명령은 Redis가 스크립트 캐시를 플러시하도록 강제하는 유일한 방법입니다.
    같은 Redis 인스턴스가 다른 용도로 다시 할당되는 환경에서 가장 유용합니다.
    클라이언트 라이브러리의 스크립팅 기능 구현을 테스트하는 데도 도움이 됩니다.

- [`SCRIPT EXISTS`](https://redis.io/docs/latest/commands/script-exists/): 하나 이상의 SHA1 다이제스트를 인수로 받으면 이 명령은 *1*과 *0*의 배열을 반환합니다.
    *1*은 특정 SHA1이 스크립팅 캐시에 이미 있는 스크립트로 인식된다는 의미입니다. *0*은 이 SHA1을 가진 스크립트가 이전에 로드되지 않았다는(또는 적어도 [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/)를 마지막으로 호출한 이후로는 로드된 적이 없다는) 의미입니다.

- `SCRIPT LOAD script`: 이 명령은 지정된 스크립트를 Redis 스크립트 캐시에 등록합니다.
    스크립트를 실행할 필요 없이 [`EVALSHA`](https://redis.io/docs/latest/commands/evalsha/)가 실패하지 않도록 하려는 모든 상황(예: 파이프라인 안이나 [`MULTI`](https://redis.io/docs/latest/commands/multi/)/[`EXEC`](https://redis.io/docs/latest/commands/exec/) [트랜잭션](../using-commands/transactions.md)에서 호출할 때)에 유용한 명령입니다.

- [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/): 이 명령은 서버를 종료하는 것 외에 오래 실행되는 스크립트(느린 스크립트라고도 함)를 중단하는 유일한 방법입니다.
    스크립트의 실행 시간이 구성된 [최대 실행 시간](index.md#maximum-execution-time) 임곗값을 초과하면 느린 스크립트로 간주합니다.
    [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/) 명령은 실행 중에 데이터세트를 수정하지 않은 스크립트에만 사용할 수 있습니다(읽기 전용 스크립트를 중지하는 것은 스크립팅 엔진이 보장하는 원자성을 위반하지 않기 때문입니다).

- [`SCRIPT DEBUG`](https://redis.io/docs/latest/commands/script-debug/): 내장된 [Redis Lua 스크립트 디버거](lua-debugging.md)의 사용을 제어합니다.

## 스크립트 복제

독립형 배포에서는 *마스터*라고 하는 단일 Redis 인스턴스가 전체 데이터베이스를 관리합니다.
[클러스터 배포](../../operate/oss_and_stack/management/scaling.md)에는 샤딩된 데이터베이스를 관리하는 마스터가 최소 세 개 있습니다.
Redis는 [복제](../../operate/oss_and_stack/management/replication.md)를 사용하여 주어진 마스터에 대해 하나 이상의 복제본, 즉 정확한 사본을 유지합니다.

스크립트는 데이터를 수정할 수 있으므로, Redis는 일관성을 유지하기 위해 스크립트가 수행한 모든 쓰기 작업을 복제본에도 보내도록 합니다.
스크립트 복제에는 두 가지 개념적 접근 방식이 있습니다.

1. 원문 그대로 복제: 마스터가 스크립트의 소스 코드를 복제본에 보냅니다.
    그러면 복제본이 스크립트를 실행하고 쓰기 효과를 적용합니다.
    이 모드는 짧은 스크립트가 많은 명령을 생성하는 경우(예: _for_ 루프) 복제 대역폭을 절약할 수 있습니다.
    그러나 이 복제 모드에서는 복제본이 마스터가 수행한 것과 같은 작업을 다시 수행하므로 낭비입니다.
    더 중요한 점은 [모든 쓰기 스크립트가 결정적이어야](#scripts-with-deterministic-writes) 한다는 것입니다.
1. 효과 복제: 스크립트의 데이터 수정 명령만 복제됩니다.
    그러면 복제본은 스크립트를 실행하지 않고 명령을 실행합니다.
    네트워크 트래픽 측면에서는 더 길어질 수 있지만, 이 복제 모드는 정의상 결정적이므로 특별한 고려가 필요하지 않습니다.

효과 복제가 추가된 Redis 3.2 전까지는 원문 그대로의 스크립트 복제가 지원되는 유일한 모드였습니다.
_lua-replicate-commands_ 구성 지시문과 [`redis.replicate_commands()`](lua-api.md#redis.replicate_commands) Lua API를 사용하여 효과 복제를 활성화할 수 있습니다.

Redis 5.0에서 효과 복제가 기본 모드가 되었습니다.
Redis 7.0부터 원문 그대로 복제는 더 이상 지원되지 않습니다.

### 스크립트 대신 명령 복제하기

Redis 3.2부터 대안적인 복제 방법을 선택할 수 있습니다.
전체 스크립트를 복제하는 대신 스크립트가 생성한 쓰기 명령을 복제할 수 있습니다.
이를 **스크립트 효과 복제**라고 합니다.

**참고:**
Redis 5.0부터 스크립트 효과 복제가 기본 모드이므로 명시적으로 활성화할 필요가 없습니다.

이 복제 모드에서는 Lua 스크립트가 실행되는 동안 Redis가 Lua 스크립팅 엔진이 실행한 명령 중 실제로 데이터세트를 수정하는 모든 명령을 수집합니다.
스크립트 실행이 끝나면 스크립트가 생성한 명령 시퀀스를 [`MULTI`](https://redis.io/docs/latest/commands/multi/)/[`EXEC`](https://redis.io/docs/latest/commands/exec/) [트랜잭션](../using-commands/transactions.md)으로 감싸서 복제본과 AOF에 보냅니다.

이는 사용 사례에 따라 여러 면에서 유용합니다.

- 스크립트의 계산은 느리지만 효과를 몇 개의 쓰기 명령으로 요약할 수 있는 경우, 복제본에서나 AOF를 다시 로드할 때 스크립트를 다시 계산하는 것은 아까운 일입니다.
    이 경우 스크립트의 효과만 복제하는 것이 훨씬 좋습니다.
- 스크립트 효과 복제가 활성화되면 비결정적 함수에 대한 제한이 제거됩니다.
    예를 들어 스크립트의 어느 곳에서나 [`TIME`](https://redis.io/docs/latest/commands/time/) 또는 [`SRANDMEMBER`](https://redis.io/docs/latest/commands/srandmember/) 명령을 자유롭게 사용할 수 있습니다.
- 이 모드의 Lua PRNG는 호출할 때마다 무작위로 시드가 설정됩니다.

서버의 구성이나 기본값으로 이미 활성화되어 있지 않다면(Redis 7.0 이전), 스크립트가 쓰기를 수행하기 전에 다음 Lua 명령을 실행해야 합니다.

```lua
redis.replicate_commands()
```

[`redis.replicate_commands()`](lua-api.md#redis.replicate_commands) 함수는 스크립트 효과 복제가 활성화되면 *true*를 반환합니다.
그렇지 않고 스크립트가 이미 쓰기 명령을 호출한 후에 함수가 호출되면 *false*를 반환하고, 일반적인 전체 스크립트 복제를 사용합니다.

이 함수는 Redis 7.0부터 사용 중단되었으며, 여전히 호출할 수는 있지만 항상 성공합니다.

### 결정적 쓰기를 사용하는 스크립트

**참고:**
Redis 5.0부터 스크립트 복제는 기본적으로 원문 그대로가 아니라 효과 기반입니다.
Redis 7.0에서는 원문 그대로의 스크립트 복제가 완전히 제거되었습니다.
다음 섹션은 효과 기반 스크립트 복제를 사용하지 않는 Redis 7.0 미만 버전에만 적용됩니다.

스크립팅에서 중요한 부분은 결정적인 방식으로만 데이터베이스를 변경하는 스크립트를 작성하는 것입니다.
Redis 인스턴스에서 실행되는 스크립트는 버전 5.0까지는 기본적으로 결과 명령이 아니라 스크립트 자체를 보내는 방식으로 복제본과 AOF 파일에 전파됩니다.
스크립트는 원격 호스트에서(또는 AOF 파일을 다시 로드할 때) 다시 실행되므로, 데이터베이스에 대한 변경 사항을 재현할 수 있어야 합니다.

스크립트를 보내는 이유는 스크립트가 생성하는 여러 명령을 보내는 것보다 훨씬 빠른 경우가 많기 때문입니다.
클라이언트가 마스터에 많은 스크립트를 보내는 경우, 스크립트를 복제본/AOF용 개별 명령으로 변환하면 복제 링크나 추가 전용 파일에 너무 많은 대역폭이 필요하게 됩니다(또한 CPU도 너무 많이 사용합니다. 네트워크를 통해 받은 명령을 디스패치하는 것은 Lua 스크립트가 호출한 명령을 디스패치하는 것보다 Redis에 훨씬 더 많은 작업이기 때문입니다).

일반적으로 스크립트의 효과 대신 스크립트를 복제하는 것이 합리적이지만, 모든 경우에 그런 것은 아닙니다. 따라서 Redis 3.2부터 스크립팅 엔진은 스크립트 자체를 복제하는 대신, 스크립트 실행의 결과로 생기는 쓰기 명령 시퀀스를 복제할 수 있습니다.

이 섹션에서는 전체 스크립트를 보내어 스크립트를 원문 그대로 복제한다고 가정합니다.
이 복제 모드를 **원문 그대로의 스크립트 복제**라고 하겠습니다.

*전체 스크립트 복제* 접근 방식의 주요 단점은 스크립트가 다음 특성을 가져야 한다는 것입니다.
스크립트는 같은 입력 데이터세트가 주어지면 **항상** 같은 인수로 같은 Redis _쓰기_ 명령을 실행**해야 합니다**.
스크립트가 수행하는 작업은 스크립트 실행이 진행되는 동안이나 스크립트의 서로 다른 실행 사이에 변경될 수 있는 숨겨진(명시적이지 않은) 정보나 상태에 의존할 수 없습니다.
I/O 장치의 외부 입력에도 의존할 수 없습니다.

시스템 시간을 사용하거나, 임의의 값을 반환하는 Redis 명령(예: [`RANDOMKEY`](https://redis.io/docs/latest/commands/randomkey/))을 호출하거나, Lua의 난수 생성기를 사용하는 등의 행위는 일관되게 평가되지 않는 스크립트를 만들 수 있습니다.

스크립트의 결정적 동작을 강제하기 위해 Redis는 다음을 수행합니다.

- Lua는 시스템 시간이나 다른 외부 상태에 접근하는 명령을 내보내지 않습니다.
- 스크립트가 [`RANDOMKEY`](https://redis.io/docs/latest/commands/randomkey/), [`SRANDMEMBER`](https://redis.io/docs/latest/commands/srandmember/), [`TIME`](https://redis.io/docs/latest/commands/time/) 같은 Redis _임의_ 명령 **이후에** 데이터세트를 변경할 수 있는 Redis 명령을 호출하면 Redis는 오류와 함께 스크립트를 차단합니다.
    즉, 데이터세트를 수정하지 않는 읽기 전용 스크립트는 이러한 명령을 호출할 수 있습니다.
    *임의 명령*이 반드시 난수를 사용하는 명령을 의미하는 것은 아니라는 점에 유의하세요. 비결정적 명령은 모두 임의 명령으로 간주됩니다(이와 관련된 가장 좋은 예는 [`TIME`](https://redis.io/docs/latest/commands/time/) 명령입니다).
- Redis 버전 4.0에서 [`SMEMBERS`](https://redis.io/docs/latest/commands/smembers/)처럼 임의의 순서로 요소를 반환할 수 있는 명령은(Redis 집합은 _순서가 없기_ 때문입니다) Lua에서 호출할 때 다른 동작을 보이며,
    Lua 스크립트에 데이터를 반환하기 전에 조용히 사전식 정렬 필터를 거칩니다.
    따라서 `redis.call("SMEMBERS",KEYS[1])`는 항상 같은 순서로 집합 요소를 반환하지만, 일반 클라이언트가 호출한 같은 명령은 키에 정확히 같은 요소가 있더라도 다른 결과를 반환할 수 있습니다.
    그러나 Redis 5.0부터는 효과를 복제하면 이런 유형의 비결정성을 우회할 수 있으므로 이 정렬을 더 이상 수행하지 않습니다.
    일반적으로 Redis 4.0용으로 개발할 때도 Lua의 특정 명령이 정렬된다고 절대 가정하지 말고, 호출하는 원래 명령의 문서를 참고하여 어떤 특성을 제공하는지 확인하세요.
- Lua의 의사 난수 생성 함수 `math.random`은 수정되어 실행할 때마다 항상 같은 시드를 사용합니다.
    즉, (`math.randomseed`를 사용하지 않는 한) [`math.random`](lua-api.md#runtime-libraries)을 호출하면 스크립트를 실행할 때마다 항상 같은 숫자 시퀀스가 생성됩니다.

그렇지만 간단한 요령을 사용하면 쓰기와 임의 동작을 수행하는 명령을 여전히 사용할 수 있습니다.
N개의 임의 정수로 리스트를 채우는 Redis 스크립트를 작성한다고 가정해 보겠습니다.

Ruby로 작성한 초기 구현은 다음과 같을 수 있습니다.

```
require 'rubygems'
require 'redis'

r = Redis.new

RandomPushScript = <<EOF
    local i = tonumber(ARGV[1])
    local res
    while (i > 0) do
        res = redis.call('LPUSH',KEYS[1],math.random())
        i = i-1
    end
    return res
EOF

r.del(:mylist)
puts r.eval(RandomPushScript,[:mylist],[10,rand(2**32)])
```

이 코드를 실행할 때마다 결과 리스트에는 정확히 다음 요소가 있습니다.

```
redis> LRANGE mylist 0 -1
 1) "0.74509509873814"
 2) "0.87390407681181"
 3) "0.36876626981831"
 4) "0.6921941534114"
 5) "0.7857992587545"
 6) "0.57730350670279"
 7) "0.87046522734243"
 8) "0.09637165539729"
 9) "0.74990198051087"
10) "0.17082803611217"
```

스크립트를 결정적으로 만들면서도 다른 임의 요소를 생성하도록 하려면, Lua의 의사 난수 생성기의 시드가 되는 인수를 스크립트에 추가할 수 있습니다.
새 스크립트는 다음과 같습니다.

```
RandomPushScript = <<EOF
    local i = tonumber(ARGV[1])
    local res
    math.randomseed(tonumber(ARGV[2]))
    while (i > 0) do
        res = redis.call('LPUSH',KEYS[1],math.random())
        i = i-1
    end
    return res
EOF

r.del(:mylist)
puts r.eval(RandomPushScript,1,:mylist,10,rand(2**32))
```

여기서 하는 일은 PRNG의 시드를 인수 중 하나로 보내는 것입니다.
같은 인수가 주어지면 스크립트 출력은 항상 같지만(요구 사항), 호출할 때마다 인수 중 하나를 변경하여 클라이언트 쪽에서 임의 시드를 생성합니다.
시드는 복제 링크와 추가 전용 파일 모두에서 인수 중 하나로 전파되므로, AOF를 다시 로드하거나 복제본이 스크립트를 처리할 때 같은 변경 사항이 생성된다는 것이 보장됩니다.

참고: 이 동작의 중요한 부분은 Redis가 `math.random`과 `math.randomseed`로 구현하는 PRNG가 Redis를 실행하는 시스템의 아키텍처와 관계없이 같은 출력을 낸다고 보장된다는 점입니다.
32비트, 64비트, 빅 엔디언, 리틀 엔디언 시스템은 모두 같은 출력을 생성합니다.

## Eval 스크립트 디버깅

Redis 3.2부터 Redis는 네이티브 Lua 디버깅을 지원합니다.
Redis Lua 디버거는 Redis 자체인 서버와, 기본적으로 [`redis-cli`](https://redis.io/docs/latest/develop/tools/cli/)인 클라이언트로 구성된 원격 디버거입니다.

Lua 디버거는 Redis 문서의 [Lua 스크립트 디버깅](lua-debugging.md) 섹션에서 설명합니다.

## 메모리가 부족한 상태에서의 실행

Redis의 메모리 사용량이 `maxmemory` 제한을 초과하면, 스크립트에서 추가 메모리를 사용하는 첫 번째 쓰기 명령을 만났을 때 스크립트가 중단됩니다([`redis.pcall`](lua-api.md#redis.pcall)을 사용한 경우는 제외).

그러나 스크립트의 첫 번째 쓰기 명령이 추가 메모리를 사용하지 않는 경우(예: [`DEL`](https://redis.io/docs/latest/commands/del/) 및 [`LREM`](https://redis.io/docs/latest/commands/lrem/))는 위의 예외입니다.
이 경우 Redis는 원자성을 보장하기 위해 스크립트의 모든 명령이 실행되도록 허용합니다.
스크립트의 이후 쓰기가 추가 메모리를 소모하면 Redis의 메모리 사용량이 `maxmemory` 구성 지시문으로 설정한 임곗값을 초과할 수 있습니다.

스크립트 때문에 메모리 사용량이 `maxmemory` 임곗값을 넘을 수 있는 또 다른 시나리오는 Redis가 `maxmemory`보다 약간 아래에 있을 때 실행이 시작되어 스크립트의 첫 번째 쓰기 명령이 허용되는 경우입니다.
스크립트가 실행되면서 이후 쓰기 명령이 더 많은 메모리를 소모하여, 서버가 구성된 `maxmemory` 지시문보다 많은 RAM을 사용하게 됩니다.

이러한 시나리오에서는 `maxmemory-policy` 구성 지시문을 `noeviction`이 아닌 값으로 설정하는 것을 고려해야 합니다.
또한 실행 사이에 제거가 시작될 수 있도록 Lua 스크립트는 가능한 한 빨라야 합니다.

[플래그](#eval-flags)를 사용하여 이 동작을 변경할 수 있다는 점에 유의하세요.

## Eval 플래그

일반적으로 Eval 스크립트를 실행할 때 서버는 스크립트가 데이터베이스에 어떻게 접근하는지 알지 못합니다.
기본적으로 Redis는 모든 스크립트가 데이터를 읽고 쓴다고 가정합니다.
그러나 Redis 7.0부터는 스크립트를 만들 때 플래그를 선언하여 Redis가 어떻게 동작해야 하는지 알려 줄 수 있습니다.

그 방법은 다음과 같이 스크립트의 첫 번째 줄에 셔뱅 문을 사용하는 것입니다.

```
#!lua flags=no-writes,allow-stale
local x = redis.call('get','x')
return x
```

Redis는 `#!` 주석을 발견하면, 플래그가 정의되어 있지 않더라도 스크립트가 플래그를 선언한 것으로 취급합니다. 이 경우에도 `#!` 줄이 없는 스크립트와는 다른 기본값 집합을 갖습니다.

또 다른 차이점은 `#!`가 없는 스크립트는 서로 다른 클러스터 해시 슬롯에 속하는 키에 접근하는 명령을 실행할 수 있지만, `#!`가 있는 스크립트는 기본 플래그를 상속하므로 그렇게 할 수 없다는 것입니다.

다양한 스크립트와 기본값에 대해 알아보려면 [스크립트 플래그](lua-api.md#script_flags)를 참고하세요.
