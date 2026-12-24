<!-- 원문: https://redis.io/docs/latest/develop/clients/pools-and-muxing/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 연결 풀과 멀티플렉싱

Redis 연결을 효율적으로 관리하기

Redis 예제 코드는 일반적으로 연결을 열고, 명령이나 기능을 보여 준 다음, 닫습니다. 실제 코드에서는 보통 서버와 짧은 시간 동안 집중적으로 통신하고 그 사이에 비활성 기간이 있습니다. 연결을 열고 닫는 데는 약간의 오버헤드가 있으므로 자주 수행하면 비효율적입니다. 따라서 별도의 연결을 가능한 한 적게 만들면 프로덕션 코드의 성능을 향상시킬 수 있습니다.

자체 코드에서 연결을 관리하는 것은 까다로울 수 있으므로 Redis 클라이언트 라이브러리가 도움을 제공합니다. 연결 관리에 대한 두 가지 기본 접근 방식을 *연결 풀링*과 *멀티플렉싱*이라고 합니다.
[`redis-py`](redis-py/index.md), [`jedis`](https://redis.io/docs/latest/develop/clients/jedis/), [`go-redis`](https://redis.io/docs/latest/develop/clients/go/) 클라이언트는 연결 풀링을 지원하고, [`StackExchange.Redis`](https://redis.io/docs/latest/develop/clients/dotnet/)는 멀티플렉싱을 지원합니다.
[`Lettuce`](https://redis.io/docs/latest/develop/clients/lettuce/)는 두 접근 방식을 모두 지원합니다.

## 연결 풀링

연결 풀을 초기화하면 클라이언트는 적은 수의 연결을 열어 풀에 추가합니다.

![시작 시의 연결 풀: 연결 1부터 n까지가 Redis에 열려 있고 유휴 상태이며, 연결된 호출자가 없음](../../../../redis/img/dev_connect_pool-and-mux_ConnPoolInit.drawio.svg)

풀에서 연결을 "열" 때마다 클라이언트는 이러한 기존 연결 중 하나를 반환하고 사용 중임을 기록합니다.

![사용 중인 연결 풀: 두 호출자가 연결 1과 2를 사용하여 Redis에 접근하고 있으며, 세 번째 호출자는 연결되어 있지 않음](../../../../redis/img/dev_connect_pool-and-mux_ConnPoolInUse.drawio.svg)

나중에 연결을 "닫으면" 클라이언트는 실제로 연결을 닫지 않고 사용할 수 있는 연결의 풀에 다시 넣습니다.

![연결을 끊을 때의 연결 풀: 한 호출자는 여전히 연결 1을 사용하고, 다른 호출자는 연결 2에서 연결을 끊는 중이며, 세 번째는 연결되어 있지 않음](../../../../redis/img/dev_connect_pool-and-mux_ConnPoolDiscon.drawio.svg)

풀의 모든 연결이 사용 중인데 앱에 더 필요하면, 클라이언트는 필요에 따라 새로운 연결을 열 수 있습니다. 이런 방식으로 클라이언트는 결국 앱의 요구를 충족하는 적절한 연결 수를 찾게 됩니다.

## 멀티플렉싱

멀티플렉서는 여러 연결을 풀링하는 대신 단일 연결을 열린 상태로 유지하고 클라이언트와 서버 간의 모든 트래픽에 사용합니다. 코드에 반환되는 "연결"은 명령의 응답 데이터를 어디로 보낼지 식별하는 데 사용됩니다.

![멀티플렉싱된 연결: 두 호출자의 명령이 Redis에 대한 하나의 연결을 공유하고, 응답은 각 호출자에게 다시 라우팅됨](../../../../redis/img/dev_connect_pool-and-mux_ConnMux.drawio.svg)

멀티플렉서가 짧은 시간 안에 여러 명령을 받더라도 문제가 되지 않는다는 점에 유의하세요. 이 경우 멀티플렉서는 흔히 명령을 [파이프라인](../using-commands/pipelining.md)으로 결합할 수 있으며, 이는 효율성을 향상시킵니다.

멀티플렉싱은 높은 효율성을 제공하면서도 앱에서 활성화하기 위한 특별한 코드 없이 투명하게 동작합니다. 연결 풀링과 비교한 멀티플렉싱의 주요 단점은 [`BLPOP`](https://redis.io/docs/latest/commands/blpop/) 같은 블로킹 "pop" 명령을 지원할 수 없다는 것입니다. 이러한 명령은 모든 호출자의 연결을 멈추게 하기 때문입니다.
