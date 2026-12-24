<!-- 원문: https://redis.io/docs/latest/develop/programmability/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 프로그래밍 기능

Lua와 Redis Functions로 Redis 확장하기

Redis는 서버 자체에서 사용자 지정 스크립트를 실행할 수 있는 프로그래밍 인터페이스를 제공합니다. Redis 7 이상에서는 [Redis Functions](functions-intro.md)를 사용하여 스크립트를 관리하고 실행할 수 있습니다. Redis 6.2 이하에서는 [EVAL 명령을 사용한 Lua 스크립팅](eval-intro.md)으로 서버를 프로그래밍합니다.

## 배경

Redis는 [정의](https://github.com/redis/redis/blob/3eaa2cdc44a9b0742f0695f44911b92547995836/MANIFESTO#L7)에 따르면 *"추상 데이터 타입을 위한 도메인 특화 언어"*입니다.
Redis가 사용하는 언어는 [명령](https://redis.io/docs/latest/commands/)으로 구성됩니다.
대부분의 명령은 핵심 [데이터 타입](../data-types/index.md)을 다양한 방식으로 조작하는 데 특화되어 있습니다.
많은 경우 이 명령들은 개발자가 Redis에서 애플리케이션 데이터를 관리하는 데 필요한 모든 기능을 제공합니다.

Redis에서 **프로그래밍 기능**이라는 용어는 서버가 임의의 사용자 정의 로직을 실행할 수 있음을 뜻합니다.
이런 로직 조각을 **스크립트**라고 합니다.
스크립트를 사용하면 데이터가 있는 곳에서 데이터를 처리할 수 있으며, 이를 *데이터 지역성*이라고 합니다.
또한 프로그래밍 방식의 워크플로를 Redis 서버에 책임감 있게 포함하면 네트워크 트래픽을 줄이고 전체 성능을 개선하는 데 도움이 될 수 있습니다.
개발자는 이 기능을 사용하여 견고한 애플리케이션별 API를 구현할 수 있습니다.
이런 API는 비즈니스 로직을 캡슐화하고 여러 키와 여러 데이터 구조에 걸쳐 데이터 모델을 유지할 수 있습니다.

사용자 스크립트는 Redis에 내장된 샌드박스 스크립팅 엔진에서 실행됩니다.
현재 Redis는 [Lua 5.1](https://www.lua.org/) 인터프리터라는 단일 스크립팅 엔진을 지원합니다.

전체 문서는 [Redis Lua API 레퍼런스](lua-api.md) 페이지를 참고하세요.

## 스크립트 실행하기

Redis는 스크립트를 실행하는 두 가지 방법을 제공합니다.

첫째, Redis 2.6.0부터 [`EVAL`](https://redis.io/docs/latest/commands/eval/) 명령으로 서버 측 스크립트를 실행할 수 있습니다.
Eval 스크립트는 Redis가 스크립트를 임시로 실행하게 하는 빠르고 간단한 방법을 제공합니다.
하지만 이를 사용하면 스크립트로 작성된 로직이 (Redis 서버의 확장이 아니라) 애플리케이션의 일부가 됩니다.
스크립트를 실행하는 모든 애플리케이션 인스턴스는 언제든지 로드할 수 있도록 스크립트의 소스 코드를 준비해 두어야 합니다.
스크립트는 서버에 캐시될 뿐이며 휘발성이기 때문입니다.
애플리케이션이 커지면 이 방식은 개발하고 유지 보수하기가 더 어려워질 수 있습니다.

둘째, v7.0에서 추가된 Redis Functions는 본질적으로 데이터베이스의 일급 요소인 스크립트입니다.
따라서 함수는 스크립팅을 애플리케이션 로직과 분리하여 스크립트를 독립적으로 개발, 테스트, 배포할 수 있게 해 줍니다.
함수를 사용하려면 먼저 로드해야 하며, 그다음에는 연결된 모든 클라이언트가 사용할 수 있습니다.
이 경우 함수를 데이터베이스에 로드하는 것은 (Redis 모듈을 로드하는 것처럼) 관리용 배포 작업이 되며, 이로써 스크립트가 애플리케이션과 분리됩니다.

자세한 내용은 다음 페이지를 참고하세요.

- [Redis Eval 스크립트](eval-intro.md)
- [Redis Functions](functions-intro.md)

스크립트나 함수를 실행할 때 Redis는 원자적 실행을 보장합니다.
[트랜잭션](../using-commands/transactions.md)의 의미 체계와 비슷하게, 스크립트가 실행되는 전체 시간 동안 모든 서버 활동이 블로킹됩니다.
이 의미 체계는 스크립트의 모든 효과가 아직 일어나지 않았거나 이미 일어났거나 둘 중 하나임을 뜻합니다.
실행되는 스크립트의 블로킹 의미 체계는 연결된 모든 클라이언트에 항상 적용됩니다.

이 블로킹 방식의 잠재적 단점은 느린 스크립트를 실행하는 것이 좋지 않다는 점입니다.
스크립팅의 오버헤드가 매우 낮으므로 빠른 스크립트를 만드는 것은 어렵지 않습니다.
하지만 애플리케이션에서 느린 스크립트를 사용하려 한다면, 스크립트가 실행되는 동안 다른 모든 클라이언트가 블로킹되어 어떤 명령도 실행할 수 없다는 점에 유의하세요.

## 읽기 전용 스크립트

읽기 전용 스크립트는 Redis 안의 키를 수정하지 않는 명령만 실행하는 스크립트입니다.
읽기 전용 스크립트는 스크립트에 `no-writes` [플래그](lua-api.md#script_flags)를 추가하거나, 읽기 전용 스크립트 명령 변형인 [`EVAL_RO`](https://redis.io/docs/latest/commands/eval_ro/), [`EVALSHA_RO`](https://redis.io/docs/latest/commands/evalsha_ro/), [`FCALL_RO`](https://redis.io/docs/latest/commands/fcall_ro/) 중 하나로 스크립트를 실행하여 사용할 수 있습니다.
읽기 전용 스크립트에는 다음과 같은 속성이 있습니다.

- 복제본에서 항상 실행할 수 있습니다.
- [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/) 명령으로 항상 종료할 수 있습니다.
- Redis가 메모리 한도를 초과했을 때 OOM 오류로 실패하지 않습니다.
- 조율된 장애 조치 중에 발생하는 것과 같은 쓰기 일시 중지 동안 블로킹되지 않습니다.
- 데이터셋을 수정할 수 있는 명령을 실행할 수 없습니다.
- 현재 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/), [`SPUBLISH`](https://redis.io/docs/latest/commands/spublish/), [`PFCOUNT`](https://redis.io/docs/latest/commands/pfcount/)도 스크립트에서 쓰기 명령으로 간주됩니다. 복제본과 AOF 파일로 명령을 전파하려고 시도할 수 있기 때문입니다.

모든 읽기 전용 스크립트가 제공하는 이점 외에 읽기 전용 스크립트 명령에는 다음과 같은 장점이 있습니다.

- 읽기 전용 스크립트만 실행할 수 있도록 ACL 사용자를 구성하는 데 사용할 수 있습니다.
- 읽기 확장을 위해 복제본을 사용하려는 애플리케이션에서 많은 클라이언트가 읽기 전용 스크립트 명령을 복제본으로 라우팅하는 것을 더 잘 지원합니다.

#### 읽기 전용 스크립트의 변경 이력

읽기 전용 스크립트와 읽기 전용 스크립트 명령은 Redis 7.0에서 도입되었습니다

- Redis 7.0.1 이전에는 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/), [`SPUBLISH`](https://redis.io/docs/latest/commands/spublish/), [`PFCOUNT`](https://redis.io/docs/latest/commands/pfcount/)가 스크립트에서 쓰기 명령으로 간주되지 않았습니다
- Redis 7.0.1 이전에는 `no-writes` [플래그](lua-api.md#script_flags)가 `allow-oom`을 뜻하지 않았습니다
- Redis 7.0.1 이전에는 `no-writes` 플래그가 있어도 쓰기 일시 중지 동안 스크립트를 실행할 수 없었습니다.

앞에서 언급한 기능 중 하나가 필요한 경우가 아니라면 표준 스크립팅 명령에 `no-writes` 플래그를 사용하는 것이 권장됩니다.

## 샌드박스 스크립트 컨텍스트

Redis는 사용자 스크립트를 실행하는 엔진을 샌드박스 안에 둡니다.
샌드박스는 우발적인 오용을 방지하고 서버 환경에서 오는 잠재적 위협을 줄이려고 합니다.

스크립트는 파일 시스템이나 네트워크 같은 Redis 서버의 기반 호스트 시스템에 접근하려 하거나, API가 지원하는 것 외의 다른 시스템 호출을 수행하려고 해서는 안 됩니다.

스크립트는 Redis에 저장된 데이터와 실행 인수로 제공된 데이터에 대해서만 동작해야 합니다.

## 최대 실행 시간

스크립트에는 최대 실행 시간이 적용됩니다(기본값은 5초).
스크립트는 보통 1밀리초도 안 되어 실행되므로 이 기본 타임아웃은 매우 큽니다.
이 제한은 개발 중에 실수로 만든 무한 루프를 처리하기 위한 것입니다.

`redis.conf`를 통해서나 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 명령을 사용하여 스크립트를 실행할 수 있는 최대 시간을 밀리초 정밀도로 수정할 수 있습니다.
최대 실행 시간에 영향을 주는 구성 매개변수는 `busy-reply-threshold`입니다.

스크립트가 타임아웃 임계값에 도달해도 Redis가 자동으로 종료하지는 않습니다.
그렇게 하면 스크립트가 원자적임을 보장하는 Redis와 스크립팅 엔진 사이의 계약을 위반하게 됩니다.
스크립트 실행을 중단하면 데이터셋에 절반만 기록된 변경 사항이 남을 수 있습니다.

따라서 스크립트가 구성된 타임아웃보다 오래 실행되면 다음과 같은 일이 일어납니다.

- Redis가 스크립트가 너무 오래 실행되고 있다는 로그를 남깁니다.
- 다른 클라이언트의 명령을 다시 받기 시작하지만, 일반 명령을 보내는 모든 클라이언트에 BUSY 오류로 응답합니다. 이 상태에서 허용되는 명령은 [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/), [`FUNCTION KILL`](https://redis.io/docs/latest/commands/function-kill/), `SHUTDOWN NOSAVE`뿐입니다.
- 읽기 전용 명령만 실행하는 스크립트는 [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/)과 [`FUNCTION KILL`](https://redis.io/docs/latest/commands/function-kill/) 명령으로 종료할 수 있습니다. 스크립트가 아직 데이터셋에 데이터를 쓰지 않았으므로 이 명령들은 스크립팅 의미 체계를 위반하지 않습니다.
- 스크립트가 이미 쓰기 연산을 하나라도 수행했다면 허용되는 명령은 현재 데이터셋을 디스크에 저장하지 않고 서버를 중지하는 `SHUTDOWN NOSAVE`뿐입니다(기본적으로 서버가 중단됩니다).
