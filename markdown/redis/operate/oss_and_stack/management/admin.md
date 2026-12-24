<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/admin/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 운영 관리

프로덕션 환경에서 Redis를 구성하고 관리하기 위한 조언

## Redis 설정 팁

### Linux

- Linux 운영 체제를 사용하여 Redis를 배포하세요. Redis는 OS X에서도 테스트하며, 때때로 FreeBSD와 OpenBSD 시스템에서도 테스트합니다. 하지만 대부분의 스트레스 테스트를 수행하고 대부분의 프로덕션 배포를 실행하는 곳은 Linux입니다.

- Linux 커널의 메모리 오버커밋(overcommit memory) 설정을 1로 지정하세요. `/etc/sysctl.conf`에 `vm.overcommit_memory = 1`을 추가합니다. 그런 다음 재부팅하거나 `sysctl vm.overcommit_memory=1` 명령을 실행하여 설정을 활성화합니다. 자세한 내용은 [FAQ: Linux에서 fork() 오류로 백그라운드 저장이 실패하나요?](../../../develop/get-started/faq.md#background-saving-fails-with-a-fork-error-on-linux)를 참고하세요.

- Linux 커널 기능인 Transparent Huge Pages가 Redis의 메모리 사용량과 지연 시간에 영향을 주지 않도록 `echo never > /sys/kernel/mm/transparent_hugepage/enabled` 명령을 실행하여 비활성화하세요. 추가 배경 정보는 [지연 시간 진단 - Transparent Huge Pages로 인한 지연 시간](optimization/latency.md)을 참고하세요.

### 메모리

- 스왑이 활성화되어 있고 스왑 파일 크기가 시스템의 메모리 용량과 같은지 확인하세요. Linux에 스왑이 설정되어 있지 않은데 Redis 인스턴스가 실수로 메모리를 너무 많이 소비하면, 메모리가 부족해져 Redis가 비정상 종료되거나 Linux 커널 OOM killer가 Redis 프로세스를 종료할 수 있습니다. 스왑을 활성화하면 지연 시간 급증을 감지하고 대응할 수 있습니다.

- 인스턴스에 `maxmemory` 옵션 한도를 명시적으로 설정하여, 시스템 메모리 한도에 가까워졌을 때 실패하는 대신 오류를 보고하도록 하세요. `maxmemory`는 데이터 외에 Redis의 오버헤드와 조각화 오버헤드를 계산하여 설정해야 한다는 점에 유의하세요. 따라서 사용 가능한 메모리가 10GB라고 생각되면 8 또는 9로 설정하세요.

- 쓰기가 많은 애플리케이션에서 Redis를 사용하는 경우, RDB 파일을 디스크에 저장하거나 AOF 로그를 재작성하는 동안 Redis는 평소 사용하는 메모리의 최대 2배까지 사용할 수 있습니다. 추가로 사용하는 메모리는 저장 과정에서 쓰기로 수정된 메모리 페이지 수에 비례하므로, 흔히 이 시간 동안 건드린 키(또는 집합체 타입 항목) 수에 비례합니다. 이에 맞게 메모리 크기를 정하세요.

- 문제 해결에 도움이 되는 [`LATENCY DOCTOR`](https://redis.io/docs/latest/commands/latency-doctor/)와 [`MEMORY DOCTOR`](https://redis.io/docs/latest/commands/memory-doctor/) 명령을 참고하세요.

### 이미징

- daemontools에서 실행할 때는 `daemonize no`를 사용하세요.

### 복제

- Redis가 사용하는 메모리 양에 비례하여 충분한 크기의 복제 백로그를 설정하세요. 백로그가 있으면 복제본이 프라이머리(마스터) 인스턴스와 훨씬 더 쉽게 동기화할 수 있습니다.

- 복제를 사용하면 영속성이 비활성화되어 있어도 Redis가 RDB 저장을 수행합니다. (디스크 없는 복제에는 해당하지 않습니다.) 마스터에서 디스크를 사용하지 않는다면 디스크 없는 복제를 활성화하세요.

- 복제를 사용하는 경우, 마스터의 영속성이 활성화되어 있거나 마스터가 비정상 종료 시 자동으로 다시 시작하지 않는지 확인하세요. 복제본은 마스터의 정확한 사본을 유지하려고 하므로, 마스터가 빈 데이터 집합으로 다시 시작하면 복제본의 데이터도 지워집니다.

### 보안

- 기본적으로 Redis는 인증을 요구하지 않으며 모든 네트워크 인터페이스에서 수신 대기합니다. Redis를 인터넷이나 공격자가 접근할 수 있는 다른 곳에 노출된 상태로 두면 이는 큰 보안 문제입니다. 이것이 얼마나 위험할 수 있는지는 예를 들어 [이 공격](http://antirez.com/news/96)을 참고하세요. Redis를 보호하는 방법에 대한 정보는 [보안 페이지](security/index.md)를 확인하세요.

## EC2에서 Redis 실행하기

- PV 기반 인스턴스가 아니라 HVM 기반 인스턴스를 사용하세요.
- 오래된 인스턴스 패밀리를 사용하지 마세요. 예를 들어 PV를 사용하는 m1.medium 대신 HVM을 사용하는 m3.medium을 사용하세요.
- EC2 EBS 볼륨과 함께 Redis 영속성을 사용할 때는 주의해야 합니다. EBS 볼륨은 때때로 지연 시간이 긴 특성을 보이기 때문입니다.
- 복제본이 마스터와 동기화할 때 문제가 있으면 새로운 디스크 없는 복제를 사용해 볼 수 있습니다.

## 다운타임 없이 Redis 인스턴스를 업그레이드하거나 다시 시작하기

Redis는 서버에서 오래 실행되는 프로세스로 설계되었습니다. [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 명령을 사용하면 다시 시작하지 않고도 많은 구성 옵션을 수정할 수 있습니다. Redis를 다시 시작하지 않고 AOF에서 RDB 스냅샷 영속성으로, 또는 그 반대로 전환할 수도 있습니다. 자세한 내용은 `CONFIG GET *` 명령의 출력을 확인하세요.

때때로 다시 시작해야 하는 경우가 있습니다. 예를 들어 Redis 프로세스를 새 버전으로 업그레이드하거나, 현재 [`CONFIG`](https://redis.io/docs/latest/commands/config/) 명령이 지원하지 않는 구성 매개변수를 수정해야 하는 경우입니다.

다운타임을 피하려면 다음 단계를 따르세요.

- 새 Redis 인스턴스를 현재 Redis 인스턴스의 복제본으로 설정합니다. 이렇게 하려면 다른 서버가 필요하거나, Redis 인스턴스 두 개를 동시에 실행하기에 충분한 RAM을 갖춘 서버가 필요합니다.

- 단일 서버를 사용하는 경우 복제본을 마스터 인스턴스와 다른 포트에서 시작하세요. 그러지 않으면 복제본을 시작할 수 없습니다.

- 복제의 초기 동기화가 완료될 때까지 기다립니다. 복제본의 로그 파일을 확인하세요.

- [`INFO`](https://redis.io/docs/latest/commands/info/)를 사용하여 마스터와 복제본의 키 개수가 같은지 확인합니다. `redis-cli`를 사용하여 복제본이 예상대로 동작하고 명령에 응답하는지 확인합니다.

- `CONFIG SET slave-read-only no`를 사용하여 복제본에 대한 쓰기를 허용합니다.

- 모든 클라이언트가 새 인스턴스(복제본)를 사용하도록 구성합니다. 전환하는 동안 어떤 클라이언트도 이전 마스터에 쓸 수 없도록 [`CLIENT PAUSE`](https://redis.io/docs/latest/commands/client-pause/) 명령을 사용하는 것이 좋을 수 있습니다.

- 마스터가 더 이상 쿼리를 받지 않는 것을 확인한 후([`MONITOR`](https://redis.io/docs/latest/commands/monitor/) 명령을 사용하여 확인할 수 있습니다), `REPLICAOF NO ONE` 명령을 사용하여 복제본을 마스터로 선출한 다음 이전 마스터를 종료합니다.

[Redis Sentinel](sentinel.md) 또는 [Redis 클러스터](scaling.md)를 사용하는 경우, 새 버전으로 업그레이드하는 가장 간단한 방법은 복제본을 하나씩 차례로 업그레이드하는 것입니다. 그런 다음 수동 장애 조치를 수행하여 업그레이드된 복제본 중 하나를 마스터로 승격하고, 마지막으로 남은 복제본을 업그레이드할 수 있습니다.

---
**참고**

Redis 클러스터 4.0은 클러스터 버스 프로토콜 수준에서 Redis 클러스터 3.2와 호환되지 않으므로, 이 경우에는 전체를 한꺼번에 다시 시작해야 합니다. 하지만 Redis 5 클러스터 버스는 Redis 4와 하위 호환됩니다.

---
