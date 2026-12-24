<!-- 원문: https://redis.io/docs/latest/develop/pubsub/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Pub/Sub

Redis에서 pub/sub 채널을 사용하는 방법

[`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/), [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/), [`PUBLISH`](https://redis.io/docs/latest/commands/publish/)는 [발행/구독 메시징 패러다임](http://en.wikipedia.org/wiki/Publish/subscribe)을 구현합니다. 이 패러다임에서는 (위키백과를 인용하면) 발신자(발행자)가 특정 수신자(구독자)에게 메시지를 보내도록 프로그래밍되지 않습니다.
대신 발행된 메시지는 어떤 구독자가 있는지(또는 있기는 한지) 알지 못한 채 채널로 분류됩니다.
구독자는 하나 이상의 채널에 관심을 표시하고, 어떤 발행자가 있는지(또는 있기는 한지) 알지 못한 채 관심 있는 메시지만 받습니다.
이렇게 발행자와 구독자를 분리하면 확장성이 커지고 네트워크 토폴로지가 더 동적이 됩니다.

예를 들어 "channel11"과 "ch:00" 채널을 구독하려면 클라이언트는 채널 이름을 제공하여 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/)를 실행합니다.

```bash
SUBSCRIBE channel11 ch:00
```

다른 클라이언트가 이 채널에 보낸 메시지는 Redis가 구독 중인 모든 클라이언트에 푸시합니다.
구독자는 메시지가 발행된 순서대로 메시지를 받습니다.

하나 이상의 채널을 구독 중인 클라이언트는 명령을 실행하지 않아야 합니다. 다만 다른 채널을 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/)하거나 [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/)할 수는 있습니다.
구독 및 구독 취소 연산에 대한 응답은 메시지 형태로 전송되므로, 클라이언트는 첫 번째 요소가 메시지 타입을 나타내는 일관된 메시지 스트림을 읽기만 하면 됩니다.
구독 중인 RESP2 클라이언트에서 허용되는 명령은 다음과 같습니다.

- [`PING`](https://redis.io/docs/latest/commands/ping/)
- [`PSUBSCRIBE`](https://redis.io/docs/latest/commands/psubscribe/)
- [`PUNSUBSCRIBE`](https://redis.io/docs/latest/commands/punsubscribe/)
- [`QUIT`](https://redis.io/docs/latest/commands/quit/)
- [`RESET`](https://redis.io/docs/latest/commands/reset/)
- [`SSUBSCRIBE`](https://redis.io/docs/latest/commands/ssubscribe/)
- [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/)
- [`SUNSUBSCRIBE`](https://redis.io/docs/latest/commands/sunsubscribe/)
- [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/)

하지만 RESP3을 사용하면([`HELLO`](https://redis.io/docs/latest/commands/hello/) 참고) 클라이언트는 구독 상태에서 모든 명령을 실행할 수 있습니다.

`redis-cli`를 사용할 때는 구독 모드에서 [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/)와 [`PUNSUBSCRIBE`](https://redis.io/docs/latest/commands/punsubscribe/) 같은 명령을 사용할 수 없다는 점에 유의하세요. `redis-cli`는 명령을 받지 않으며 `Ctrl-C`로만 이 모드를 종료할 수 있기 때문입니다.

## 전달 의미 체계

Redis의 Pub/Sub은 *최대 한 번* 메시지 전달 의미 체계를 따릅니다.
이름에서 알 수 있듯이 메시지가 전달된다면 한 번만 전달된다는 뜻입니다.
Redis 서버가 메시지를 보내고 나면 다시 보내질 가능성은 없습니다.
구독자가 메시지를 처리할 수 없으면(예: 오류나 네트워크 연결 끊김 때문에) 메시지는 영원히 손실됩니다.

애플리케이션에 더 강력한 전달 보장이 필요하다면 [Redis 스트림](../data-types/streams/index.md)에 대해 알아보세요.
스트림의 메시지는 영속화되며 *최대 한 번*과 *최소 한 번* 전달 의미 체계를 모두 지원합니다.

## 푸시된 메시지의 형식

메시지는 요소가 세 개인 [배열 응답](../reference/protocol-spec.md#array-reply)입니다.

첫 번째 요소는 메시지의 종류입니다.

- `subscribe`: 응답의 두 번째 요소로 주어진 채널을 성공적으로 구독했다는 뜻입니다.
    세 번째 인수는 현재 구독 중인 채널의 수를 나타냅니다.

- `unsubscribe`: 응답의 두 번째 요소로 주어진 채널의 구독을 성공적으로 취소했다는 뜻입니다.
    세 번째 인수는 현재 구독 중인 채널의 수를 나타냅니다.
    마지막 인수가 0이면 더 이상 구독 중인 채널이 없으며, Pub/Sub 상태를 벗어났으므로 클라이언트는 모든 종류의 Redis 명령을 실행할 수 있습니다.

- `message`: 다른 클라이언트가 실행한 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/) 명령의 결과로 받은 메시지입니다.
    두 번째 요소는 메시지가 발행된 채널의 이름이고, 세 번째 인수는 실제 메시지 페이로드입니다.

## 데이터베이스와 범위

Pub/Sub은 키 공간과 관련이 없습니다.
데이터베이스 번호를 포함하여 어떤 수준에서도 키 공간에 간섭하지 않도록 만들어졌습니다.

db 10에서 발행하면 db 1의 구독자도 받습니다.

어떤 종류의 범위 지정이 필요하다면 채널 앞에 환경 이름(test, staging, production 등)을 붙이세요.

## 와이어 프로토콜 예제

이 예제에서는 클라이언트 A가 두 채널을 구독하고, 클라이언트 B가 그중 하나에 발행한 다음, 클라이언트 A가 둘 다 구독을 취소합니다.

![클라이언트 A가 first와 second 채널을 구독하고, 클라이언트 B가 second에 Hello를 발행하고, 클라이언트 A가 둘 다 구독 취소](../../../../redis/img/dev_pubsub_pubsub-wire-sequence.svg)

클라이언트 A의 구독부터 시작하는 같은 교환을 와이어에서 보면 다음과 같습니다.

```
SUBSCRIBE first second
*3
$9
subscribe
$5
first
:1
*3
$9
subscribe
$6
second
:2
```

이 시점에 다른 클라이언트에서 `second`라는 채널에 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/) 연산을 실행합니다.

```
> PUBLISH second Hello
```

첫 번째 클라이언트가 받는 내용은 다음과 같습니다.

```
*3
$7
message
$6
second
$5
Hello
```

이제 클라이언트는 추가 인수 없이 [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/) 명령을 사용하여 모든 채널의 구독을 취소합니다.

```
UNSUBSCRIBE
*3
$11
unsubscribe
$6
second
:1
*3
$11
unsubscribe
$5
first
:0
```

## 패턴 매칭 구독

Redis Pub/Sub 구현은 패턴 매칭을 지원합니다.
클라이언트는 glob 방식 패턴을 구독하여, 주어진 패턴과 일치하는 채널 이름으로 전송된 모든 메시지를 받을 수 있습니다.

예를 들어 다음 명령은

```
PSUBSCRIBE news.*
```

`news.art.figurative`, `news.music.jazz` 등의 채널로 전송된 모든 메시지를 받습니다.
모든 glob 방식 패턴이 유효하므로 여러 와일드카드가 지원됩니다.

```
PUNSUBSCRIBE news.*
```

위 명령은 클라이언트를 그 패턴에서 구독 취소합니다.
이 호출은 다른 구독에 영향을 주지 않습니다.

패턴 매칭의 결과로 받은 메시지는 다른 형식으로 전송됩니다.

- 메시지 타입은 `pmessage`입니다. 다른 클라이언트가 실행한 [`PUBLISH`](https://redis.io/docs/latest/commands/publish/) 명령의 결과로 받은 메시지이며 패턴 매칭 구독과 일치합니다.
    두 번째 요소는 일치한 원래 패턴이고, 세 번째 요소는 메시지가 발행된 채널의 이름이며, 마지막 요소는 실제 메시지 페이로드입니다.

[`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/) 및 [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/)와 마찬가지로, [`PSUBSCRIBE`](https://redis.io/docs/latest/commands/psubscribe/)와 [`PUNSUBSCRIBE`](https://redis.io/docs/latest/commands/punsubscribe/) 명령은 시스템이 `subscribe` 및 `unsubscribe` 메시지 형식과 같은 형식을 사용하여 `psubscribe`와 `punsubscribe` 타입의 메시지를 보내 확인 응답합니다.

## 패턴 구독과 채널 구독에 모두 일치하는 메시지

발행된 메시지와 일치하는 패턴을 여러 개 구독하거나, 메시지와 일치하는 패턴과 채널을 모두 구독하면 클라이언트가 하나의 메시지를 여러 번 받을 수 있습니다.
다음 예제가 이를 보여 줍니다.

```
SUBSCRIBE foo
PSUBSCRIBE f*
```

위 예제에서 `foo` 채널로 메시지가 전송되면 클라이언트는 `message` 타입 하나와 `pmessage` 타입 하나, 모두 두 개의 메시지를 받습니다.

![foo에 대한 PUBLISH 하나가 foo와 f*를 모두 구독한 클라이언트에 message와 pmessage로 도달](../../../../redis/img/dev_pubsub_pubsub-pattern-and-channel.svg)

## 패턴 매칭에서 구독 수의 의미

`subscribe`, `unsubscribe`, `psubscribe`, `punsubscribe` 메시지 타입에서 마지막 인수는 아직 활성 상태인 구독의 수입니다.
이 숫자는 클라이언트가 아직 구독 중인 채널과 패턴의 전체 수입니다.
따라서 모든 채널과 패턴의 구독을 취소하여 이 수가 0이 될 때만 클라이언트가 Pub/Sub 상태를 벗어납니다.

## 샤딩된 Pub/Sub

Redis 7.0부터 샤딩된 Pub/Sub이 도입되었습니다. 여기서 샤드 채널은 키를 슬롯에 할당하는 것과 같은 알고리즘으로 슬롯에 할당됩니다.
샤드 메시지는 샤드 채널이 해시되는 슬롯을 소유한 노드로 보내야 합니다.
클러스터는 발행된 샤드 메시지가 샤드의 모든 노드로 전달되도록 하므로, 클라이언트는 슬롯을 담당하는 마스터나 그 복제본 중 어디에 연결해서든 샤드 채널을 구독할 수 있습니다.
샤딩된 Pub/Sub을 구현하는 데는 [`SSUBSCRIBE`](https://redis.io/docs/latest/commands/ssubscribe/), [`SUNSUBSCRIBE`](https://redis.io/docs/latest/commands/sunsubscribe/), [`SPUBLISH`](https://redis.io/docs/latest/commands/spublish/)를 사용합니다.

샤딩된 Pub/Sub은 클러스터 모드에서 Pub/Sub 사용을 확장하는 데 도움이 됩니다.
메시지의 전파를 클러스터의 샤드 안으로 제한합니다.
따라서 각 메시지가 클러스터의 모든 노드로 전파되는 전역 Pub/Sub에 비해 클러스터 버스를 통과하는 데이터의 양이 제한됩니다.
이를 통해 사용자는 샤드를 추가하여 Pub/Sub 사용을 수평으로 확장할 수 있습니다.

## 프로그래밍 예제

Pieter Noordhuis가 EventMachine과 Redis를 사용하여 [다중 사용자 고성능 웹 채팅](https://gist.github.com/pietern/348262)을 만드는 훌륭한 예제를 제공했습니다.

## 클라이언트 라이브러리 구현 힌트

받은 모든 메시지에는 메시지 전달을 일으킨 원래 구독(message 타입의 경우 채널, pmessage 타입의 경우 원래 패턴)이 들어 있으므로, 클라이언트 라이브러리는 해시 테이블을 사용하여 원래 구독을 콜백(익명 함수, 블록, 함수 포인터일 수 있음)에 바인딩할 수 있습니다.

메시지를 받으면 O(1) 조회로 등록된 콜백에 메시지를 전달할 수 있습니다.
