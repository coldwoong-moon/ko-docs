<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/benchmarks/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 벤치마크

Redis 서버에서 redis-benchmark 유틸리티 사용하기

## Redis는 얼마나 빠른가요?

Redis에는 N개의 클라이언트가 동시에 총 M개의 쿼리를 보내며 명령을 실행하는 것을 시뮬레이션하는 `redis-benchmark` 유틸리티가 포함되어 있습니다(Apache의 `ab` 유틸리티와 비슷합니다). 아래에서 Linux 컴퓨터에 대해 실행한 벤치마크의 전체 출력을 볼 수 있습니다.

다음 옵션이 지원됩니다.

```text
Usage: redis-benchmark [-h <host>] [-p <port>] [-c <clients>] [-n <requests]> [-k <boolean>]

 -h <hostname>      Server hostname (default 127.0.0.1)
 -p <port>          Server port (default 6379)
 -s <socket>        Server socket (overrides host and port)
 -a <password>      Password for Redis Auth
 --user <username>  Used to send ACL style 'AUTH username pass'. Needs -a.
 -c <clients>       Number of parallel connections (default 50)
 -n <requests>      Total number of requests (default 100000)
 -d <size>          Data size of SET/GET value in bytes (default 3)
 --dbnum <db>       SELECT the specified db number (default 0)
 --threads <num>    Enable multi-thread mode.
 --cluster          Enable cluster mode.
 --enable-tracking  Send CLIENT TRACKING on before starting benchmark.
 -k <boolean>       1=keep alive 0=reconnect (default 1)
 -r <keyspacelen>   Use random keys for SET/GET/INCR, random values for
                    SADD, random members and scores for ZADD.
                    Using this option the benchmark will expand the string
                    __rand_int__ inside an argument with a 12 digits number
                    in the specified range from 0 to keyspacelen-1. The
                    substitution changes every time a command is executed.
                    Default tests use this to hit random keys in the
                    specified range.
 -P <numreq>        Pipeline <numreq> requests. Default 1 (no pipeline).
 -e                 If server replies with errors, show them on stdout.
                    (No more than 1 error per second is displayed.)
 -q                 Quiet. Just show query/sec values
 --precision        Number of decimal places to display in latency output (default 0)
 --csv              Output in CSV format
 -l                 Loop. Run the tests forever
 -t <tests>         Only run the comma separated list of tests. The test
                    names are the same as the ones produced as output.
 -I                 Idle mode. Just open N idle connections and wait.
 --help             Output this help and exit.
 --version          Output version and exit.
```

벤치마크를 시작하기 전에 실행 중인 Redis 인스턴스가 있어야 합니다.
일반적인 예제는 다음과 같습니다.

```
redis-benchmark -q -n 100000
```

이 도구를 사용하는 것은 꽤 쉬우며 직접 벤치마크를 작성할 수도 있지만, 모든 벤치마킹 활동과 마찬가지로 피해야 할 함정이 몇 가지 있습니다.

테스트의 일부만 실행하기
---

redis-benchmark를 실행할 때마다 모든 기본 테스트를 실행할 필요는 없습니다.
테스트의 일부만 선택하는 가장 간단한 방법은 다음 예제처럼 `-t` 옵션을 사용하는 것입니다.

```
$ redis-benchmark -t set,lpush -n 100000 -q
SET: 180180.17 requests per second, p50=0.143 msec                    
LPUSH: 188323.91 requests per second, p50=0.135 msec
```

위 예제에서는 조용한 모드(`-q` 스위치 참고)로 SET과 LPUSH 명령의 테스트만 실행하도록 요청했습니다.

다음 예제처럼 벤치마크할 명령을 직접 지정할 수도 있습니다.

```
$ redis-benchmark -n 100000 -q script load "redis.call('set','foo','bar')"
script load redis.call('set','foo','bar'): 69881.20 requests per second
```

키 공간의 크기 선택하기
---

기본적으로 벤치마크는 단일 키에 대해 실행됩니다. Redis는 인메모리 시스템이므로 이러한 합성 벤치마크와 실제 벤치마크 사이의 차이가 크지 않지만, 큰 키 공간을 사용하면 캐시 미스를 유발하고 전반적으로 더 현실적인 워크로드를 시뮬레이션할 수 있습니다.

이는 `-r` 스위치를 사용하여 수행합니다. 예를 들어 가능한 10만 개의 키 중에서 작업마다 임의의 키를 사용하여 SET 작업을 100만 번 실행하려면 다음 명령줄을 사용합니다.

```
$ redis-cli flushall
OK

$ redis-benchmark -t set -r 100000 -n 1000000
====== SET ======
  1000000 requests completed in 13.86 seconds
  50 parallel clients
  3 bytes payload
  keep alive: 1

99.76% `<=` 1 milliseconds
99.98% `<=` 2 milliseconds
100.00% `<=` 3 milliseconds
100.00% `<=` 3 milliseconds
72144.87 requests per second

$ redis-cli dbsize
(integer) 99993
```

파이프라이닝 사용하기
---

기본적으로 모든 클라이언트(`-c`로 달리 지정하지 않으면 벤치마크는 50개의 클라이언트를 시뮬레이션합니다)는 이전 명령의 응답을 받은 후에만 다음 명령을 보냅니다. 이는 서버가 모든 클라이언트의 각 명령을 읽기 위해 read 호출이 필요할 가능성이 높다는 것을 의미합니다. RTT 비용도 발생합니다.

Redis는 [파이프라이닝](../../../../../develop/using-commands/pipelining.md)을 지원하므로 여러 명령을 한 번에 보낼 수 있으며, 실제 애플리케이션에서 이 기능을 자주 활용합니다.
Redis 파이프라이닝은 서버가 제공할 수 있는 초당 작업 수를 극적으로 개선할 수 있습니다.

다음은 11인치 MacBook Air에서 16개 명령의 파이프라이닝을 사용하여 벤치마크를 실행하는 예제입니다.

```
$ redis-benchmark -n 1000000 -t set,get -P 16 -q
SET: 1536098.25 requests per second, p50=0.479 msec                     
GET: 1811594.25 requests per second, p50=0.391 msec
```

파이프라이닝을 사용하면 성능이 크게 향상됩니다.

함정과 오해
---------------------------

첫 번째 요점은 분명합니다. 유용한 벤치마크의 황금률은 같은 조건의 대상끼리만 비교하는 것입니다. 예를 들어 같은 워크로드에서 서로 다른 버전의 Redis를 비교할 수 있습니다. 또는 같은 버전의 Redis를 옵션만 다르게 하여 비교할 수도 있습니다. Redis를 다른 것과 비교할 계획이라면 기능적, 기술적 차이를 평가하고 이를 고려하는 것이 중요합니다.

- Redis는 서버이므로 모든 명령에는 네트워크 왕복이 수반됩니다. 임베디드 데이터 저장소에는 네트워크와 프로토콜 관리가 수반되지 않습니다. 이러한 제품을 Redis와 비교할 때는 종단 간 시간 대신 명령 실행 시간을 사용해야 합니다.
- Redis 명령은 모든 일반적인 명령에 대해 확인 응답을 반환합니다. 다른 일부 데이터 저장소는 그렇지 않습니다. Redis를 단방향 쿼리를 사용하는 저장소와 비교하는 것은 그다지 유용하지 않습니다.
- 동기식 Redis 명령을 단순히 반복하는 것은 Redis 자체를 벤치마크하는 것이 아니라 네트워크(또는 IPC) 지연 시간과 클라이언트 라이브러리의 내재 지연 시간을 측정하는 것입니다. Redis를 제대로 테스트하려면 (redis-benchmark처럼) 여러 연결이 필요하거나, 파이프라이닝을 사용하여 여러 명령을 집계하거나, 여러 스레드나 프로세스를 사용해야 합니다.
- Redis는 선택적인 영속성 옵션이 있는 인메모리 데이터 저장소입니다. 트랜잭션 서버(MySQL, PostgreSQL 등)와 비교할 계획이라면 AOF를 활성화하고 적절한 fsync 정책을 정하는 것을 고려해야 합니다.
- Redis는 명령 실행의 관점에서 대부분 단일 스레드 서버입니다(실제로 최신 버전의 Redis는 여러 다른 용도로 스레드를 사용합니다). 여러 CPU 코어의 이점을 활용하도록 설계되지 않았습니다. 필요하면 여러 Redis 인스턴스를 실행하여 여러 코어로 확장해야 합니다. 단일 Redis 인스턴스를 멀티스레드 데이터 저장소와 비교하는 것은 그리 공정하지 않습니다.

흔한 오해는 redis-benchmark가 Redis의 성능을 훌륭하게 보이도록 설계되었고, redis-benchmark가 달성하는 처리량이 다소 인위적이며 실제 애플리케이션으로는 달성할 수 없다는 것입니다. 이는 사실이 아닙니다.

`redis-benchmark` 프로그램은 주어진 하드웨어에서 Redis 인스턴스의 성능에 대한 수치를 얻고 평가하는 빠르고 유용한 방법입니다. 하지만 기본적으로 이것이 Redis 인스턴스가 감당할 수 있는 최대 처리량을 나타내지는 않습니다. 실제로 파이프라이닝과 빠른 클라이언트(hiredis)를 사용하면 redis-benchmark보다 더 많은 처리량을 생성하는 프로그램을 꽤 쉽게 작성할 수 있습니다. redis-benchmark의 기본 동작은 동시성만 활용하여 처리량을 달성하는 것입니다(즉, 서버에 대한 여러 연결을 만듭니다).
`-P` 매개변수를 통해 명시적으로 활성화하지 않으면 파이프라이닝이나 병렬성을 전혀 사용하지 않습니다(연결당 대기 중인 쿼리는 최대 하나이며 멀티스레딩도 없음). 따라서 어떤 면에서 `redis-benchmark`를 사용하면서 동시에 예를 들어 백그라운드에서 `BGSAVE` 작업을 트리거하면, 사용자는 최선의 경우보다 *최악의 경우*에 더 가까운 수치를 얻게 됩니다.

파이프라이닝 모드로 벤치마크를 실행하려면(그리고 더 높은 처리량을 달성하려면) -P 옵션을 명시적으로 사용해야 합니다. 많은 Redis 기반 애플리케이션이 성능을 개선하기 위해 파이프라이닝을 적극적으로 사용하므로, 이는 여전히 현실적인 동작이라는 점에 유의하세요. 하지만 현실적인 수치를 얻으려면 애플리케이션에서 사용할 수 있는 평균 파이프라인 길이와 비슷한 파이프라인 크기를 사용해야 합니다.

마지막으로, 벤치마크는 비교하려는 여러 데이터 저장소에 같은 작업을 적용하고 같은 방식으로 동작해야 합니다. redis-benchmark의 결과를 다른 벤치마크 프로그램의 결과와 비교하고 추정하는 것은 전혀 의미가 없습니다.

예를 들어 단일 스레드 모드의 Redis와 memcached는 GET/SET 작업에서 비교할 수 있습니다. 둘 다 인메모리 데이터 저장소이며 프로토콜 수준에서 대체로 같은 방식으로 동작합니다. 각각의 벤치마크 애플리케이션이 같은 방식으로 쿼리를 집계하고(파이프라이닝) 비슷한 수의 연결을 사용한다면, 이 비교는 실제로 의미가 있습니다.

이 완벽한 예는 Redis 개발자(antirez)와 memcached 개발자(dormando) 사이의 대화에서 볼 수 있습니다.

[antirez 1 - Redis, Memcached, 속도, 벤치마크, 그리고 화장실에 대하여](http://antirez.com/post/redis-memcached-benchmark.html)

[dormando - Redis VS Memcached(조금 더 나은 벤치마크)](http://dormando.livejournal.com/525147.html)

[antirez 2 - Memcached/Redis 벤치마크에 대한 업데이트](http://antirez.com/post/update-on-memcached-redis-benchmark.html)

결국 모든 기술적 측면을 고려하면 두 솔루션의 차이가 그리 크지 않다는 것을 알 수 있습니다. Redis와 memcached 모두 이 벤치마크 이후에 더 최적화되었다는 점에 유의하세요.

마지막으로, 매우 효율적인 서버를 벤치마크할 때(Redis나 memcached 같은 저장소는 확실히 이 범주에 속합니다) 서버를 포화시키기 어려울 수 있습니다. 때로는 성능 병목이 서버 측이 아니라 클라이언트 측에 있습니다. 이 경우 최대 처리량에 도달하려면 클라이언트(즉, 벤치마킹 프로그램 자체)를 수정하거나 확장해야 합니다.

Redis 성능에 영향을 주는 요인
-----------------------------------

Redis 성능에 직접적인 영향을 주는 요인은 여러 가지입니다.
이러한 요인은 모든 벤치마크의 결과를 바꿀 수 있으므로 여기에서 언급합니다.
하지만 튜닝되지 않은 저사양 컴퓨터에서 실행되는 일반적인 Redis 인스턴스도 보통 대부분의 애플리케이션에 충분히 좋은 성능을 제공한다는 점에 유의하세요.

- 네트워크 대역폭과 지연 시간은 보통 성능에 직접적인 영향을 줍니다.
    벤치마크를 시작하기 전에 ping 프로그램을 사용하여 클라이언트 호스트와 서버 호스트 사이의 지연 시간이 정상인지 빠르게 확인하는 것이 좋습니다.
    대역폭과 관련해서는 처리량을 Gbit/s로 추정하여 네트워크의 이론적 대역폭과 비교하는 것이 일반적으로 유용합니다. 예를 들어 Redis에 4KB 문자열을 100000q/s로 설정하는 벤치마크는 실제로 3.2Gbit/s의 대역폭을 소비하며, 아마 10Gbit/s 링크에는 맞지만 1Gbit/s 링크에는 맞지 않을 것입니다. 많은 실제 시나리오에서 Redis 처리량은 CPU의 제한을 받기 훨씬 전에 네트워크의 제한을 받습니다. 단일 서버에 처리량이 높은 여러 Redis 인스턴스를 통합하려면 10Gbit/s NIC를 장착하거나 TCP/IP 본딩을 사용하는 여러 1Gbit/s NIC를 장착하는 것을 고려할 가치가 있습니다.
- CPU는 또 다른 매우 중요한 요인입니다. 단일 스레드인 Redis는 코어가 많은 CPU가 아니라 캐시가 큰 빠른 CPU를 선호합니다. 이 게임에서는 현재 Intel CPU가 승자입니다. AMD Opteron CPU에서는 비슷한 Nehalem EP/Westmere EP/Sandy Bridge Intel CPU에 비해 Redis 성능이 절반만 나오는 경우가 드물지 않습니다. 클라이언트와 서버를 같은 컴퓨터에서 실행하면 redis-benchmark의 제한 요인은 CPU입니다.
- RAM 속도와 메모리 대역폭은 특히 작은 객체의 경우 전체 성능에 덜 중요해 보입니다. 하지만 큰 객체(>10KB)의 경우 눈에 띌 수 있습니다. 보통 Redis를 최적화하기 위해 비싼 고속 메모리 모듈을 구입하는 것은 비용 효율적이지 않습니다.
- Redis는 같은 하드웨어를 사용하여 가상화 없이 실행하는 것보다 VM에서 더 느리게 실행됩니다. 물리적 머신에서 Redis를 실행할 기회가 있다면 그 편이 좋습니다. 하지만 이것이 가상화 환경에서 Redis가 느리다는 의미는 아닙니다. 제공되는 성능은 여전히 매우 좋으며, 가상화 환경에서 겪을 수 있는 심각한 성능 문제의 대부분은 과도한 프로비저닝, 지연 시간이 긴 비로컬 디스크, 또는 `fork` 시스템 호출 구현이 느린 오래된 하이퍼바이저 소프트웨어 때문입니다.
- 서버와 클라이언트 벤치마크 프로그램을 같은 컴퓨터에서 실행하면 TCP/IP 루프백과 unix 도메인 소켓을 모두 사용할 수 있습니다. 플랫폼에 따라(예를 들어 Linux에서) unix 도메인 소켓은 TCP/IP 루프백보다 약 50% 더 많은 처리량을 달성할 수 있습니다. redis-benchmark의 기본 동작은 TCP/IP 루프백을 사용하는 것입니다.
- TCP/IP 루프백과 비교한 unix 도메인 소켓의 성능 이점은 파이프라이닝을 많이 사용할 때(즉, 긴 파이프라인) 줄어드는 경향이 있습니다.
- 이더넷 네트워크를 사용하여 Redis에 접근할 때, 데이터 크기를 이더넷 패킷 크기(약 1500바이트) 미만으로 유지하면 파이프라이닝을 사용하여 명령을 집계하는 것이 특히 효율적입니다. 실제로 10바이트, 100바이트, 1000바이트 쿼리를 처리하면 거의 같은 처리량이 나옵니다.
    아래 그래프를 참고하세요.

![데이터 크기의 영향](https://github.com/dspezia/redis-doc/raw/client_command/topics/Data_size.png)

- CPU 소켓이 여러 개인 서버에서는 Redis 성능이 NUMA 구성과 프로세스 위치에 따라 달라집니다. 가장 눈에 띄는 효과는 클라이언트와 서버 프로세스가 코어에 임의로 분산되므로 redis-benchmark 결과가 비결정적으로 보인다는 것입니다. 결정적인 결과를 얻으려면 프로세스 배치 도구(Linux: taskset 또는 numactl)를 사용해야 합니다.
    가장 효율적인 조합은 항상 L3 캐시의 이점을 얻기 위해 클라이언트와 서버를 같은 CPU의 서로 다른 두 코어에 배치하는 것입니다.
    다음은 상대적 배치를 달리하여 3가지 서버 CPU(AMD Istanbul, Intel Nehalem EX, Intel Westmere)에서 실행한 4KB SET 벤치마크의 결과입니다.
    이 벤치마크는 CPU 모델을 서로 비교하기 위한 것이 아니라는 점에 유의하세요(따라서 CPU의 정확한 모델과 주파수는 공개하지 않습니다).

![NUMA 차트](https://github.com/dspezia/redis-doc/raw/6374a07f93e867353e5e946c1e39a573dfc83f6c/topics/NUMA_chart.gif)

- 고사양 구성에서는 클라이언트 연결 수도 중요한 요인입니다. epoll/kqueue를 기반으로 하는 Redis 이벤트 루프는 확장성이 상당히 좋습니다. Redis는 이미 60000개가 넘는 연결에서 벤치마크되었으며, 이러한 조건에서도 50000q/s를 유지할 수 있었습니다. 경험적으로 30000개의 연결이 있는 인스턴스는 100개의 연결로 달성할 수 있는 처리량의 절반만 처리할 수 있습니다. 다음은 연결 수에 따른 Redis 인스턴스의 처리량을 보여 주는 예입니다.

![연결 차트](https://github.com/dspezia/redis-doc/raw/system_info/topics/Connections_chart.png)

- 고사양 구성에서는 NIC 구성과 관련 인터럽트를 튜닝하여 더 높은 처리량을 달성할 수 있습니다. 최상의 처리량은 Rx/Tx NIC 큐와 CPU 코어 사이에 선호도(affinity)를 설정하고 RPS(Receive Packet Steering) 지원을 활성화하여 달성합니다. 자세한 내용은 이 [스레드](https://groups.google.com/forum/#!msg/redis-db/gUhc19gnYgc/BruTPCOroiMJ)를 참고하세요.
    큰 객체를 사용할 때는 점보 프레임도 성능을 향상시킬 수 있습니다.
- 플랫폼에 따라 Redis는 서로 다른 메모리 할당자(libc malloc, jemalloc, tcmalloc)를 사용하여 컴파일할 수 있으며, 순수한 속도, 내부 및 외부 조각화 면에서 동작이 다를 수 있습니다.
    Redis를 직접 컴파일하지 않았다면 INFO 명령을 사용하여 `mem_allocator` 필드를 확인할 수 있습니다. 대부분의 벤치마크는 (프로덕션 Redis 인스턴스와 달리) 상당한 외부 조각화를 발생시킬 만큼 오래 실행되지 않는다는 점에 유의하세요.

그 밖의 고려 사항
------------------------

모든 벤치마크의 중요한 목표 중 하나는 다른 테스트의 결과와 비교할 수 있도록 재현 가능한 결과를 얻는 것입니다.

- 가능한 한 격리된 하드웨어에서 테스트를 실행하는 것이 좋습니다.
    그것이 불가능하면 벤치마크가 외부 활동의 영향을 받지 않는지 시스템을 모니터링하여 확인해야 합니다.
- 일부 구성(데스크톱과 노트북은 확실히, 일부 서버도 마찬가지)에는 가변 CPU 코어 주파수 메커니즘이 있습니다. 이 메커니즘을 제어하는 정책은 OS 수준에서 설정할 수 있습니다. 일부 CPU 모델은 CPU 코어의 주파수를 워크로드에 맞게 조정하는 데 다른 모델보다 더 적극적입니다. 재현 가능한 결과를 얻으려면 벤치마크에 관여하는 모든 CPU 코어에 가능한 한 가장 높은 고정 주파수를 설정하는 것이 좋습니다.
- 중요한 점은 벤치마크에 맞게 시스템의 크기를 정하는 것입니다.
    시스템에는 충분한 RAM이 있어야 하며 스왑이 발생하면 안 됩니다. Linux에서는 `overcommit_memory` 매개변수를 올바르게 설정하는 것을 잊지 마세요. 32비트와 64비트 Redis 인스턴스는 메모리 사용량이 다르다는 점에 유의하세요.
- 벤치마크에 RDB나 AOF를 사용할 계획이라면 시스템에 다른 I/O 활동이 없는지 확인하세요. RDB나 AOF 파일을 NAS나 NFS 공유, 또는 네트워크 대역폭이나 지연 시간에 영향을 주는 다른 장치(예를 들어 Amazon EC2의 EBS)에 두지 마세요.
- Redis 로깅 수준(loglevel 매개변수)을 warning 또는 notice로 설정하세요. 생성된 로그 파일을 원격 파일 시스템에 두지 마세요.
- 벤치마크 결과를 바꿀 수 있는 모니터링 도구를 사용하지 마세요. 예를 들어 통계를 수집하기 위해 일정한 간격으로 INFO를 사용하는 것은 아마 괜찮지만, MONITOR는 측정된 성능에 상당한 영향을 줍니다.

## 여러 Redis 버전에 대한 베어메탈 서버의 벤치마크 결과

릴리스되는 모든 버전에서 Redis 성능이 매끄럽게 유지되거나 개선되는 것은 매우 중요합니다.

이를 평가하기 위해 릴리스된 Redis 버전(v2.6.0부터)에 대해 벤치마크를 수행했습니다. 독립 실행형 redis-server에서 일련의 명령 유형에 `redis-benchmark`를 사용하고, 같은 벤치마크를 여러 번 반복하여 통계적 유의성을 확보하고 실행 간 분산을 측정했습니다.

사용한 하드웨어 플랫폼은 안정적인 베어메탈 HPE ProLiant DL380 Gen10 서버로, Intel(R) Xeon(R) Gold 6230 CPU @ 2.10GHz 한 개를 장착했습니다. Intel HT 기술과 CPU 주파수 스케일링을 비활성화하고, 구성 가능한 모든 BIOS 및 CPU 시스템 설정을 성능 우선으로 설정했습니다.

이 컴퓨터는 Ubuntu 18.04 Linux 릴리스 4.15.0-123을 실행했으며, Redis는 gcc 7.5.0으로 컴파일했습니다.
사용한 벤치마크 클라이언트(`redis-benchmark`)는 모든 테스트에서 `redis-benchmark 6.2.0 (git:445aa844)` 버전으로 고정했습니다.
redis-server와 redis-benchmark 프로세스 모두 특정 물리적 코어에 고정했습니다.

모든 테스트에서 다음 벤치마크 옵션을 사용했습니다.

- 테스트는 500만 개의 요청을 수행하는 50개의 동시 클라이언트로 진행했습니다.
- 테스트는 루프백 인터페이스를 사용하여 실행했습니다.
- 테스트는 파이프라이닝 없이 실행했습니다.
- 사용한 페이로드 크기는 256바이트입니다.
- 벤치마크 클라이언트가 병목이 되지 않도록 각 redis-benchmark 프로세스에 2개의 스레드를 사용했습니다.
- 문자열, 해시, 세트, 정렬된 세트 데이터 타입을 벤치마크했습니다.

아래에 데이터 타입별로 나누어 얻은 결과를 제시합니다.

![버전별 문자열 성능](../../../../../../../redis/img/operate_oss_and_stack_management_optimization_benchmarks_performance-strings.png.webp)

![버전별 해시 성능](../../../../../../../redis/img/operate_oss_and_stack_management_optimization_benchmarks_performance-hashes.png.webp)

![버전별 세트 성능](../../../../../../../redis/img/operate_oss_and_stack_management_optimization_benchmarks_performance-sets.png.webp)

![버전별 정렬된 세트 성능](../../../../../../../redis/img/operate_oss_and_stack_management_optimization_benchmarks_performance-sorted-sets.png.webp)

## 기타 Redis 벤치마킹 도구

Redis를 벤치마크하는 데 사용할 수 있는 타사 도구가 여러 가지 있습니다. 목표와 기능에 대한 자세한 내용은 각 도구의 문서를 참고하세요.

- [Redis Labs](https://twitter.com/RedisLabs)의 [memtier_benchmark](https://github.com/redislabs/memtier_benchmark)는 NoSQL Redis 및 Memcache 트래픽 생성 및 벤치마킹 도구입니다.
- [Twitter](https://twitter.com/twitter)의 [rpc-perf](https://github.com/twitter/rpc-perf)는 Redis와 Memcache를 지원하는 RPC 서비스 벤치마킹 도구입니다.
- [Yahoo @Yahoo](https://twitter.com/Yahoo)의 [YCSB](https://github.com/brianfrankcooper/YCSB)는 Redis를 포함한 많은 데이터베이스용 클라이언트가 있는 벤치마킹 프레임워크입니다.
