<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/latency-monitor/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 지연 시간 모니터링

Redis에서 느린 서버 이벤트 찾기

Redis는 까다로운 사용 사례에 흔히 사용됩니다. 이러한 경우 인스턴스당 초당 많은 수의 쿼리를 처리하면서도 평균 응답 시간과 최악의 경우 지연 시간에 대한 엄격한 요구 사항도 충족해야 합니다.

Redis는 인메모리 시스템이지만, 디스크에 영속화하는 경우처럼 여러 방식으로 운영 체제와 상호 작용합니다.
또한 Redis는 풍부한 명령 집합을 구현합니다. 어떤 명령은 빠르며 상수 시간이나 로그 시간에 실행됩니다. 다른 명령은 더 느린 O(N) 명령으로, 지연 시간 급증을 일으킬 수 있습니다.

마지막으로 Redis는 단일 스레드입니다. 이는 보통 코어당 수행할 수 있는 작업량과 제공할 수 있는 지연 시간 수치의 관점에서 장점입니다. 하지만 단일 스레드가 키 만료와 같은 특정 작업을 서비스 중인 다른 클라이언트에 영향을 주지 않도록 점진적으로 수행할 수 있어야 하므로, 지연 시간 면에서는 도전 과제가 됩니다.

이러한 모든 이유로 Redis 2.8.13은 사용자가 가능한 지연 시간 문제를 확인하고 해결하는 데 도움이 되는 **지연 시간 모니터링(Latency Monitoring)**이라는 새로운 기능을 도입했습니다. 지연 시간 모니터링은 다음과 같은 개념적 부분으로 구성됩니다.

- 지연 시간에 민감한 여러 코드 경로를 샘플링하는 지연 시간 훅
- 이벤트별로 나눈 지연 시간 급증의 시계열 기록
- 시계열에서 원시 데이터를 가져오는 보고 엔진
- 측정값에 따라 사람이 읽을 수 있는 보고서와 힌트를 제공하는 분석 엔진

이 문서의 나머지 부분에서는 지연 시간 모니터링 하위 시스템을 자세히 다룹니다. Redis와 지연 시간이라는 일반적인 주제에 대한 자세한 내용은 [Redis 지연 시간 문제 해결](latency.md)을 참고하세요.

## 이벤트와 시계열

모니터링되는 코드 경로는 각각 다른 이름을 가지며 이를 *이벤트*라고 합니다.
예를 들어 `command`는 느릴 가능성이 있는 명령 실행의 지연 시간 급증을 측정하는 이벤트이고, `fast-command`는 O(1) 및 O(log N) 명령을 모니터링하는 이벤트의 이름입니다. 다른 이벤트는 덜 일반적이며 Redis가 수행하는 특정 작업을 모니터링합니다. 예를 들어 `fork` 이벤트는 Redis가 `fork(2)` 시스템 호출을 실행하는 데 걸리는 시간만 모니터링합니다.

지연 시간 급증은 실행하는 데 구성된 지연 시간 임계값보다 더 오래 걸리는 이벤트입니다. 모니터링되는 모든 이벤트에는 별도의 시계열이 연결됩니다. 시계열은 다음과 같이 동작합니다.

- 지연 시간 급증이 발생할 때마다 해당 시계열에 기록됩니다.
- 모든 시계열은 160개의 요소로 구성됩니다.
- 각 요소는 지연 시간 급증이 측정된 시간의 Unix 타임스탬프와 이벤트를 실행하는 데 걸린 밀리초 수로 이루어진 쌍입니다.
- 같은 이벤트에 대해 같은 초에 발생한 지연 시간 급증은 최대 지연 시간을 취하여 병합됩니다. 임계값이 낮아 주어진 이벤트에 대해 지연 시간 급증이 연속으로 측정되더라도, 최소 160초의 기록을 사용할 수 있습니다.
- 모든 요소에 대해 역대 최대 지연 시간을 기록합니다.

이 프레임워크는 다음 이벤트의 실행 시간에서 지연 시간 급증을 모니터링하고 기록합니다.

- `command`: 일반 명령입니다.
- `fast-command`: O(1) 및 O(log N) 명령입니다.
- `fork`: `fork(2)` 시스템 호출입니다.
- `rdb-unlink-temp-file`: `unlink(2)` 시스템 호출입니다.
- `aof-fsync-always`: `appendfsync allways` 정책에 의해 호출될 때의 `fsync(2)` 시스템 호출입니다.
- `aof-write`: AOF에 쓰기입니다. `write(2)` 시스템 호출을 모두 포괄하는 이벤트입니다.
- `aof-write-pending-fsync`: 대기 중인 fsync가 있을 때의 `write(2)` 시스템 호출입니다.
- `aof-write-active-child`: 활성 자식 프로세스가 있을 때의 `write(2)` 시스템 호출입니다.
- `aof-write-alone`: 대기 중인 fsync와 활성 자식 프로세스가 모두 없을 때의 `write(2)` 시스템 호출입니다.
- `aof-fstat`: `fstat(2)` 시스템 호출입니다.
- `aof-rename`: [`BGREWRITEAOF`](https://redis.io/docs/latest/commands/bgrewriteaof/)를 완료한 후 임시 파일의 이름을 바꾸기 위한 `rename(2)` 시스템 호출입니다.
- `aof-rewrite-diff-write`: [`BGREWRITEAOF`](https://redis.io/docs/latest/commands/bgrewriteaof/)를 수행하는 동안 누적된 차이를 쓰는 작업입니다.
- `active-defrag-cycle`: 능동 조각 모음(active defragmentation) 주기입니다.
- `expire-cycle`: 만료 주기입니다.
- `eviction-cycle`: 제거(eviction) 주기입니다.
- `eviction-del`: 제거 주기 중의 삭제입니다.

## 지연 시간 모니터링을 활성화하는 방법

한 사용 사례에서 긴 지연 시간이 다른 사용 사례에서는 길다고 여겨지지 않을 수 있습니다. 어떤 애플리케이션은 모든 쿼리를 1밀리초 미만에 처리해야 할 수 있습니다. 다른 애플리케이션에서는 소수의 클라이언트가 가끔 2초의 지연 시간을 겪는 것이 허용될 수 있습니다.

지연 시간 모니터를 활성화하는 첫 번째 단계는 **지연 시간 임계값**을 밀리초 단위로 설정하는 것입니다. 지정한 임계값보다 오래 걸리는 이벤트만 지연 시간 급증으로 기록됩니다. 사용자는 필요에 따라 임계값을 설정해야 합니다. 예를 들어 애플리케이션이 허용할 수 있는 최대 지연 시간이 100밀리초라면, 서버를 100밀리초 이상 차단하는 모든 이벤트를 기록하도록 임계값을 설정해야 합니다.

프로덕션 서버에서 런타임에 지연 시간 모니터를 활성화하려면 다음 명령을 사용합니다.

```
CONFIG SET latency-monitor-threshold 100
```

지연 시간 모니터링의 실제 비용은 0에 가깝지만, 모니터링은 기본적으로 꺼져 있습니다(임계값이 0으로 설정됨). 지연 시간 모니터링에 필요한 메모리는 매우 작지만, 잘 동작하고 있는 Redis 인스턴스의 기본 메모리 사용량을 늘릴 이유는 없습니다.

## LATENCY 명령으로 정보 보고하기

지연 시간 모니터링 하위 시스템에 대한 사용자 인터페이스는 [`LATENCY`](https://redis.io/docs/latest/commands/latency/) 명령입니다.
다른 많은 Redis 명령과 마찬가지로 [`LATENCY`](https://redis.io/docs/latest/commands/latency/)는 동작을 변경하는 하위 명령을 받습니다. 하위 명령은 다음과 같습니다.

- [`LATENCY LATEST`](https://redis.io/docs/latest/commands/latency-latest/) - 모든 이벤트의 최신 지연 시간 샘플을 반환합니다.
- [`LATENCY HISTORY`](https://redis.io/docs/latest/commands/latency-history/) - 주어진 이벤트의 지연 시간 시계열을 반환합니다.
- [`LATENCY RESET`](https://redis.io/docs/latest/commands/latency-reset/) - 하나 이상의 이벤트에 대한 지연 시간 시계열 데이터를 재설정합니다.
- [`LATENCY GRAPH`](https://redis.io/docs/latest/commands/latency-graph/) - 이벤트의 지연 시간 샘플을 ASCII 아트 그래프로 렌더링합니다.
- [`LATENCY DOCTOR`](https://redis.io/docs/latest/commands/latency-doctor/) - 사람이 읽을 수 있는 지연 시간 분석 보고서로 응답합니다.

자세한 내용은 각 하위 명령의 문서 페이지를 참고하세요.
