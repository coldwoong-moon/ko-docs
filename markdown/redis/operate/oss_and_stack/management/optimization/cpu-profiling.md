<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/cpu-profiling/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis CPU 프로파일링

on-CPU 프로파일링 및 추적을 위한 성능 엔지니어링 가이드

## 성능 체크리스트 채우기

Redis는 성능을 매우 중시하여 개발됩니다. 릴리스마다 매우 안정적이고 빠른 제품을 경험할 수 있도록 최선을 다하고 있습니다.

그럼에도 Redis의 효율성을 개선할 여지를 찾고 있거나 성능 저하(regression)를 조사하고 있다면, Redis 성능을 모니터링하고 분석하는 간결하고 체계적인 방법이 필요합니다.

이를 위해 다양한 방법론을 활용할 수 있습니다(수행하려는 문제/분석의 종류에 따라 더 적합한 것이 있습니다). Brendan Greg가 [다음 링크](http://www.brendangregg.com/methodology.html)에 엄선한 방법론 목록과 단계를 정리해 두었습니다.

병목이 무엇인지에 대한 질문에 답하려면 USE(Utilization Saturation and Errors) 방법을 권장합니다. 실용적으로 깊이 살펴보려면 다음의 시스템 리소스, 지표, 도구 간 매핑을 확인하세요. [USE 방법](http://www.brendangregg.com/USEmethod/use-rosetta.html).

### CPU가 병목인지 확인하기

이 가이드는 위의 방법론 중 하나를 따라 시스템 상태를 완전히 점검하고 병목이 CPU임을 확인했다고 가정합니다.
**대부분의 시간이 I/O, 잠금, 타이머, 페이징/스왑 등에서 차단되어 소비되는 것을 확인했다면 이 가이드는 적합하지 않습니다**.

### 빌드 전제 조건

올바른 on-CPU 분석을 위해서는 추적 도구가 Redis(그리고 Redis 모듈처럼 동적으로 로드되는 모든 라이브러리)의 스택 추적을 사용할 수 있어야 하며, 이를 먼저 수정해야 할 수 있습니다.

기본적으로 Redis는 `-O2` 스위치로 컴파일됩니다(프로파일링 중에도 이를 유지하려고 합니다). 이는 컴파일러 최적화가 활성화된다는 의미입니다. 많은 컴파일러는 런타임 최적화로 프레임 포인터를 생략하여(레지스터 하나를 절약함) 프레임 포인터 기반 스택 워킹을 깨뜨립니다. 이렇게 하면 Redis 실행 파일이 더 빨라지지만, 동시에 (다른 모든 프로그램과 마찬가지로) Redis를 추적하기가 더 어려워지며, 훨씬 더 깊을 수 있는(하지만 추적할 수 없는) 호출 스택에서 사용 가능한 마지막 프레임 포인터에 on-CPU 시간을 잘못 귀속시킬 수 있습니다.

다음을 확인하는 것이 중요합니다.

- 디버그 정보가 있음: 컴파일 옵션 `-g`
- 프레임 포인터 레지스터가 있음: `-fno-omit-frame-pointer`
- 프로덕션 실행 시간을 정확하게 나타내기 위해 여전히 최적화를 적용하여 실행함. 즉, 다음을 유지함: `-O2`

redis 메인 저장소에서 다음과 같이 할 수 있습니다.

```
$ make REDIS_CFLAGS="-g -fno-omit-frame-pointer"
```

## 성능 저하 및/또는 잠재적인 **on-CPU 성능** 개선을 식별하기 위한 도구 모음

이 문서는 특히 **on-CPU** 리소스 병목 분석에 초점을 맞춥니다. 즉, 스레드가 on-CPU로 실행되는 동안 CPU 사이클을 어디에 소비하는지, 그리고 그만큼 중요하게 해당 사이클이 실제로 계산에 사용되는지 아니면 메모리 I/O, 캐시 미스 등을 기다리며 정체(차단이 아님!)되어 있는지 이해하는 데 관심이 있습니다.

이를 위해 툴킷(perf, bcc 도구)과 하드웨어별 PMC(Performance Monitoring Counters)를 활용하여 다음을 진행합니다.

- 핫스팟 분석(perf 또는 bcc 도구): 코드 실행을 프로파일링하고 어떤 함수가 가장 많은 시간을 소비하여 최적화 대상이 되는지 판단합니다. perf 또는 bcc/BPF 추적 도구로 핫스팟을 수집, 보고, 시각화하는 두 가지 방법을 소개합니다.

- 호출 횟수 분석: 함수 호출을 포함한 이벤트를 세어 여러 호출/구성 요소를 한 번에 연관 지을 수 있게 하며, bcc/BPF 추적 도구를 활용합니다.

- 하드웨어 이벤트 샘플링: 메모리 I/O, 정체 사이클, 캐시 미스를 포함한 CPU 동작을 이해하는 데 매우 중요합니다.

### 도구 전제 조건

다음 단계는 Linux perf_events(일명 ["perf"](https://man7.org/linux/man-pages/man1/perf.1.html)), [bcc/BPF 추적 도구](https://github.com/iovisor/bcc), Brendan Greg의 [FlameGraph 저장소](https://github.com/brendangregg/FlameGraph)를 활용합니다.

미리 다음을 완료했다고 가정합니다.

- 시스템에 perf 도구를 설치했습니다. 대부분의 Linux 배포판은 이를 커널 관련 패키지로 제공합니다. perf 도구에 대한 자세한 내용은 perf [위키](https://perf.wiki.kernel.org/)에서 확인할 수 있습니다.
- [bcc/BPF](https://github.com/iovisor/bcc/blob/master/INSTALL.md#installing-bcc) 설치 지침에 따라 컴퓨터에 bcc 툴킷을 설치했습니다.
- Brendan Greg의 [FlameGraph 저장소](https://github.com/brendangregg/FlameGraph)를 복제하고, 접힌 스택 추적과 Flame Graph를 생성하기 위해 `difffolded.pl`과 `flamegraph.pl` 파일에 접근할 수 있게 했습니다.

## perf 또는 eBPF를 사용한 핫스팟 분석(스택 추적 샘플링)

일정한 시간 간격으로 스택 추적을 샘플링하여 CPU 사용량을 프로파일링하는 것은 성능에 중요한 코드 구간(핫스팟)을 식별하는 빠르고 쉬운 방법입니다.

### perf를 사용하여 스택 추적 샘플링하기

특정 시간(예를 들어 60초) 동안 초당 999개 샘플의 샘플링 빈도로 redis-server의 사용자 수준 및 커널 수준 스택을 모두 프로파일링하려면 다음과 같이 합니다.

```
$ perf record -g --pid $(pgrep redis-server) -F 999 -- sleep 60
```

#### perf report를 사용하여 기록된 프로파일 정보 표시하기

기본적으로 perf record는 현재 작업 디렉터리에 perf.data 파일을 생성합니다.

그런 다음 호출 그래프 포함 최소 임계값을 0.5%로 하여 호출 그래프 출력(호출 체인, 스택 역추적)과 함께 보고할 수 있습니다.

```
$ perf report -g "graph,0.5,caller"
```

고급 필터링, 정렬, 집계 기능은 [perf report](https://man7.org/linux/man-pages/man1/perf-report.1.html) 문서를 참고하세요.

#### Flame Graph를 사용하여 기록된 프로파일 정보 시각화하기

[Flame graph](http://www.brendangregg.com/flamegraphs.html)를 사용하면 자주 실행되는 코드 경로를 빠르고 정확하게 시각화할 수 있습니다. [github](https://github.com/brendangregg/FlameGraph)에 있는 Brendan Greg의 오픈 소스 프로그램을 사용하여 생성할 수 있으며, 이 프로그램은 접힌 스택 파일에서 대화형 SVG를 만듭니다.

구체적으로 perf의 경우 생성된 perf.data를 캡처된 스택으로 변환하고 각 스택을 한 줄로 접어야 합니다. 그런 다음 다음과 같이 on-CPU flame graph를 렌더링할 수 있습니다.

```
$ perf script > redis.perf.stacks
$ stackcollapse-perf.pl redis.perf.stacks > redis.folded.stacks
$ flamegraph.pl redis.folded.stacks > redis.svg
```

기본적으로 perf script는 현재 작업 디렉터리에 perf.data 파일을 생성합니다. 고급 사용법은 [perf script](https://linux.die.net/man/1/perf-script) 문서를 참고하세요.

(차분 시각화 같은) 더 고급 스택 추적 시각화는 [FlameGraph 사용 옵션](https://github.com/brendangregg/FlameGraph#options)을 참고하세요.

#### 기록된 프로파일 정보 보관 및 공유하기

수집이 이루어진 컴퓨터가 아닌 다른 컴퓨터에서 perf.data 내용을 분석할 수 있게 하려면, perf.data 파일과 함께 기록 데이터 파일에서 발견된 build-id가 있는 모든 오브젝트 파일을 내보내야 합니다.
이는 [perf-archive.sh](https://github.com/torvalds/linux/blob/master/tools/perf/perf-archive.sh) 스크립트를 사용하여 쉽게 할 수 있습니다.

```
$ perf-archive.sh perf.data
```

이제 다음을 실행하세요.

```
$ tar xvf perf.data.tar.bz2 -C ~/.debug
```

이 명령은 `perf report`를 실행해야 하는 컴퓨터에서 실행합니다.

### bcc/BPF의 profile을 사용하여 스택 추적 샘플링하기

perf와 마찬가지로 Linux 커널 4.9부터는 BPF에 최적화된 프로파일링을 완전히 사용할 수 있으며, 프로파일링 중에 CPU(스택 추적의 빈도를 커널 컨텍스트에서 세므로)와 디스크 I/O 리소스에 대한 오버헤드가 더 낮습니다.

그 외에도 bcc/BPF의 profile 도구만 사용하면, 스택 추적 분석이 주된 목표인 경우 perf.data와 중간 단계도 없앨 수 있습니다. bcc의 profile 도구를 사용하여 flame graph 생성에 쓸 접힌 형식을 직접 출력할 수 있습니다.

```
$ /usr/share/bcc/tools/profile -F 999 -f --pid $(pgrep redis-server) --duration 60 > redis.folded.stacks
```

이렇게 하면 모든 전처리를 없애고 단일 명령으로 on-CPU flame graph를 렌더링할 수 있습니다.

```
$ flamegraph.pl redis.folded.stacks > redis.svg
```

### Flame Graph를 사용하여 기록된 프로파일 정보 시각화하기

## bcc/BPF를 사용한 호출 횟수 분석

함수는 코드가 느리거나 자주 호출되기 때문에 상당한 CPU 사이클을 소비할 수 있습니다. 함수가 어떤 속도로 호출되는지 알아보려면 BCC의 `funccount` 도구를 사용하는 호출 횟수 분석을 활용할 수 있습니다.

```
$ /usr/share/bcc/tools/funccount 'redis-server:(call*|*Read*|*Write*)' --pid $(pgrep redis-server) --duration 60
Tracing 64 functions for "redis-server:(call*|*Read*|*Write*)"... Hit Ctrl-C to end.

FUNC                                    COUNT
call                                      334
handleClientsWithPendingWrites            388
clientInstallWriteHandler                 388
postponeClientRead                        514
handleClientsWithPendingReadsUsingThreads      735
handleClientsWithPendingWritesUsingThreads      735
prepareClientToWrite                     1442
Detaching...
```

위 출력은 추적하는 동안 Redis의 call() 함수가 334번, handleClientsWithPendingWrites()가 388번 호출되었음을 보여 줍니다.

## PMC(Performance Monitoring Counters)를 사용한 하드웨어 이벤트 계수

많은 최신 프로세서에는 PMC(Performance Monitoring Counters)를 노출하는 성능 모니터링 유닛(PMU)이 있습니다. PMC는 메모리 I/O, 정체 사이클, 캐시 미스를 포함한 CPU 동작을 이해하는 데 매우 중요하며, 다른 어디에서도 얻을 수 없는 저수준 CPU 성능 통계를 제공합니다.

PMU의 설계와 기능은 CPU마다 다르므로 `perf list`를 사용하여 CPU가 지원하는 카운터와 기능을 확인해야 합니다.

특히 redis 프로세스에 대해 60초 동안 사이클당 명령어 수, 실행된 마이크로옵 수, 마이크로옵이 디스패치되지 않은 사이클 수, 메모리에서 정체된 사이클 수(메모리 유형별 정체 포함)를 계산하려면 다음과 같이 합니다.

```
$ perf stat -e "cpu-clock,cpu-cycles,instructions,uops_executed.core,uops_executed.stall_cycles,cache-references,cache-misses,cycle_activity.stalls_total,cycle_activity.stalls_mem_any,cycle_activity.stalls_l3_miss,cycle_activity.stalls_l2_miss,cycle_activity.stalls_l1d_miss" --pid $(pgrep redis-server) -- sleep 60

Performance counter stats for process id '3038':

  60046.411437      cpu-clock (msec)          #    1.001 CPUs utilized          
  168991975443      cpu-cycles                #    2.814 GHz                      (36.40%)
  388248178431      instructions              #    2.30  insn per cycle           (45.50%)
  443134227322      uops_executed.core        # 7379.862 M/sec                    (45.51%)
   30317116399      uops_executed.stall_cycles #  504.895 M/sec                    (45.51%)
     670821512      cache-references          #   11.172 M/sec                    (45.52%)
      23727619      cache-misses              #    3.537 % of all cache refs      (45.43%)
   30278479141      cycle_activity.stalls_total #  504.251 M/sec                    (36.33%)
   19981138777      cycle_activity.stalls_mem_any #  332.762 M/sec                    (36.33%)
     725708324      cycle_activity.stalls_l3_miss #   12.086 M/sec                    (36.33%)
    8487905659      cycle_activity.stalls_l2_miss #  141.356 M/sec                    (36.32%)
   10011909368      cycle_activity.stalls_l1d_miss #  166.736 M/sec                    (36.31%)

  60.002765665 seconds time elapsed
```

PMC를 사용할 수 있는 매우 다른 두 가지 방법(계수와 샘플링)이 있으며, 이 분석에서는 PMC 계수에만 초점을 맞추었다는 점을 아는 것이 중요합니다. Brendan Greg가 다음 [링크](http://www.brendangregg.com/blog/2017-05-04/the-pmcs-of-ec2.html)에서 이를 명확하게 설명합니다.
