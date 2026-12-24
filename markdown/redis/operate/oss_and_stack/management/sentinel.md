<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Sentinel을 사용한 고가용성

클러스터링하지 않은 Redis의 고가용성

Redis Sentinel은 [Redis Cluster](scaling.md)를 사용하지 않을 때 Redis에 고가용성을 제공합니다.

Redis Sentinel은 모니터링, 알림 같은 다른 부수적인 작업도 제공하며
클라이언트의 구성 제공자 역할을 합니다.

다음은 거시적 수준(즉 *큰 그림*)에서 본 Sentinel 기능의 전체 목록입니다.

- **모니터링**. Sentinel은 마스터 인스턴스와 복제본 인스턴스가 예상대로 동작하는지 끊임없이 확인합니다.
- **알림**. Sentinel은 모니터링하는 Redis 인스턴스 중 하나에 문제가 있음을 API를 통해 시스템 관리자나 다른 컴퓨터 프로그램에 알릴 수 있습니다.
- **자동 장애 조치**. 마스터가 예상대로 동작하지 않으면 Sentinel은 장애 조치 프로세스를 시작할 수 있습니다. 이 프로세스에서는 복제본이 마스터로 승격되고, 다른 추가 복제본은 새 마스터를 사용하도록 다시 구성되며, Redis 서버를 사용하는 애플리케이션은 연결할 때 사용할 새 주소를 통보받습니다.
- **구성 제공자**. Sentinel은 클라이언트의 서비스 검색을 위한 신뢰할 수 있는 출처 역할을 합니다. 클라이언트는 Sentinel에 연결하여 주어진 서비스를 담당하는 현재 Redis 마스터의 주소를 묻습니다. 장애 조치가 발생하면 Sentinel은 새 주소를 보고합니다.

## 분산 시스템으로서의 Sentinel

Redis Sentinel은 분산 시스템입니다.

Sentinel 자체는 여러 Sentinel 프로세스가 함께 협력하는 구성으로 실행되도록 설계되었습니다. 여러 Sentinel 프로세스가 협력할 때의 장점은 다음과 같습니다.

1. 장애 감지는 주어진 마스터를 더 이상 사용할 수 없다는 사실에 여러 Sentinel이 동의할 때 수행됩니다. 이는 오탐의 가능성을 낮춥니다.
2. 모든 Sentinel 프로세스가 동작하지 않더라도 Sentinel은 동작하므로, 시스템이 장애에 강해집니다. 어차피 그 자체가 단일 장애점인 장애 조치 시스템은 의미가 없습니다.

Sentinel, Redis 인스턴스(마스터와 복제본), 그리고 Sentinel 및 Redis에 연결하는
클라이언트를 합친 것도 특정한 속성을 가진 더 큰 분산 시스템입니다. 이 문서에서는
Sentinel의 기본 속성을 이해하는 데 필요한 기본 정보부터 시작하여, Sentinel이
정확히 어떻게 동작하는지 이해하기 위한 더 복잡한 정보(선택 사항)까지 개념을
점진적으로 소개합니다.

## Sentinel 빠른 시작

### Sentinel 얻기

Sentinel의 현재 버전은 **Sentinel 2**라고 합니다. 이는 더 강력하고 예측하기 쉬운
알고리즘(이 문서에서 설명함)을 사용하여 초기 Sentinel 구현을 다시 작성한
것입니다.

Redis Sentinel의 안정적인 릴리스는 Redis 2.8부터 함께 제공됩니다.

새로운 개발은 *unstable* 브랜치에서 수행되며, 새 기능은 안정적이라고 간주되는
즉시 최신 안정 브랜치에 백포트되는 경우가
있습니다.

Redis 2.6과 함께 제공된 Redis Sentinel 버전 1은 사용 중단되었으므로 사용해서는 안 됩니다.

### Sentinel 실행하기

`redis-sentinel` 실행 파일을 사용하는 경우(또는 `redis-server` 실행 파일에 대한
해당 이름의 심볼릭 링크가 있는 경우) 다음 명령줄로 Sentinel을 실행할 수
있습니다.

```
redis-sentinel /path/to/sentinel.conf
```

그렇지 않으면 `redis-server` 실행 파일을 직접 사용하여 Sentinel 모드로 시작할 수
있습니다.

```
redis-server /path/to/sentinel.conf --sentinel
```

두 방법 모두 똑같이 동작합니다.

하지만 Sentinel을 실행할 때는 구성 파일을 사용하는 것이 **필수입니다**. 시스템이 이 파일을 사용하여 현재 상태를 저장하고, 다시 시작할 때 이를 다시 로드하기 때문입니다. 구성 파일을 제공하지 않거나 구성 파일 경로에 쓸 수 없으면 Sentinel은 시작을 거부합니다.

Sentinel은 기본적으로 **TCP 포트 26379에서 연결을 수신하므로**, Sentinel이
동작하려면 다른 Sentinel 인스턴스의 IP 주소에서 연결을 받을 수 있도록 서버의
포트 26379가 **열려 있어야 합니다**.
그렇지 않으면 Sentinel이 서로 통신할 수 없고 무엇을 할지 합의할 수 없으므로 장애
조치가 절대 수행되지 않습니다.

### 배포하기 전에 Sentinel에 대해 알아야 할 기본 사항

1. 견고한 배포를 위해서는 Sentinel 인스턴스가 세 개 이상 필요합니다.
2. 세 개의 Sentinel 인스턴스는 독립적으로 장애가 발생한다고 여겨지는 컴퓨터나 가상 머신에 배치해야 합니다. 예를 들어 서로 다른 물리적 서버나, 서로 다른 가용 영역에서 실행되는 가상 머신입니다.
3. Redis는 비동기 복제를 사용하므로, Sentinel + Redis 분산 시스템은 장애 중에 확인 응답한 쓰기가 유지된다고 보장하지 않습니다. 하지만 쓰기를 잃을 수 있는 기간을 특정 순간으로 제한하도록 Sentinel을 배포하는 방법이 있으며, 이보다 덜 안전하게 배포하는 방법도 있습니다.
4. 클라이언트에 Sentinel 지원이 필요합니다. 널리 사용되는 클라이언트 라이브러리에는 Sentinel 지원이 있지만 모두 그런 것은 아닙니다.
5. 개발 환경에서, 또는 가능하다면 더 좋게는 프로덕션 환경에서 때때로 동작하는지 테스트하지 않으면 안전한 HA 설정은 없습니다. 잘못된 구성이 있어도 너무 늦었을 때(마스터가 동작을 멈춘 새벽 3시)에야 드러날 수 있습니다.
6. **Sentinel, Docker 또는 다른 형태의 네트워크 주소 변환이나 포트 매핑은 주의해서 함께 사용해야 합니다**: Docker는 포트를 다시 매핑하므로, 다른 Sentinel 프로세스와 마스터의 복제본 목록에 대한 Sentinel의 자동 검색을 깨뜨립니다. 자세한 내용은 이 문서 뒷부분의 [*Sentinel과 Docker*에 대한 절](#sentinel-docker-nat-and-possible-issues)을 확인하세요.

### Sentinel 구성하기

Redis 소스 배포판에는 Sentinel을 구성하는 데 사용할 수 있는, 자체 설명이 포함된
예제 구성 파일인 `sentinel.conf`라는 파일이 있습니다. 일반적인 최소 구성 파일은
다음과 같습니다.

```
sentinel monitor mymaster 127.0.0.1 6379 2
sentinel down-after-milliseconds mymaster 60000
sentinel failover-timeout mymaster 180000
sentinel parallel-syncs mymaster 1

sentinel monitor resque 192.168.1.3 6380 4
sentinel down-after-milliseconds resque 10000
sentinel failover-timeout resque 180000
sentinel parallel-syncs resque 5
```

모니터링할 마스터만 지정하면 되며, 분리된 각 마스터(복제본이 몇 개든 있을 수
있음)에 서로 다른 이름을 지정합니다. 복제본은 자동으로 검색되므로 지정할 필요가
없습니다. Sentinel은 (다시 시작할 때 정보를 유지하기 위해) 복제본에 대한 추가
정보로 구성을 자동으로 업데이트합니다. 장애 조치 중에 복제본이 마스터로 승격될
때마다, 그리고 새 Sentinel이 검색될 때마다 구성이 다시
기록됩니다.

위의 구성 예제는 기본적으로 각각 마스터와 개수가 정해지지 않은 복제본으로 구성된 두
개의 Redis 인스턴스 집합을 모니터링합니다. 한 인스턴스 집합은 `mymaster`라고 하고,
다른 하나는 `resque`라고 합니다.

`sentinel monitor` 문의 인수의 의미는 다음과 같습니다.

```
sentinel monitor <master-name> <ip> <port> <quorum>
```

명확하게 하기 위해 구성 옵션의 의미를 한 줄씩 확인해
보겠습니다.

첫 번째 줄은 주소 127.0.0.1과 포트 6379에 있는 *mymaster*라는 마스터를 정족수 2로
모니터링하도록 Redis에 지시하는 데 사용합니다. **정족수(quorum)** 인수를 제외하면
모든 것이 분명합니다.

- **정족수**는 마스터를 실제로 실패로 표시하고, 가능하면 장애 조치 절차를 시작하기 위해 마스터에 접근할 수 없다는 사실에 동의해야 하는 Sentinel의 수입니다.
- 하지만 **정족수는 장애를 감지하는 데만 사용합니다**. 실제로 장애 조치를 수행하려면 Sentinel 중 하나가 장애 조치의 리더로 선출되고 진행할 권한을 받아야 합니다. 이는 **Sentinel 프로세스 과반수**의 투표로만 이루어집니다.

예를 들어 Sentinel 프로세스가 5개이고 주어진 마스터의 정족수가 2로 설정되어 있으면
다음과 같은 일이 일어납니다.

- 두 Sentinel이 동시에 마스터에 접근할 수 없다는 것에 동의하면, 둘 중 하나가 장애 조치를 시작하려고 시도합니다.
- 접근할 수 있는 Sentinel이 총 세 개 이상이면 장애 조치가 승인되고 실제로 시작됩니다.

실질적으로 이는 장애 중에 **Sentinel 프로세스의 과반수가 통신할 수 없으면 Sentinel이 절대 장애 조치를 시작하지 않는다**는 것을 의미합니다(즉 소수 파티션에서는 장애 조치가 없음).

### 기타 Sentinel 옵션

다른 옵션은 거의 항상 다음 형태입니다.

```
sentinel <option_name> <master_name> <option_value>
```

그리고 다음과 같은 목적으로 사용합니다.

- `down-after-milliseconds`는 Sentinel이 인스턴스가 다운되었다고 생각하기 시작할
    때까지, 인스턴스에 접근할 수 없어야 하는(PING에 응답하지 않거나 오류로
    응답하는) 시간(밀리초)입니다.
- `parallel-syncs`는 장애 조치 후 새 마스터를 사용하도록 동시에 다시 구성할 수
    있는 복제본의 수를 설정합니다. 수가 적을수록 장애 조치 프로세스가 완료되는 데
    더 많은 시간이 걸리지만, 복제본이 오래된 데이터를 제공하도록 구성되어 있다면
    모든 복제본이 동시에 마스터와 다시 동기화되는 것을 원하지 않을 수 있습니다.
    복제 프로세스는 복제본에서 대부분 차단되지 않지만, 마스터에서 대량 데이터를
    로드하기 위해 멈추는 순간이 있습니다. 이 옵션을 1로 설정하여 한 번에 하나의
    복제본에만 접근할 수 없도록 할 수 있습니다.

추가 옵션은 이 문서의 나머지 부분에서 설명하며, Redis 배포판과 함께 제공되는
예제 `sentinel.conf` 파일에도 문서화되어
있습니다.

구성 매개변수는 런타임에 수정할 수 있습니다.

- 마스터별 구성 매개변수는 `SENTINEL SET`을 사용하여 수정합니다.
- 전역 구성 매개변수는 `SENTINEL CONFIG SET`을 사용하여 수정합니다.

자세한 내용은 [*런타임에 Sentinel 다시 구성하기* 절](#reconfiguring-sentinel-at-runtime)을 참고하세요.

### Sentinel 배포 예제

이제 Sentinel에 대한 기본 정보를 알았으므로, Sentinel 프로세스를 어디에 배치해야
하는지, Sentinel 프로세스가 몇 개 필요한지 등이 궁금할 것입니다. 이 절에서는 몇 가지
배포 예제를 보여 줍니다.

*그래픽* 형식으로 구성 예제를 보여 주기 위해 ASCII 아트를 사용합니다. 각 기호의
의미는 다음과 같습니다.

```
+--------------------+
| This is a computer |
| or VM that fails   |
| independently. We  |
| call it a "box"    |
+--------------------+
```

상자 안에는 무엇이 실행되고 있는지 적습니다.

```
+-------------------+
| Redis master M1   |
| Redis Sentinel S1 |
+-------------------+
```

서로 다른 상자는 통신할 수 있음을 나타내기 위해 선으로 연결합니다.

```
+-------------+               +-------------+
| Sentinel S1 |---------------| Sentinel S2 |
+-------------+               +-------------+
```

네트워크 파티션은 슬래시를 사용한 끊어진 선으로 표시합니다.

```
+-------------+                +-------------+
| Sentinel S1 |------ // ------| Sentinel S2 |
+-------------+                +-------------+
```

또한 다음에 유의하세요.

- 마스터는 M1, M2, M3, ..., Mn이라고 합니다.
- 복제본은 R1, R2, R3, ..., Rn이라고 합니다(R은 *replica*를 나타냄).
- Sentinel은 S1, S2, S3, ..., Sn이라고 합니다.
- 클라이언트는 C1, C2, C3, ..., Cn이라고 합니다.
- Sentinel의 동작으로 인스턴스의 역할이 바뀌면 대괄호 안에 넣습니다. 따라서 [M1]은 Sentinel의 개입으로 이제 마스터가 된 인스턴스를 의미합니다.

**Sentinel을 두 개만 사용하는 설정**은 절대 보여 주지 않는다는 점에 유의하세요.
Sentinel이 장애 조치를 시작하려면 항상 **과반수와 통신해야** 하기
때문입니다.

#### 예제 1: Sentinel 두 개만 사용. 이렇게 하지 마세요

```
+----+         +----+
| M1 |---------| R1 |
| S1 |         | S2 |
+----+         +----+

Configuration: quorum = 1
```

- 이 설정에서 마스터 M1에 장애가 발생하면, 두 Sentinel이 장애에 대해 합의할 수 있고(물론 정족수가 1로 설정된 경우) 과반수가 2이므로 장애 조치도 승인할 수 있어 R1이 승격됩니다. 따라서 겉보기에는 동작하는 것처럼 보이지만, 이 설정이 왜 잘못되었는지 다음 항목을 확인하세요.
- M1이 실행 중인 상자가 동작을 멈추면 S1도 동작을 멈춥니다. 다른 상자에서 실행 중인 Sentinel S2는 장애 조치를 승인할 수 없으므로 시스템을 사용할 수 없게 됩니다.

서로 다른 장애 조치의 순서를 정하고 나중에 최신 구성을 모든 Sentinel에 전파하려면 과반수가 필요하다는 점에 유의하세요. 또한 합의 없이 위 설정의 한쪽에서만 장애 조치를 할 수 있다면 매우 위험하다는 점에도 유의하세요.

```
+----+           +------+
| M1 |----//-----| [M1] |
| S1 |           | S2   |
+----+           +------+
```

위의 구성에서는 (S2가 승인 없이 장애 조치를 할 수 있다고 가정하면) 완벽하게 대칭적인
방식으로 두 개의 마스터를 만들었습니다. 클라이언트는 양쪽에 무기한으로 쓸 수 있으며,
*영구적인 스플릿 브레인 상태*를 방지하기 위해 파티션이 복구될 때 어떤 구성이 올바른
것인지 알 방법이
없습니다.

따라서 항상 **서로 다른 상자 세 개에 Sentinel을 세 개 이상 배포하세요**.

#### 예제 2: 상자 세 개를 사용한 기본 설정

이는 매우 단순한 설정으로, 추가적인 안전을 위해 튜닝하기 쉽다는 장점이 있습니다.
상자 세 개를 기반으로 하며, 각 상자는 Redis 프로세스와 Sentinel 프로세스를 모두
실행합니다.

```
       +----+
       | M1 |
       | S1 |
       +----+
          |
+----+    |    +----+
| R2 |----+----| R3 |
| S2 |         | S3 |
+----+         +----+

Configuration: quorum = 2
```

마스터 M1에 장애가 발생하면 S2와 S3이 장애에 동의하고 장애 조치를 승인할 수
있으므로 클라이언트가 계속할 수 있습니다.

Redis는 비동기 복제를 사용하므로 모든 Sentinel 설정에는 항상 일부 쓰기를 잃을 위험이
있습니다. 확인 응답한 쓰기가 마스터로 승격되는 복제본에 도달하지 못할 수 있기
때문입니다. 하지만 위의 설정에서는 다음 그림처럼 클라이언트가 이전 마스터와 함께
파티션으로 분리되어 있을 수 있어 위험이
더 높습니다.

```
         +----+
         | M1 |
         | S1 | <- C1 (writes will be lost)
         +----+
            |
            /
            /
+------+    |    +----+
| [M2] |----+----| R3 |
| S2   |         | S3 |
+------+         +----+
```

이 경우 네트워크 파티션이 이전 마스터 M1을 격리하여 복제본 R2가 마스터로
승격되었습니다. 하지만 C1처럼 이전 마스터와 같은 파티션에 있는 클라이언트는 이전
마스터에 계속 데이터를 쓸 수 있습니다. 파티션이 복구되면 마스터는 데이터 집합을
버리고 새 마스터의 복제본으로 다시 구성되므로 이 데이터는 영원히
손실됩니다.

마스터가 지정된 수의 복제본에 더 이상 쓰기를 전송할 수 없음을 감지하면 쓰기를
받아들이는 것을 중지할 수 있게 하는 다음 Redis 복제 기능을 사용하여 이 문제를 완화할
수 있습니다.

```
min-replicas-to-write 1
min-replicas-max-lag 10
```

위의 구성을 사용하면(자세한 내용은 Redis 배포판에 있는 자체 주석이 달린 `redis.conf` 예제를 참고하세요), 마스터 역할을 하는 Redis 인스턴스는 하나 이상의 복제본에 쓸 수 없으면 쓰기를 받아들이는 것을 중지합니다. 복제는 비동기이므로 *쓸 수 없다*는 것은 실제로 복제본의 연결이 끊겼거나, 지정된 `max-lag` 초보다 오래 비동기 확인 응답을 보내지 않고 있음을 의미합니다.

이 구성을 사용하면 위 예제의 이전 Redis 마스터 M1은 10초 후 사용할 수 없게 됩니다. 파티션이 복구되면 Sentinel 구성이 새 구성으로 수렴하고, 클라이언트 C1은 유효한 구성을 가져와 새 마스터로 계속할 수 있습니다.

하지만 공짜 점심은 없습니다. 이렇게 개선하면 두 복제본이 다운되었을 때 마스터가 쓰기를
받아들이는 것을 중지합니다. 이는 절충점입니다.

#### 예제 3: 클라이언트 상자에 Sentinel 배치

때로는 마스터용 하나와 복제본용 하나, 이렇게 사용할 수 있는 Redis 상자가 두 개뿐일
수 있습니다. 이 경우 예제 2의 구성은 실행할 수 없으므로, 클라이언트가 있는 곳에
Sentinel을 배치하는 다음 방법을 사용할 수 있습니다.

```
            +----+         +----+
            | M1 |----+----| R1 |
            |    |    |    |    |
            +----+    |    +----+
                      |
         +------------+------------+
         |            |            |
         |            |            |
      +----+        +----+      +----+
      | C1 |        | C2 |      | C3 |
      | S1 |        | S2 |      | S3 |
      +----+        +----+      +----+

      Configuration: quorum = 2
```

이 설정에서 Sentinel의 관점은 클라이언트의 관점과 같습니다. 클라이언트의 과반수가
마스터에 접근할 수 있으면 괜찮은 것입니다.
여기에서 C1, C2, C3은 일반적인 클라이언트이며, C1이 Redis에 연결된 단일
클라이언트를 식별한다는 의미는 아닙니다. 애플리케이션 서버, Rails 앱 같은 것일
가능성이 더 높습니다.

M1과 S1이 실행 중인 상자에 장애가 발생하면 장애 조치가 문제없이 이루어집니다. 하지만
네트워크 파티션이 달라지면 동작도 달라진다는 것을 쉽게 알 수 있습니다. 예를 들어
클라이언트와 Redis 서버 사이의 네트워크가 끊어지면 Redis 마스터와 복제본을 모두 사용할
수 없게 되므로 Sentinel이 설정할 수
없습니다.

C3이 M1과 함께 파티션으로 분리되면(위에서 설명한 네트워크에서는 거의 불가능하지만,
다른 레이아웃이나 소프트웨어 계층의 장애 때문에 일어날 가능성이 더 높음) 예제 2에서
설명한 것과 비슷한 문제가 생긴다는 점에 유의하세요. 차이점은 여기에는 복제본과 마스터가
하나씩뿐이므로 대칭을 깰 방법이 없다는 것입니다. 따라서 마스터는 복제본과의 연결이
끊어져도 쿼리를 받아들이는 것을 중지할 수 없습니다. 그렇게 하면 복제본 장애 중에 마스터를 전혀 사용할 수 없게 되기 때문입니다.

따라서 이는 유효한 설정이지만, 예제 2의 설정에는 Redis 자체와 같은 상자에서 실행되는
Redis의 HA 시스템이 관리하기 더 단순할 수 있다는 점, 그리고 소수 파티션에 있는 마스터가
쓰기를 받을 수 있는 시간에 한계를 둘 수 있다는 점 같은 장점이
있습니다.

#### 예제 4: 클라이언트가 세 개 미만일 때의 클라이언트 측 Sentinel

클라이언트 측에 상자가 세 개 미만이면(예를 들어 웹 서버 세 개) 예제 3에서 설명한 설정을
사용할 수 없습니다. 이 경우 다음과 같은 혼합 설정을 사용해야
합니다.

```
            +----+         +----+
            | M1 |----+----| R1 |
            | S1 |    |    | S2 |
            +----+    |    +----+
                      |
               +------+-----+
               |            |
               |            |
            +----+        +----+
            | C1 |        | C2 |
            | S3 |        | S4 |
            +----+        +----+

      Configuration: quorum = 3
```

이는 예제 3의 설정과 비슷하지만, 여기에서는 사용할 수 있는 상자 네 개에서 Sentinel 네
개를 실행합니다. 마스터 M1을 사용할 수 없게 되면 다른 세 개의 Sentinel이 장애 조치를
수행합니다.

이론적으로 이 설정은 C2와 S4가 실행 중인 상자를 제거하고 정족수를 2로 설정해도
동작합니다. 하지만 애플리케이션 계층에 고가용성이 없으면서 Redis 측에서만 HA를 원하는
경우는 드뭅니다.

### Sentinel, Docker, NAT, 발생할 수 있는 문제 {#sentinel-docker-nat-and-possible-issues}

Docker는 포트 매핑이라는 기법을 사용합니다. Docker 컨테이너 안에서 실행되는 프로그램은
자신이 사용하고 있다고 생각하는 포트와 다른 포트로 노출될 수 있습니다. 이는 같은 서버에서
같은 포트를 사용하는 여러 컨테이너를 동시에 실행하는 데 유용합니다.

이런 일이 일어나는 소프트웨어 시스템은 Docker만이 아닙니다. 포트가 다시 매핑될 수 있고,
때로는 포트뿐 아니라 IP 주소도 다시 매핑될 수 있는 다른 네트워크 주소 변환 설정이
있습니다.

포트와 주소를 다시 매핑하면 Sentinel에 두 가지 문제가 생깁니다.

1. 다른 Sentinel에 대한 Sentinel의 자동 검색이 더 이상 동작하지 않습니다. 자동 검색은 각 Sentinel이 어떤 포트와 IP 주소에서 연결을 수신하고 있는지 알리는 *hello* 메시지에 기반하기 때문입니다. 하지만 Sentinel은 주소나 포트가 다시 매핑되었는지 알 방법이 없으므로, 다른 Sentinel이 연결하기에 올바르지 않은 정보를 알리게 됩니다.
2. 복제본은 Redis 마스터의 [`INFO`](https://redis.io/docs/latest/commands/info/) 출력에 비슷한 방식으로 나열됩니다. 주소는 마스터가 TCP 연결의 원격 피어를 확인하여 감지하고, 포트는 핸드셰이크 중에 복제본 자체가 알립니다. 하지만 1번에서 설명한 것과 같은 이유로 포트가 잘못될 수 있습니다.

Sentinel은 마스터의 [`INFO`](https://redis.io/docs/latest/commands/info/) 출력 정보를 사용하여 복제본을 자동으로 감지하므로,
감지된 복제본에 접근할 수 없게 되고, 시스템의 관점에서 양호한 복제본이 없으므로 Sentinel은
절대 마스터의 장애 조치를 수행할 수 없습니다. 따라서 **Docker에 포트를 1:1로 매핑하도록
지시하지 않는 한** 현재 Docker로 배포한 마스터 인스턴스와 복제본 인스턴스 집합을 Sentinel로
모니터링할 방법이 없습니다.

첫 번째 문제의 경우, 포워딩된 포트를 사용하는 Docker(또는 포트가 다시 매핑되는 다른 NAT
설정)로 Sentinel 인스턴스 집합을 실행하려면, 다음 두 가지 Sentinel 구성 지시어를 사용하여
Sentinel이 특정 IP와 포트 집합을 알리도록 강제할 수
있습니다.

```
sentinel announce-ip <ip>
sentinel announce-port <port>
```

Docker는 *호스트 네트워킹 모드*로 실행할 수 있다는 점에 유의하세요(자세한 내용은 `--net=host` 옵션을 확인하세요). 이 설정에서는 포트가 다시 매핑되지 않으므로 문제가 생기지 않아야 합니다.

### IP 주소와 DNS 이름 {#ip-addresses-and-dns-names}

이전 버전의 Sentinel은 호스트 이름을 지원하지 않았으며 모든 곳에 IP 주소를 지정해야 했습니다.
버전 6.2부터 Sentinel은 호스트 이름을 *선택적으로* 지원합니다.

**이 기능은 기본적으로 비활성화되어 있습니다. DNS/호스트 이름 지원을 활성화하려면 다음에 유의하세요.**

1. Redis 및 Sentinel 노드의 이름 확인 구성이 안정적이어야 하며 주소를 빠르게 확인할 수 있어야 합니다. 주소 확인이 예기치 않게 지연되면 Sentinel에 부정적인 영향을 줄 수 있습니다.
2. 모든 곳에서 호스트 이름을 사용하고 호스트 이름과 IP 주소를 섞어 쓰지 않아야 합니다. 그렇게 하려면 모든 Redis 인스턴스와 Sentinel 인스턴스에 각각 `replica-announce-ip <hostname>`과 `sentinel announce-ip <hostname>`을 사용하세요.

`resolve-hostnames` 전역 구성을 활성화하면 Sentinel이 다음과 같은 곳에서 호스트 이름을 받을 수 있습니다.

- `sentinel monitor` 명령의 일부로
- 복제본이 `replica-announce-ip`에 호스트 이름 값을 사용하는 경우 복제본 주소로

Sentinel은 호스트 이름을 유효한 입력으로 받아 확인하지만, 인스턴스를 알리거나 구성 파일을 업데이트하는 등의 경우에는 여전히 IP 주소를 사용합니다.

`announce-hostnames` 전역 구성을 활성화하면 Sentinel이 대신 호스트 이름을 사용합니다. 이는 클라이언트에 대한 응답, 구성 파일에 기록되는 값, 복제본에 실행하는 [`REPLICAOF`](https://redis.io/docs/latest/commands/replicaof/) 명령 등에 영향을 줍니다.

이 동작은 명시적으로 IP 주소를 기대할 수 있는 모든 Sentinel 클라이언트와 호환되지는 않을 수 있습니다.

호스트 이름을 사용하는 것은 클라이언트가 TLS로 인스턴스에 연결하고, 인증서 ASN 일치를 수행하기 위해 IP 주소가 아닌 이름이 필요할 때 유용할 수 있습니다.

## 간단한 튜토리얼

이 문서의 다음 절에서는 [*Sentinel API*](#sentinel-api), 구성, 의미론에 대한 모든 세부
사항을 점진적으로 다룹니다. 하지만 가능한 한 빨리 시스템을 사용해 보고 싶은 사람들을 위해,
이 절에서는 Sentinel 인스턴스 3개를 구성하고 상호 작용하는 방법을 보여 주는 튜토리얼을 제공합니다.

여기에서는 인스턴스가 포트 5000, 5001, 5002에서 실행된다고 가정합니다.
또한 포트 6379에서 실행 중인 Redis 마스터와 포트 6380에서 실행 중인 복제본이 있다고
가정합니다. 개인 컴퓨터에서 시뮬레이션을 실행한다고 가정하고, 튜토리얼 전체에서 IPv4
루프백 주소 127.0.0.1을
사용합니다.

세 개의 Sentinel 구성 파일은 다음과 같아야 합니다.

```
port 5000
sentinel monitor mymaster 127.0.0.1 6379 2
sentinel down-after-milliseconds mymaster 5000
sentinel failover-timeout mymaster 60000
sentinel parallel-syncs mymaster 1
```

다른 두 구성 파일은 동일하지만 포트 번호로 5001과 5002를
사용합니다.

위 구성에 대해 몇 가지 유의할 점은 다음과 같습니다.

- 마스터 집합은 `mymaster`라고 합니다. 이는 마스터와 그 복제본을 식별합니다. 각 *마스터 집합*에는 서로 다른 이름이 있으므로, Sentinel은 서로 다른 마스터와 복제본 집합을 동시에 모니터링할 수 있습니다.
- 정족수는 2로 설정되었습니다(`sentinel monitor` 구성 지시어의 마지막 인수).
- `down-after-milliseconds` 값은 5000밀리초, 즉 5초이므로, 이 시간 안에 핑에 대한 응답을 받지 못하면 즉시 마스터에 장애가 발생한 것으로 감지합니다.

세 개의 Sentinel을 시작하면 다음과 같이 로깅되는 메시지가 몇 개 표시됩니다.

```
+monitor master mymaster 127.0.0.1 6379 quorum 2
```

이는 Sentinel 이벤트이며, 뒤의 [*Pub/Sub 메시지* 절](#pubsub-messages)에 지정된 이벤트 이름을 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/)하면
Pub/Sub을 통해 이런 종류의 이벤트를 받을 수 있습니다.

Sentinel은 장애 감지 및 장애 조치 중에 여러 이벤트를 생성하고
로깅합니다.

Sentinel에 마스터의 상태 묻기
---

Sentinel을 시작할 때 가장 먼저 할 일은 모니터링하는 마스터가 잘 동작하고 있는지
확인하는 것입니다.

```
$ redis-cli -p 5000
127.0.0.1:5000> sentinel master mymaster
 1) "name"
 2) "mymaster"
 3) "ip"
 4) "127.0.0.1"
 5) "port"
 6) "6379"
 7) "runid"
 8) "953ae6a589449c13ddefaee3538d356d287f509b"
 9) "flags"
10) "master"
11) "link-pending-commands"
12) "0"
13) "link-refcount"
14) "1"
15) "last-ping-sent"
16) "0"
17) "last-ok-ping-reply"
18) "735"
19) "last-ping-reply"
20) "735"
21) "down-after-milliseconds"
22) "5000"
23) "info-refresh"
24) "126"
25) "role-reported"
26) "master"
27) "role-reported-time"
28) "532439"
29) "config-epoch"
30) "1"
31) "num-slaves"
32) "1"
33) "num-other-sentinels"
34) "2"
35) "quorum"
36) "2"
37) "failover-timeout"
38) "60000"
39) "parallel-syncs"
40) "1"
```

보시다시피 마스터에 대한 여러 정보를 출력합니다. 그중 특히 관심을 가질 만한 것이 몇 가지
있습니다.

1. `num-other-sentinels`가 2이므로 Sentinel이 이 마스터에 대해 이미 Sentinel을 두 개 더 감지했음을 알 수 있습니다. 로그를 확인하면 생성된 `+sentinel` 이벤트가 표시됩니다.
2. `flags`는 `master`뿐입니다. 마스터가 다운되었다면 여기에 `s_down`이나 `o_down` 플래그도 표시될 것입니다.
3. `num-slaves`가 올바르게 1로 설정되어 있으므로, Sentinel은 마스터에 연결된 복제본이 있다는 것도 감지했습니다.

이 인스턴스에 대해 더 살펴보려면 다음 두 명령을 시도해
보세요.

```
SENTINEL replicas mymaster
SENTINEL sentinels mymaster
```

첫 번째는 마스터에 연결된 복제본에 대한 비슷한 정보를, 두 번째는 다른 Sentinel에 대한
정보를 제공합니다.

현재 마스터의 주소 얻기
---

이미 말했듯이 Sentinel은 마스터와 복제본 집합에 연결하려는 클라이언트의 구성 제공자 역할도
합니다. 장애 조치나 재구성이 발생할 수 있으므로, 클라이언트는 주어진 인스턴스 집합에서 현재
활성화된 마스터가 무엇인지 알지 못합니다. 따라서 Sentinel은 이를 물어보는 API를
제공합니다.

```
127.0.0.1:5000> SENTINEL get-master-addr-by-name mymaster
1) "127.0.0.1"
2) "6379"
```

### 장애 조치 테스트하기

이 시점에서 장난감 Sentinel 배포를 테스트할 준비가 되었습니다. 마스터를 종료하고 구성이
변경되는지 확인하기만 하면 됩니다. 그렇게 하려면 다음을
실행합니다.

```
redis-cli -p 6379 DEBUG sleep 30
```

이 명령은 30초 동안 대기 상태로 만들어 마스터에 더 이상 접근할 수 없게 합니다.
기본적으로 어떤 이유로 마스터가 멈춘 상황을 시뮬레이션합니다.

Sentinel 로그를 확인하면 많은 동작을 볼 수 있을 것입니다.

1. 각 Sentinel이 `+sdown` 이벤트로 마스터가 다운되었음을 감지합니다.
2. 이 이벤트는 나중에 `+odown`으로 상향되며, 이는 마스터에 접근할 수 없다는 사실에 여러 Sentinel이 동의함을 의미합니다.
3. Sentinel들이 첫 번째 장애 조치 시도를 시작할 Sentinel에 투표합니다.
4. 장애 조치가 이루어집니다.

`mymaster`의 현재 마스터 주소가 무엇인지 다시 물으면 결국 이번에는 다른 응답을 받게
됩니다.

```
127.0.0.1:5000> SENTINEL get-master-addr-by-name mymaster
1) "127.0.0.1"
2) "6380"
```

지금까지는 좋습니다... 이 시점에서 바로 자체 Sentinel 배포를 만들거나, 계속 읽으면서 모든
Sentinel 명령과 내부 구조를 이해할 수 있습니다.

## Sentinel API {#sentinel-api}

Sentinel은 상태를 검사하고, 모니터링하는 마스터와 복제본의 상태를 확인하고, 특정 알림을
받기 위해 구독하고, 런타임에 Sentinel 구성을 변경하기 위한 API를 제공합니다.

기본적으로 Sentinel은 TCP 포트 26379를 사용하여 실행됩니다(6379는 일반 Redis 포트라는 점에
유의하세요). Sentinel은 Redis 프로토콜을 사용하여 명령을 받으므로, `redis-cli`나 수정되지
않은 다른 Redis 클라이언트를 사용하여 Sentinel과 통신할 수
있습니다.

Sentinel에 직접 쿼리하여 그 관점에서 모니터링하는 Redis 인스턴스의 상태가 어떤지 확인하고,
알고 있는 다른 Sentinel이 무엇인지 등을 볼 수 있습니다. 또는 Pub/Sub을 사용하여 장애 조치나
인스턴스가 오류 상태에 들어가는 것 같은 이벤트가 발생할 때마다 Sentinel에서 *푸시 방식* 알림을
받을 수
있습니다.

### Sentinel 명령

`SENTINEL` 명령은 Sentinel의 기본 API입니다. 다음은 하위 명령 목록입니다(해당하는 경우 최소 버전을 표시함).

- **SENTINEL CONFIG GET `<name>`** (`>= 6.2`) 전역 Sentinel 구성 매개변수의 현재 값을 가져옵니다. 지정하는 이름은 Redis [`CONFIG GET`](https://redis.io/docs/latest/commands/config-get/) 명령과 비슷하게 와일드카드일 수 있습니다.
- **SENTINEL CONFIG SET `<name>` `<value>`** (`>= 6.2`) 전역 Sentinel 구성 매개변수의 값을 설정합니다.
- **SENTINEL CKQUORUM `<master name>`** 현재 Sentinel 구성이 마스터를 장애 조치하는 데 필요한 정족수와 장애 조치를 승인하는 데 필요한 과반수에 도달할 수 있는지 확인합니다. 이 명령은 모니터링 시스템에서 Sentinel 배포가 정상인지 확인하는 데 사용해야 합니다.
- **SENTINEL FLUSHCONFIG** 현재 Sentinel 상태를 포함한 구성을 디스크에 다시 쓰도록 Sentinel을 강제합니다. 일반적으로 Sentinel은 상태에서 무언가 변경될 때마다(다시 시작해도 디스크에 유지되는 상태의 일부에 한해) 구성을 다시 씁니다. 하지만 운영 오류, 디스크 장애, 패키지 업그레이드 스크립트 또는 구성 관리자 때문에 구성 파일이 손실될 수 있습니다. 이런 경우 Sentinel이 구성 파일을 다시 쓰도록 강제하는 방법이 있으면 편리합니다. 이 명령은 이전 구성 파일이 완전히 없더라도 동작합니다.
- **SENTINEL FAILOVER `<master name>`** 다른 Sentinel에 동의를 구하지 않고 마스터에 접근할 수 없는 것처럼 장애 조치를 강제합니다(하지만 다른 Sentinel이 구성을 업데이트할 수 있도록 구성의 새 버전이 게시됩니다).
- **SENTINEL GET-MASTER-ADDR-BY-NAME `<master name>`** 해당 이름을 가진 마스터의 ip와 포트 번호를 반환합니다. 이 마스터에 대한 장애 조치가 진행 중이거나 성공적으로 종료되었으면 승격된 복제본의 주소와 포트를 반환합니다.
- **SENTINEL INFO-CACHE** (`>= 3.2`) 마스터와 복제본의 캐싱된 [`INFO`](https://redis.io/docs/latest/commands/info/) 출력을 반환합니다.
- **SENTINEL IS-MASTER-DOWN-BY-ADDR <ip> <port> <current-epoch> <runid>** 현재 Sentinel의 관점에서 ip:port로 지정한 마스터가 다운되었는지 확인합니다. 이 명령은 주로 내부용입니다.
- **SENTINEL MASTER `<master name>`** 지정한 마스터의 상태와 정보를 표시합니다.
- **SENTINEL MASTERS** 모니터링하는 마스터와 그 상태의 목록을 표시합니다.
- **SENTINEL MONITOR** Sentinel의 모니터링을 시작합니다. 자세한 내용은 [*런타임에 Sentinel 다시 구성하기* 절](#reconfiguring-sentinel-at-runtime)을 참고하세요.
- **SENTINEL MYID** (`>= 6.2`) Sentinel 인스턴스의 ID를 반환합니다.
- **SENTINEL PENDING-SCRIPTS** 이 명령은 보류 중인 스크립트에 대한 정보를 반환합니다.
- **SENTINEL REMOVE** Sentinel의 모니터링을 중지합니다. 자세한 내용은 [*런타임에 Sentinel 다시 구성하기* 절](#reconfiguring-sentinel-at-runtime)을 참고하세요.
- **SENTINEL REPLICAS `<master name>`** (`>= 5.0`) 이 마스터의 복제본 목록과 그 상태를 표시합니다.
- **SENTINEL SENTINELS `<master name>`** 이 마스터의 Sentinel 인스턴스 목록과 그 상태를 표시합니다.
- **SENTINEL SET** Sentinel의 모니터링 구성을 설정합니다. 자세한 내용은 [*런타임에 Sentinel 다시 구성하기* 절](#reconfiguring-sentinel-at-runtime)을 참고하세요.
- **SENTINEL SIMULATE-FAILURE (crash-after-election|crash-after-promotion|help)** (`>= 3.2`) 이 명령은 여러 Sentinel 충돌 시나리오를 시뮬레이션합니다.
- **SENTINEL RESET `<pattern>`** 이 명령은 이름이 일치하는 모든 마스터를 재설정합니다. pattern 인수는 glob 방식 패턴입니다. 재설정 프로세스는 마스터의 이전 상태(진행 중인 장애 조치 포함)를 모두 지우고, 이미 검색되어 마스터와 연결된 모든 복제본과 Sentinel을 제거합니다.

연결 관리 및 관리 목적으로 Sentinel은 다음과 같은 Redis 명령의 일부를 지원합니다.

- **ACL** (`>= 6.2`) 이 명령은 Sentinel 접근 제어 목록을 관리합니다. 자세한 내용은 [ACL](security/acl.md) 문서 페이지와 [*Sentinel 접근 제어 목록 인증*](#sentinel-access-control-list-authentication)을 참고하세요.
- **AUTH** (`>= 5.0.1`) 클라이언트 연결을 인증합니다. 자세한 내용은 [`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령과 [*인증을 사용하도록 Sentinel 인스턴스 구성하기* 절](#high-availability-with-redis-sentinel)을 참고하세요.
- **CLIENT** 이 명령은 클라이언트 연결을 관리합니다. 자세한 내용은 하위 명령의 페이지를 참고하세요.
- **COMMAND** (`>= 6.2`) 이 명령은 명령에 대한 정보를 반환합니다. 자세한 내용은 [`COMMAND`](https://redis.io/docs/latest/commands/command/) 명령과 여러 하위 명령을 참고하세요.
- **HELLO** (`>= 6.0`) 연결의 프로토콜을 전환합니다. 자세한 내용은 [`HELLO`](https://redis.io/docs/latest/commands/hello/) 명령을 참고하세요.
- **INFO** Sentinel 서버에 대한 정보와 통계를 반환합니다. 자세한 내용은 [`INFO`](https://redis.io/docs/latest/commands/info/) 명령을 참고하세요.
- **PING** 이 명령은 단순히 PONG을 반환합니다.
- **ROLE** 이 명령은 "sentinel" 문자열과 모니터링하는 마스터 목록을 반환합니다. 자세한 내용은 [`ROLE`](https://redis.io/docs/latest/commands/role/) 명령을 참고하세요.
- **SHUTDOWN** Sentinel 인스턴스를 종료합니다.

마지막으로 Sentinel은 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/), [`UNSUBSCRIBE`](https://redis.io/docs/latest/commands/unsubscribe/), [`PSUBSCRIBE`](https://redis.io/docs/latest/commands/psubscribe/), [`PUNSUBSCRIBE`](https://redis.io/docs/latest/commands/punsubscribe/) 명령도 지원합니다. 자세한 내용은 [*Pub/Sub 메시지* 절](#pubsub-messages)을 참고하세요.

### 런타임에 Sentinel 다시 구성하기 {#reconfiguring-sentinel-at-runtime}

Redis 버전 2.8.4부터 Sentinel은 주어진 마스터의 구성을 추가하거나, 제거하거나, 변경하는 API를 제공합니다. Sentinel이 여러 개라면 Redis Sentinel이 제대로 동작하도록 모든 인스턴스에 변경 사항을 적용해야 한다는 점에 유의하세요. 즉 단일 Sentinel의 구성을 변경해도 네트워크의 다른 Sentinel에 변경 사항이 자동으로 전파되지 않습니다.

다음은 Sentinel 인스턴스의 구성을 업데이트하는 데 사용하는 `SENTINEL` 하위 명령 목록입니다.

- **SENTINEL MONITOR `<name>` `<ip>` `<port>` `<quorum>`** 이 명령은 지정한 이름, ip, 포트, 정족수로 새 마스터의 모니터링을 시작하도록 Sentinel에 지시합니다. `ip`에 호스트 이름을 사용할 수 없고 IPv4 또는 IPv6 주소를 제공해야 한다는 차이점을 제외하면 `sentinel.conf` 구성 파일의 `sentinel monitor` 구성 지시어와 동일합니다.
- **SENTINEL REMOVE `<name>`** 지정한 마스터를 제거하는 데 사용합니다. 마스터는 더 이상 모니터링되지 않고 Sentinel의 내부 상태에서 완전히 제거되므로, `SENTINEL masters` 등에 더 이상 나열되지 않습니다.
- **SENTINEL SET `<name>` [`<option>` `<value>` ...]** SET 명령은 Redis의 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 명령과 매우 비슷하며, 특정 마스터의 구성 매개변수를 변경하는 데 사용합니다. 여러 옵션/값 쌍을 지정할 수 있습니다(또는 전혀 지정하지 않을 수도 있음). `sentinel.conf`를 통해 구성할 수 있는 모든 구성 매개변수는 SET 명령을 사용하여 구성할 수도 있습니다.

다음은 `objects-cache`라는 마스터의 `down-after-milliseconds` 구성을 수정하는 `SENTINEL SET` 명령의 예제입니다.

```
SENTINEL SET objects-cache-master down-after-milliseconds 1000
```

이미 말했듯이 `SENTINEL SET`은 시작 구성 파일에서 설정할 수 있는 모든 구성 매개변수를 설정하는 데 사용할 수 있습니다. 또한 `SENTINEL REMOVE`와 그 뒤의 `SENTINEL MONITOR`로 마스터를 제거하고 다시 추가하지 않고도, 다음을 사용하여 마스터의 정족수 구성만 변경할 수 있습니다.

```
SENTINEL SET objects-cache-master quorum 5
```

`SENTINEL MASTER`가 모든 구성 매개변수를 파싱하기 쉬운 형식(필드/값 쌍 배열)으로 제공하므로 이에 해당하는 GET 명령은 없다는 점에 유의하세요.

Redis 버전 6.2부터 Sentinel은 이전에 구성 파일에서만 지원되던 전역 구성 매개변수를 가져오고 설정하는 것도 허용합니다.

- **SENTINEL CONFIG GET `<name>`** 전역 Sentinel 구성 매개변수의 현재 값을 가져옵니다. 지정하는 이름은 Redis [`CONFIG GET`](https://redis.io/docs/latest/commands/config-get/) 명령과 비슷하게 와일드카드일 수 있습니다.
- **SENTINEL CONFIG SET `<name>` `<value>`** 전역 Sentinel 구성 매개변수의 값을 설정합니다.

조작할 수 있는 전역 매개변수에는 다음이 포함됩니다.

- `resolve-hostnames`, `announce-hostnames`. [*IP 주소와 DNS 이름*](#ip-addresses-and-dns-names)을 참고하세요.
- `announce-ip`, `announce-port`. [*Sentinel, Docker, NAT, 발생할 수 있는 문제*](#sentinel-docker-nat-and-possible-issues)를 참고하세요.
- `sentinel-user`, `sentinel-pass`. [*인증을 사용하도록 Sentinel 인스턴스 구성하기*](#high-availability-with-redis-sentinel)를 참고하세요.

### Sentinel 추가 또는 제거하기

Sentinel이 구현하는 자동 검색 메커니즘 덕분에 배포에 새 Sentinel을 추가하는 것은 간단한
과정입니다. 현재 활성화된 마스터를 모니터링하도록 구성한 새 Sentinel을 시작하기만 하면
됩니다. 10초 안에 Sentinel은 다른 Sentinel의 목록과 마스터에 연결된 복제본 집합을
얻게 됩니다.

한 번에 여러 Sentinel을 추가해야 한다면, 다음 Sentinel을 추가하기 전에 다른 모든
Sentinel이 첫 번째 Sentinel을 이미 알고 있을 때까지 기다리면서 하나씩 추가하는 것이
좋습니다. 이는 새 Sentinel을 추가하는 과정에서 장애가 발생하더라도 파티션의 한쪽에서만
과반수를 달성할 수 있음을 계속 보장하는 데 유용합니다.

이는 네트워크 파티션이 없는 동안 30초 간격을 두고 새 Sentinel을 각각 추가하여 쉽게 달성할 수 있습니다.

과정이 끝나면 `SENTINEL MASTER mastername` 명령을 사용하여, 마스터를 모니터링하는
Sentinel의 총수에 모든 Sentinel이 동의하는지 확인할 수
있습니다.

Sentinel을 제거하는 것은 조금 더 복잡합니다. 장애 조치를 승인하고 새 구성 번호를 만드는 데
필요한 과반수를 동적으로 변경하고 싶지 않으므로, 오랫동안 접근할 수 없더라도 **Sentinel은
이미 본 Sentinel을 절대 잊지 않습니다**. 따라서 Sentinel을 제거하려면 네트워크 파티션이
없는 상태에서 다음 단계를 수행해야 합니다.

1. 제거하려는 Sentinel의 Sentinel 프로세스를 중지합니다.
2. 다른 모든 Sentinel 인스턴스에 `SENTINEL RESET *` 명령을 보냅니다(단일 마스터만 재설정하려면 `*` 대신 정확한 마스터 이름을 사용할 수 있음). 인스턴스 사이에 30초 이상 기다리면서 하나씩 보냅니다.
3. 모든 Sentinel의 `SENTINEL MASTER mastername` 출력을 검사하여, 현재 활성화된 Sentinel의 수에 모든 Sentinel이 동의하는지 확인합니다.

### 이전 마스터 또는 접근할 수 없는 복제본 제거하기

Sentinel은 주어진 마스터의 복제본을, 오랫동안 접근할 수 없더라도 절대 잊지 않습니다. 이는
유용합니다. 네트워크 파티션이나 장애 이벤트 후 돌아오는 복제본을 Sentinel이 올바르게 다시
구성할 수 있어야 하기 때문입니다.

또한 장애 조치 후에는 장애 조치된 마스터가 사실상 새 마스터의 복제본으로 추가되므로, 다시
사용할 수 있게 되는 즉시 새 마스터를 복제하도록 다시
구성됩니다.

하지만 때로는 Sentinel이 모니터링하는 복제본 목록에서 (이전 마스터일 수 있는) 복제본을
영구적으로 제거하고 싶을 수 있습니다.

그렇게 하려면 모든 Sentinel에 `SENTINEL RESET mastername` 명령을 보내야 합니다. 그러면
Sentinel은 다음 10초 안에 복제본 목록을 새로 고치며, 현재 마스터의 [`INFO`](https://redis.io/docs/latest/commands/info/)
출력에서 올바르게 복제하고 있는 것으로 나열된 복제본만
추가합니다.

### Pub/Sub 메시지 {#pubsub-messages}

클라이언트는 Sentinel을 Redis 호환 Pub/Sub 서버로 사용하여(단, [`PUBLISH`](https://redis.io/docs/latest/commands/publish/)는
사용할 수 없음) 채널을 [`SUBSCRIBE`](https://redis.io/docs/latest/commands/subscribe/) 또는 [`PSUBSCRIBE`](https://redis.io/docs/latest/commands/psubscribe/)하고
특정 이벤트에 대한 알림을 받을 수 있습니다.

채널 이름은 이벤트 이름과 같습니다. 예를 들어 `+sdown`이라는 채널은 `SDOWN` 상태에
들어가는 인스턴스와 관련된 모든 알림을 받습니다(SDOWN은 쿼리하고 있는 Sentinel의 관점에서
인스턴스에 더 이상 접근할 수 없음을
의미합니다).

모든 메시지를 받으려면 `PSUBSCRIBE *`를 사용하여 구독하기만 하면 됩니다.

다음은 이 API를 사용하여 받을 수 있는 채널과 메시지 형식의 목록입니다. 첫 번째 단어는
채널/이벤트 이름이고 나머지는 데이터의 형식입니다.

참고: *instance details*가 지정된 곳은 대상 인스턴스를 식별하기 위해 다음 인수가 제공됨을 의미합니다.

```
<instance-type> <name> <ip> <port> @ <master-name> <master-ip> <master-port>
```

마스터를 식별하는 부분(@ 인수부터 끝까지)은 선택 사항이며, 인스턴스 자체가 마스터가
아닌 경우에만 지정됩니다.

- **+reset-master** `<instance details>` -- 마스터가 재설정되었습니다.
- **+slave** `<instance details>` -- 새 복제본이 감지되어 연결되었습니다.
- **+failover-state-reconf-slaves** `<instance details>` -- 장애 조치 상태가 `reconf-slaves` 상태로 변경되었습니다.
- **+failover-detected** `<instance details>` -- 다른 Sentinel이나 다른 외부 개체가 시작한 장애 조치가 감지되었습니다(연결된 복제본이 마스터로 바뀜).
- **+slave-reconf-sent** `<instance details>` -- 리더 Sentinel이 새 복제본을 위해 이 인스턴스를 다시 구성하려고 [`REPLICAOF`](https://redis.io/docs/latest/commands/replicaof/) 명령을 보냈습니다.
- **+slave-reconf-inprog** `<instance details>` -- 다시 구성 중인 복제본이 새 마스터 ip:port 쌍의 복제본으로 나타났지만, 동기화 프로세스가 아직 완료되지 않았습니다.
- **+slave-reconf-done** `<instance details>` -- 이제 복제본이 새 마스터와 동기화되었습니다.
- **-dup-sentinel** `<instance details>` -- 지정한 마스터의 Sentinel 하나 이상이 중복으로 제거되었습니다(예를 들어 Sentinel 인스턴스를 다시 시작할 때 발생함).
- **+sentinel** `<instance details>` -- 이 마스터의 새 Sentinel이 감지되어 연결되었습니다.
- **+sdown** `<instance details>` -- 지정한 인스턴스가 이제 주관적 다운(Subjectively Down) 상태입니다.
- **-sdown** `<instance details>` -- 지정한 인스턴스가 더 이상 주관적 다운(Subjectively Down) 상태가 아닙니다.
- **+odown** `<instance details>` -- 지정한 인스턴스가 이제 객관적 다운(Objectively Down) 상태입니다.
- **-odown** `<instance details>` -- 지정한 인스턴스가 더 이상 객관적 다운(Objectively Down) 상태가 아닙니다.
- **+new-epoch** `<instance details>` -- 현재 에포크가 업데이트되었습니다.
- **+try-failover** `<instance details>` -- 새 장애 조치가 진행 중이며 과반수에 의해 선출되기를 기다리고 있습니다.
- **+elected-leader** `<instance details>` -- 지정한 에포크의 선거에서 이겼으며 장애 조치를 수행할 수 있습니다.
- **+failover-state-select-slave** `<instance details>` -- 새 장애 조치 상태는 `select-slave`입니다. 승격하기에 적합한 복제본을 찾고 있습니다.
- **no-good-slave** `<instance details>` -- 승격할 양호한 복제본이 없습니다. 현재는 얼마 후 다시 시도하지만, 이는 아마 변경될 것이며 이 경우 상태 머신이 장애 조치를 아예 중단하게 될 것입니다.
- **selected-slave** `<instance details>` -- 승격할 양호한 복제본으로 지정한 복제본을 찾았습니다.
- **failover-state-send-slaveof-noone** `<instance details>` -- 승격된 복제본을 마스터로 다시 구성하려고 하며, 전환되기를 기다리고 있습니다.
- **failover-end-for-timeout** `<instance details>` -- 타임아웃으로 장애 조치가 종료되었습니다. 어쨌든 복제본은 결국 새 마스터를 복제하도록 구성됩니다.
- **failover-end** `<instance details>` -- 장애 조치가 성공적으로 종료되었습니다. 모든 복제본이 새 마스터를 복제하도록 다시 구성된 것으로 보입니다.
- **switch-master** `<master name> <oldip> <oldport> <newip> <newport>` -- 구성 변경 후 마스터의 새 IP와 주소는 지정한 것입니다. 이는 **대부분의 외부 사용자가 관심을 가지는 메시지**입니다.
- **+tilt** -- Tilt 모드에 들어갔습니다.
- **-tilt** -- Tilt 모드에서 나왔습니다.

### -BUSY 상태 처리

-BUSY 오류는 Lua 스크립트가 구성된 Lua 스크립트 시간 제한보다 오래 실행 중일 때 Redis
인스턴스가 반환합니다. 이런 일이 발생하면 Redis Sentinel은 장애 조치를 시작하기 전에
[`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/) 명령을 보내려고 시도하며, 이는 스크립트가 읽기 전용인
경우에만 성공합니다.

이 시도 후에도 인스턴스가 여전히 오류 상태에 있으면 결국 장애 조치가
수행됩니다.

복제본 우선순위
---

Redis 인스턴스에는 `replica-priority`라는 구성 매개변수가 있습니다.
이 정보는 Redis 복제본 인스턴스의 [`INFO`](https://redis.io/docs/latest/commands/info/) 출력에 노출되며, Sentinel은 이를
사용하여 마스터를 장애 조치하는 데 사용할 수 있는 복제본 중에서 하나를
고릅니다.

1. 복제본 우선순위가 0으로 설정되어 있으면 복제본은 절대 마스터로 승격되지 않습니다.
2. Sentinel은 우선순위 숫자가 *더 낮은* 복제본을 선호합니다.

예를 들어 현재 마스터와 같은 데이터 센터에 복제본 S1이 있고 다른 데이터 센터에 다른 복제본
S2가 있으면, S1의 우선순위를 10으로, S2의 우선순위를 100으로 설정할 수 있습니다. 그러면
마스터에 장애가 발생하고 S1과 S2를 모두 사용할 수 있을 때 S1이 선호됩니다.

복제본을 선택하는 방식에 대한 자세한 내용은 이 문서의 [*복제본 선택과 우선순위* 절](#replica-selection-and-priority)을 확인하세요.

### Sentinel과 Redis 인증

보안 조치로 마스터가 클라이언트에 인증을 요구하도록 구성되어 있으면, 복제본도 마스터로
인증하고 비동기 복제 프로토콜에 사용하는 마스터-복제본 연결을 만들기 위해 자격 증명을 알고
있어야 합니다.

## Redis 접근 제어 목록 인증

Redis 6부터 사용자 인증과 권한은 [접근 제어 목록(ACL)](security/acl.md)으로 관리합니다.

ACL로 구성된 Redis 서버 인스턴스에 Sentinel이 연결하려면 Sentinel 구성에 다음 지시어가
포함되어야
합니다.

```
sentinel auth-user <master-name> <username>
sentinel auth-pass <master-name> <password>
```

여기에서 `<username>`과 `<password>`는 그룹의 인스턴스에 접근하기 위한 사용자 이름과 비밀번호입니다. 이러한 자격 증명은 최소한의 제어 권한으로 그룹의 모든 Redis 인스턴스에 프로비저닝해야 합니다. 예를 들면 다음과 같습니다.

```
127.0.0.1:6379> ACL SETUSER sentinel-user ON >somepassword resetchannels &__sentinel__:hello +multi +slaveof +ping +exec +subscribe +config|rewrite +role +publish +info +client|setname +client|kill +script|kill
```

Sentinel이 모니터링하는 노드에서 사용하는 유일한 Pub/Sub 채널은 `__sentinel__:hello`이므로,
이 사용자에게는 모든 채널(`allchannels`, 동등하게 `&*`)이 아니라 해당 채널에 대한 접근 권한만
부여합니다(`resetchannels &__sentinel__:hello`).

!!! warning "경고"

    Sentinel 검색은 모니터링하는 각 마스터와 복제본에 있는 예약된 `__sentinel__:hello` Pub/Sub
    채널에 의존합니다. Sentinel은 주기적으로 자신의 존재를 그곳에 게시하고, 다른 Sentinel을
    검색하고 현재 토폴로지를 파악하기 위해 구독합니다. 이러한 메시지에는 인증이 없으며 수신하는
    Sentinel이 신뢰하므로, 모니터링하는 노드에서 이 채널에 게시할 수 있는 모든 클라이언트는 위조된
    HELLO 메시지를 보낼 수 있습니다. 이러한 메시지는 Sentinel을 공격자가 제어하는 엔드포인트로
    리디렉션하여 명령 및 Pub/Sub 연결로 전송되는 구성된 마스터 자격 증명을 노출시킬 수 있고, 불필요한 장애 조치나 서비스 거부를 일으킬 수 있습니다.

    이 때문에 Sentinel이 모니터링하는 Redis 노드에서 광범위한 Pub/Sub 접근 권한을 부여하지 마세요.

    - 어떤 사용자에게도 모든 채널에 대한 접근 권한(`allchannels` / `&*`)이 필요하지 않습니다. Sentinel `auth-user`에는
        `__sentinel__:hello` 채널(`&__sentinel__:hello`)에 대한 접근 권한만 필요하며, 다른
        사용자는 이 채널에 게시하거나 구독할 수 없어야 합니다. Redis 7.0부터 `acl-pubsub-default`의
        기본값은 `resetchannels`이므로, 새로 생성된 ACL 사용자에게는 명시적으로 부여하지 않는 한
        채널 접근 권한이 없습니다. 여전히 광범위한 접근 권한이 있을 수 있는 기존 `default` 사용자에
        특히 주의하세요. 이 문서 변경은 기존 ACL 구성을 바꾸지 않습니다. 기존 `default` 사용자를
        포함하여 모니터링하는 마스터와 복제본의 ACL 사용자를 검토하고, Sentinel이 아닌 사용자가
        `__sentinel__:hello`에 게시하거나 구독할 수 없는지 확인하세요.
    - `__sentinel__:` 채널 접두사를 Sentinel의 내부용으로 예약된 것으로 취급하세요.

### Redis 비밀번호 전용 인증

Redis 6 이전에는 다음 구성 지시어를 사용하여 인증을 수행합니다.

- 마스터의 `requirepass`: 인증 비밀번호를 설정하고, 인증되지 않은 클라이언트의 요청을 인스턴스가 처리하지 않도록 합니다.
- 복제본의 `masterauth`: 복제본이 마스터의 데이터를 올바르게 복제하기 위해 마스터로 인증하도록 합니다.

Sentinel을 사용하면 단일 마스터가 없습니다. 장애 조치 후 복제본이 마스터 역할을 할 수 있고
이전 마스터가 복제본 역할을 하도록 다시 구성될 수 있기 때문입니다. 따라서 마스터와 복제본을
포함한 모든 인스턴스에 위의 지시어를
설정해야 합니다.

같은 데이터에 복제본에서 접근할 수 있는데 마스터의 데이터만 보호하고 싶지는 않을 것이므로,
이는 보통 합리적인 설정이기도 합니다.

하지만 인증 없이 접근할 수 있는 복제본이 필요한 드문 경우에는, 이 복제본이 마스터로 승격되지
않도록 **복제본 우선순위를 0**으로 설정하고, 이 복제본에 `requirepass` 지시어를 사용하지 않고
`masterauth` 지시어만 구성하여 인증되지 않은 클라이언트가 데이터를 읽을 수 있게 할 수
있습니다.

`requirepass`로 구성된 Redis 서버 인스턴스에 Sentinel이 연결하려면 Sentinel 구성에 다음
형식의 `sentinel auth-pass` 지시어가 포함되어야
합니다.

```
sentinel auth-pass <master-name> <password>
```

인증을 사용하도록 Sentinel 인스턴스 구성하기
---

클라이언트가 [`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령으로 인증하도록 요구하여 Sentinel 인스턴스 자체를 보호할 수 있습니다. Redis 6.2부터 [접근 제어 목록(ACL)](security/acl.md)을 사용할 수 있으며, 이전 버전(Redis 5.0.1부터)은 비밀번호 전용 인증을 지원합니다.

Sentinel의 인증 구성은 배포의 **각 인스턴스에 적용해야 하며**, **모든 인스턴스가 같은 구성을 사용해야 한다**는 점에 유의하세요. 또한 ACL과 비밀번호 전용 인증을 함께 사용해서는 안 됩니다.

### Sentinel 접근 제어 목록 인증 {#sentinel-access-control-list-authentication}

ACL로 Sentinel 인스턴스를 보호하는 첫 번째 단계는 무단 접근을 방지하는 것입니다. 그렇게 하려면 기본 슈퍼유저를 비활성화하고(또는 최소한 강력한 비밀번호로 설정하고) 새 슈퍼유저를 만들어 Pub/Sub 채널에 접근할 수 있게 해야 합니다.

```
127.0.0.1:5000> ACL SETUSER admin ON >admin-password allchannels +@all
OK
127.0.0.1:5000> ACL SETUSER default off
OK
```

Sentinel은 default 사용자를 사용하여 다른 인스턴스에 연결합니다. 다음 구성 지시어로 다른 슈퍼유저의 자격 증명을 제공할 수 있습니다.

```
sentinel sentinel-user <username>
sentinel sentinel-pass <password>
```

여기에서 `<username>`과 `<password>`는 각각 Sentinel의 슈퍼유저와 비밀번호입니다(예: 위 예제의 `admin`과 `admin-password`).

마지막으로 들어오는 클라이언트 연결을 인증하기 위해 다음과 같은 Sentinel 제한 사용자 프로필을 만들 수 있습니다.

```
127.0.0.1:5000> ACL SETUSER sentinel-user ON >user-password -@all +auth +client|getname +client|id +client|setname +command +hello +ping +role +sentinel|get-master-addr-by-name +sentinel|master +sentinel|myid +sentinel|replicas +sentinel|sentinels +sentinel|masters
```

자세한 내용은 선택한 Sentinel 클라이언트의 문서를 참고하세요.

### Sentinel 비밀번호 전용 인증

비밀번호 전용 인증으로 Sentinel을 사용하려면 다음과 같이 **모든** Sentinel 인스턴스에 `requirepass` 구성 지시어를 추가합니다.

```
requirepass "your_password_here"
```

이렇게 구성하면 Sentinel은 두 가지 일을 합니다.

1. 클라이언트가 Sentinel에 명령을 보내려면 비밀번호가 필요합니다. 이는 일반적으로 Redis에서 이러한 구성 지시어가 동작하는 방식이므로 당연합니다.
2. 또한 로컬 Sentinel에 접근하기 위해 구성한 것과 같은 비밀번호를, 이 Sentinel 인스턴스가 연결하는 다른 모든 Sentinel 인스턴스로 인증하는 데 사용합니다.

즉 **모든 Sentinel 인스턴스에 같은 `requirepass` 비밀번호를 구성해야 합니다**. 이렇게 하면 매우 비실용적인 방식인, 각 Sentinel에 다른 모든 Sentinel에 접근하기 위한 비밀번호를 구성할 필요 없이 모든 Sentinel이 다른 모든 Sentinel과 통신할 수 있습니다.

이 구성을 사용하기 전에 클라이언트 라이브러리가 Sentinel 인스턴스에 [`AUTH`](https://redis.io/docs/latest/commands/auth/) 명령을 보낼 수 있는지 확인하세요.

### Sentinel 클라이언트 구현

---

모든 요청을 새 마스터 인스턴스로 투명하게 리디렉션하는 스크립트를 실행하도록 시스템이 구성되어 있지 않으면(가상 IP 또는 다른 비슷한 시스템), Sentinel에는 명시적인 클라이언트 지원이 필요합니다. 클라이언트 라이브러리 구현에 대한 주제는 [Sentinel 클라이언트 지침](../../../develop/reference/sentinel-clients.md) 문서에서 다룹니다.

## 더 고급 개념

다음 절에서는 이 문서의 마지막 부분에서 다룰 구현 세부 사항과 알고리즘에 의존하지 않고,
Sentinel의 동작 방식에 대한 몇 가지 세부 사항을
다룹니다.

### SDOWN 및 ODOWN 장애 상태

Redis Sentinel에는 *다운됨*에 대한 두 가지 서로 다른 개념이 있습니다. 하나는 *주관적 다운(Subjectively
Down)* 상태(SDOWN)라고 하며, 주어진 Sentinel 인스턴스에 국한된 다운 상태입니다. 다른 하나는 *객관적
다운(Objectively Down)* 상태(ODOWN)라고 하며, 충분한 Sentinel(모니터링하는 마스터의 `quorum`
매개변수로 구성한 수 이상)이 SDOWN 상태이고 `SENTINEL is-master-down-by-addr` 명령을 사용하여 다른
Sentinel에서 피드백을 받으면
도달합니다.

Sentinel의 관점에서 SDOWN 상태는 구성에서 `is-master-down-after-milliseconds` 매개변수로 지정한
초 동안 PING 요청에 대한 유효한 응답을 받지 못하면
도달합니다.

PING에 대해 허용되는 응답은 다음 중 하나입니다.

- PING에 +PONG으로 응답함.
- PING에 -LOADING 오류로 응답함.
- PING에 -MASTERDOWN 오류로 응답함.

다른 모든 응답(또는 응답이 전혀 없는 경우)은 유효하지 않은 것으로 간주합니다.
하지만 **INFO 출력에서 자신을 복제본으로 알리는 논리적 마스터는 다운된 것으로 간주된다**는
점에 유의하세요.

SDOWN이 되려면 구성된 전체 간격 동안 허용되는 응답을 받지 못해야 한다는 점에 유의하세요. 예를
들어 간격이 30000밀리초(30초)이고 29초마다 허용되는 핑 응답을 받으면 인스턴스는 동작하는 것으로
간주됩니다.

SDOWN만으로는 장애 조치를 시작하기에 충분하지 않습니다. 단일 Sentinel이 Redis 인스턴스를 사용할
수 없다고 생각함을 의미할 뿐입니다. 장애 조치를 시작하려면 ODOWN 상태에 도달해야
합니다.

SDOWN에서 ODOWN으로 전환하는 데는 강한 합의 알고리즘을 사용하지 않고 일종의 가십만 사용합니다.
주어진 Sentinel이 **주어진 시간 범위 안에** 충분한 Sentinel에게서 마스터가 동작하지 않는다는 보고를
받으면 SDOWN이 ODOWN으로 승격됩니다. 나중에 이 확인 응답이 없으면 플래그가 지워집니다.

장애 조치를 실제로 시작하려면 실제 과반수를 사용하는 더 엄격한 승인이 필요하지만, ODOWN 상태에
도달하지 않으면 장애 조치를 시작할 수 없습니다.

ODOWN 상태는 **마스터에만 적용됩니다**. 다른 종류의 인스턴스에 대해서는 Sentinel이 조치를 취할
필요가 없으므로, 복제본과 다른 Sentinel은 절대 ODOWN 상태에 도달하지 않고 SDOWN에만
도달합니다.

하지만 SDOWN에는 의미상의 영향도 있습니다. 예를 들어 SDOWN 상태의 복제본은 장애 조치를 수행하는
Sentinel이 승격 대상으로 선택하지 않습니다.

Sentinel과 복제본 자동 검색
---

Sentinel은 서로의 가용성을 상호 확인하고 메시지를 교환하기 위해 다른 Sentinel과 연결된 상태를
유지합니다. 하지만 실행하는 모든 Sentinel 인스턴스에 다른 Sentinel 주소 목록을 구성할 필요는
없습니다. Sentinel은 Redis 인스턴스의 Pub/Sub 기능을 사용하여 같은 마스터와 복제본을 모니터링하는
다른 Sentinel을
검색하기 때문입니다.

이 기능은 `__sentinel__:hello`라는 채널에 *hello 메시지*를 보내
구현합니다.

마찬가지로 마스터에 연결된 복제본 목록이 무엇인지 구성할 필요가 없습니다. Sentinel이 Redis에
쿼리하여 이 목록을 자동으로 검색하기 때문입니다.

- 모든 Sentinel은 2초마다 모니터링하는 모든 마스터와 복제본의 Pub/Sub 채널 `__sentinel__:hello`에 메시지를 게시하여 ip, 포트, runid로 자신의 존재를 알립니다.
- 모든 Sentinel은 모든 마스터와 복제본의 Pub/Sub 채널 `__sentinel__:hello`를 구독하여 알려지지 않은 Sentinel을 찾습니다. 새 Sentinel이 감지되면 이 마스터의 Sentinel로 추가합니다.
- Hello 메시지에는 마스터의 전체 현재 구성도 포함됩니다. 수신하는 Sentinel이 주어진 마스터에 대해 받은 것보다 오래된 구성을 가지고 있으면 즉시 새 구성으로 업데이트합니다.
- 마스터에 새 Sentinel을 추가하기 전에 Sentinel은 항상 같은 runid나 같은 주소(ip와 포트 쌍)를 가진 Sentinel이 이미 있는지 확인합니다. 그런 경우 일치하는 모든 Sentinel을 제거하고 새 Sentinel을 추가합니다.

장애 조치 절차 외부에서의 Sentinel의 인스턴스 재구성
---

장애 조치가 진행 중이지 않을 때도 Sentinel은 항상 모니터링하는 인스턴스에 현재 구성을 설정하려고
합니다. 구체적으로는 다음과 같습니다.

- (현재 구성에 따르면) 복제본인데 마스터라고 주장하는 인스턴스는 현재 마스터를 복제하는 복제본으로 구성됩니다.
- 잘못된 마스터에 연결된 복제본은 올바른 마스터를 복제하도록 다시 구성됩니다.

Sentinel이 복제본을 다시 구성하려면 잘못된 구성이 일정 시간 동안 관찰되어야 하며, 이 시간은 새 구성을 브로드캐스트하는 데 사용하는 기간보다 깁니다.

이는 (예를 들어 파티션에서 방금 다시 참여하여) 오래된 구성을 가진 Sentinel이 업데이트를 받기 전에 복제본 구성을 변경하려고 하는 것을 방지합니다.

또한 항상 현재 구성을 적용하려고 하는 의미론이 장애 조치를 파티션에 더 강하게 만든다는 점에 유의하세요.

- 장애 조치된 마스터는 다시 사용할 수 있게 되면 복제본으로 다시 구성됩니다.
- 파티션 중에 분리된 복제본은 접근할 수 있게 되면 다시 구성됩니다.

이 절에서 기억해야 할 중요한 교훈은 **Sentinel은 각 프로세스가 항상 모니터링하는 인스턴스 집합에 마지막 논리적 구성을 적용하려고 하는 시스템이라는 것입니다**.

### 복제본 선택과 우선순위 {#replica-selection-and-priority}

마스터가 `ODOWN` 상태이고 Sentinel이 알려진 Sentinel 인스턴스의 과반수에게서 장애 조치 승인을
받아 Sentinel 인스턴스가 장애 조치를 수행할 준비가 되면, 적합한 복제본을 선택해야
합니다.

복제본 선택 프로세스는 복제본에 대한 다음 정보를 평가합니다.

1. 마스터와의 연결이 끊어진 시간.
2. 복제본 우선순위.
3. 처리한 복제 오프셋.
4. 실행 ID.

구성된 마스터 타임아웃(down-after-milliseconds 옵션)의 10배에, 장애 조치를 수행하는 Sentinel의
관점에서 마스터를 사용할 수 없었던 시간을 더한 것보다 오래 마스터와의 연결이 끊어진 것으로 확인된
복제본은 장애 조치에 적합하지 않은 것으로 간주되어
건너뜁니다.

더 엄밀하게 말하면, [`INFO`](https://redis.io/docs/latest/commands/info/) 출력에 다음 시간보다 오래 마스터와의 연결이 끊어져
있었다고 나타나는 복제본은

```
(down-after-milliseconds * 10) + milliseconds_since_master_is_in_SDOWN_state
```

신뢰할 수 없는 것으로 간주되어 완전히 무시됩니다.

복제본 선택은 위의 테스트를 통과한 복제본만 고려하며, 위의 기준에 따라 다음 순서로
정렬합니다.

1. Redis 인스턴스의 `redis.conf` 파일에 구성된 `replica-priority`로 복제본을 정렬합니다. 우선순위가 낮을수록 선호됩니다.
2. 우선순위가 같으면 복제본이 처리한 복제 오프셋을 확인하고, 마스터에서 더 많은 데이터를 받은 복제본을 선택합니다.
3. 여러 복제본의 우선순위가 같고 마스터에서 같은 데이터를 처리했다면 추가 확인을 수행하여 사전순으로 더 작은 실행 ID를 가진 복제본을 선택합니다. 실행 ID가 더 낮은 것은 복제본에 실질적인 이점이 아니지만, 임의의 복제본을 선택하는 대신 복제본 선택 프로세스를 더 결정적으로 만드는 데 유용합니다.

대부분의 경우 `replica-priority`를 명시적으로 설정할 필요가 없으므로 모든 인스턴스가 같은 기본값을
사용합니다. 특정한 장애 조치 선호가 있다면 마스터를 포함한 모든 인스턴스에 `replica-priority`를
설정해야 합니다. 마스터가 미래의 어느 시점에 복제본이 될 수 있고, 그때 적절한 `replica-priority`
설정이 필요하기
때문입니다.

Redis 인스턴스는 Sentinel이 새 마스터로 **절대 선택하지 않도록** 특수한 `replica-priority`인
0으로 구성할 수 있습니다.
하지만 이렇게 구성한 복제본도 장애 조치 후 새 마스터를 복제하도록 Sentinel이 여전히 다시
구성하며, 유일한 차이점은 그 자체가 절대 마스터가 되지 않는다는
것입니다.

## 알고리즘과 내부 구조

다음 절에서는 Sentinel 동작의 세부 사항을 살펴봅니다.
사용자가 모든 세부 사항을 반드시 알 필요는 없지만, Sentinel을 깊이 이해하면 더 효과적인 방식으로
Sentinel을 배포하고 운영하는 데 도움이
될 수 있습니다.

### 정족수

이전 절에서는 Sentinel이 모니터링하는 모든 마스터가 구성된 **정족수**와 연결되어 있음을 보여 주었습니다. 정족수는 장애 조치를 시작하기
위해 마스터에 접근할 수 없거나 오류 상태라는 것에 동의해야 하는 Sentinel 프로세스의 수를
지정합니다.

하지만 장애 조치가 시작된 후 실제로 수행되려면 **Sentinel의 과반수 이상이 해당 Sentinel의 장애 조치를
승인해야 합니다**. Sentinel은 소수의 Sentinel이 있는 파티션에서 절대 장애 조치를 수행하지
않습니다.

조금 더 명확하게 정리해 보겠습니다.

- 정족수: 마스터를 **ODOWN**으로 표시하기 위해 오류 상태를 감지해야 하는 Sentinel 프로세스의 수.
- 장애 조치는 **ODOWN** 상태에 의해 시작됩니다.
- 장애 조치가 시작되면 장애 조치를 시도하는 Sentinel은 Sentinel의 과반수에게(또는 정족수가 과반수보다 큰 수로 설정된 경우 과반수보다 많은 Sentinel에게) 승인을 요청해야 합니다.

차이가 미묘해 보일 수 있지만 실제로는 이해하고 사용하기가 매우 간단합니다. 예를 들어 Sentinel 인스턴스가 5개이고 정족수가 2로 설정되어 있으면, 2개의 Sentinel이 마스터에 접근할 수 없다고 생각하는 즉시 장애 조치가 시작됩니다. 하지만 두 Sentinel 중 하나는 3개 이상의 Sentinel에게서 승인을 받아야만 장애 조치를 할 수 있습니다.

대신 정족수를 5로 구성하면 모든 Sentinel이 마스터의 오류 상태에 동의해야 하며, 장애 조치를 하려면 모든 Sentinel의 승인이 필요합니다.

즉 정족수를 사용하여 두 가지 방식으로 Sentinel을 튜닝할 수 있습니다.

1. 정족수를 배포하는 Sentinel의 과반수보다 작은 값으로 설정하면, 기본적으로 Sentinel을 마스터 장애에 더 민감하게 만들어 소수의 Sentinel만 마스터와 더 이상 통신할 수 없게 되더라도 즉시 장애 조치를 시작합니다.
2. 정족수를 Sentinel의 과반수보다 큰 값으로 설정하면, 잘 연결된 매우 많은 수(과반수보다 많음)의 Sentinel이 마스터가 다운되었다는 것에 동의할 때만 Sentinel이 장애 조치를 할 수 있게 됩니다.

### 구성 에포크

장애 조치를 시작하기 위해 Sentinel이 과반수의 승인을 받아야 하는 데는 몇 가지 중요한 이유가
있습니다.

Sentinel이 승인을 받으면 장애 조치하는 마스터에 대한 고유한 **구성 에포크**를 얻습니다. 이는 장애 조치가 완료된 후 새 구성의 버전을 지정하는 데 사용할 숫자입니다. 과반수가 주어진 버전이 주어진 Sentinel에 할당되었다는 것에 동의했으므로 다른 Sentinel은 이를 사용할 수 없습니다. 즉 모든 장애 조치의 모든 구성에는 고유한 버전이 지정됩니다. 이것이 왜 그렇게 중요한지 살펴보겠습니다.

또한 Sentinel에는 규칙이 있습니다. Sentinel이 주어진 마스터의 장애 조치를 위해 다른 Sentinel에 투표했다면, 같은 마스터의 장애 조치를 다시 시도하기까지 일정 시간을 기다립니다. 이 지연은 `sentinel.conf`에서 구성할 수 있는 `2 * failover-timeout`입니다. 즉 Sentinel들은 같은 마스터의 장애 조치를 동시에 시도하지 않습니다. 먼저 승인을 요청한 Sentinel이 시도하고, 실패하면 얼마 후 다른 Sentinel이 시도하는 식입니다.

Redis Sentinel은 Sentinel의 과반수가 통신할 수 있으면 마스터가 다운되었을 때 결국 하나가 장애 조치를 하도록 승인된다는 *활성(liveness)* 속성을 보장합니다.

Redis Sentinel은 모든 Sentinel이 서로 다른 *구성 에포크*를 사용하여 같은 마스터를 장애 조치한다는 *안전성(safety)* 속성도 보장합니다.

### 구성 전파

Sentinel이 마스터를 성공적으로 장애 조치할 수 있게 되면, 다른 Sentinel이 주어진 마스터에 대한 정보를 업데이트하도록 새 구성을 브로드캐스트하기 시작합니다.

장애 조치가 성공한 것으로 간주되려면 Sentinel이 선택한 복제본에 `REPLICAOF NO ONE` 명령을 보낼 수 있었고, 이후 마스터의 [`INFO`](https://redis.io/docs/latest/commands/info/) 출력에서 마스터로의 전환이 관찰되어야 합니다.

이 시점에서는 복제본의 재구성이 진행 중이더라도 장애 조치가 성공한 것으로 간주되며, 모든 Sentinel은 새 구성을 보고하기 시작해야 합니다.

새 구성이 전파되는 방식 때문에 모든 Sentinel 장애 조치가 서로 다른 버전 번호(구성 에포크)로
승인되어야 합니다.

모든 Sentinel은 마스터와 모든 복제본에서 Redis Pub/Sub 메시지를 사용하여 마스터 구성의 자체 버전을 계속해서 브로드캐스트합니다. 동시에 모든 Sentinel은 다른 Sentinel이 알리는 구성이 무엇인지 보기 위해
메시지를 기다립니다.

구성은 `__sentinel__:hello` Pub/Sub 채널에서 브로드캐스트됩니다.

모든 구성에는 서로 다른 버전 번호가 있으므로 항상 더 큰 버전이 더 작은 버전보다
우선합니다.

예를 들어 마스터 `mymaster`의 구성은 모든 Sentinel이 마스터가 192.168.1.50:6379에 있다고 생각하는
것으로 시작합니다. 이 구성의 버전은 1입니다. 얼마 후 한 Sentinel이 버전 2로 장애 조치를 하도록 승인됩니다. 장애 조치가 성공하면 버전 2의 새 구성(예를 들어 192.168.1.50:9000)을 브로드캐스트하기 시작합니다. 다른 모든 인스턴스는 이 구성을 보고, 새 구성의 버전이 더 크므로 그에 따라 구성을 업데이트합니다.

즉 Sentinel은 두 번째 활성 속성을 보장합니다. 통신할 수 있는 Sentinel 집합은 모두 더 높은 버전 번호를
가진 같은 구성으로 수렴합니다.

기본적으로 네트워크가 분할되면 모든 파티션은 더 높은 로컬 구성으로 수렴합니다. 파티션이 없는 특수한
경우에는 단일 파티션이 있고 모든 Sentinel이 구성에 동의합니다.

### 파티션 상황에서의 일관성

Redis Sentinel 구성은 최종적으로 일관되므로, 모든 파티션은 사용할 수 있는 가장 높은 구성으로
수렴합니다.
하지만 Sentinel을 사용하는 실제 시스템에는 세 가지 서로 다른 참여자가 있습니다.

- Redis 인스턴스.
- Sentinel 인스턴스.
- 클라이언트.

시스템의 동작을 정의하려면 세 가지를 모두 고려해야 합니다.

다음은 각각 Redis 인스턴스와 Sentinel 인스턴스를 실행하는 노드 3개가 있는 단순한
네트워크입니다.

```
            +-------------+
            | Sentinel 1  |----- Client A
            | Redis 1 (M) |
            +-------------+
                    |
                    |
+-------------+     |          +------------+
| Sentinel 2  |-----+-- // ----| Sentinel 3 |----- Client B
| Redis 2 (S) |                | Redis 3 (M)|
+-------------+                +------------+
```

이 시스템에서 원래 상태는 Redis 3이 마스터이고 Redis 1과 2가 복제본이었습니다. 이전 마스터를
격리하는 파티션이 발생했습니다. Sentinel 1과 2가 장애 조치를 시작하여 Sentinel 1을 새 마스터로 승격했습니다.

Sentinel 속성은 이제 Sentinel 1과 2가 마스터의 새 구성을 가지고 있음을 보장합니다. 하지만
Sentinel 3은 다른 파티션에 있으므로 여전히 이전 구성을
가지고 있습니다.

네트워크 파티션이 복구되면 Sentinel 3의 구성이 업데이트된다는 것을 알고 있습니다. 하지만 이전
마스터와 함께 분리된 클라이언트가 있다면 파티션 중에는 어떤 일이
일어날까요?

클라이언트는 이전 마스터인 Redis 3에 여전히 쓸 수 있습니다. 파티션이 다시 합쳐지면 Redis 3은 Redis
1의 복제본으로 바뀌고, 파티션 중에 기록된 모든 데이터가 손실됩니다.

구성에 따라 이 시나리오가 발생하기를 원할 수도 있고 원하지 않을 수도 있습니다.

- Redis를 캐시로 사용하고 있다면, 데이터가 손실되더라도 클라이언트 B가 이전 마스터에 여전히 쓸 수 있는 것이 편리할 수 있습니다.
- Redis를 저장소로 사용하고 있다면 이는 좋지 않으며, 이 문제를 부분적으로 방지하도록 시스템을 구성해야 합니다.

Redis는 비동기적으로 복제되므로 이 시나리오에서 데이터 손실을 완전히 방지할 방법은 없지만, 다음 Redis 구성 옵션을 사용하여
Redis 3과 Redis 1 사이의 차이에 한계를 둘 수 있습니다.

```
min-replicas-to-write 1
min-replicas-max-lag 10
```

위의 구성을 사용하면(자세한 내용은 Redis 배포판에 있는 자체 주석이 달린 `redis.conf` 예제를 참고하세요), 마스터 역할을 하는 Redis 인스턴스는 하나 이상의 복제본에 쓸 수 없으면 쓰기를 받아들이는 것을 중지합니다. 복제는 비동기이므로 *쓸 수 없다*는 것은 실제로 복제본의 연결이 끊겼거나, 지정된 `max-lag` 초보다 오래 비동기 확인 응답을 보내지 않고 있음을 의미합니다.

이 구성을 사용하면 위 예제의 Redis 3은 10초 후 사용할 수 없게 됩니다. 파티션이 복구되면 Sentinel 3의 구성이
새 구성으로 수렴하고, 클라이언트 B는 유효한 구성을 가져와 계속할 수 있습니다.

일반적으로 Redis + Sentinel 전체는 병합 함수가 **마지막 장애 조치가 이긴다**인 **최종적으로 일관된 시스템**입니다. 이전 마스터의 데이터는 현재 마스터의 데이터를 복제하기 위해 버려지므로, 확인 응답한 쓰기를 잃을 수 있는 기간이 항상 있습니다. 이는 Redis의 비동기
복제와 시스템의 "가상" 병합 함수가 데이터를 버리는 특성 때문입니다. 이는 Sentinel 자체의 제한 사항이 아니며, 강한 일관성을 가진 복제 상태 머신으로 장애 조치를 조율하더라도 같은 속성이 여전히 적용된다는 점에 유의하세요. 확인 응답한 쓰기를 잃지 않는 방법은 두 가지뿐입니다.

1. 동기 복제(그리고 복제 상태 머신을 실행하기 위한 적절한 합의 알고리즘)를 사용합니다.
2. 같은 객체의 서로 다른 버전을 병합할 수 있는 최종적으로 일관된 시스템을 사용합니다.

현재 Redis는 위의 시스템 중 어느 것도 사용할 수 없으며, 이는 현재 개발 목표에서 벗어나 있습니다. 하지만 SoundCloud의 [Roshi](https://github.com/soundcloud/roshi)나 Netflix의 [Dynomite](https://github.com/Netflix/dynomite)처럼 Redis 저장소 위에 "2"번 해결책을 구현하는 프록시가 있습니다.

Sentinel 영속 상태
---

Sentinel 상태는 Sentinel 구성 파일에 영속화됩니다. 예를 들어 마스터에 대한 새 구성을 받거나
만들 때마다(리더 Sentinel), 구성은 구성 에포크와 함께 디스크에 영속화됩니다. 즉 Sentinel
프로세스를 중지하고 다시 시작해도
안전합니다.

### TILT 모드

Redis Sentinel은 컴퓨터 시간에 크게 의존합니다. 예를 들어 인스턴스를 사용할 수 있는지 이해하기
위해 PING 명령에 대한 가장 최근의 성공적인 응답 시간을 기억하고, 이를 현재 시간과 비교하여 얼마나
오래되었는지 파악합니다.

하지만 컴퓨터 시간이 예기치 않게 변경되거나, 컴퓨터가 매우 바쁘거나, 어떤 이유로 프로세스가
차단되면 Sentinel이 예기치 않은 방식으로 동작하기 시작할 수
있습니다.

TILT 모드는 시스템의 안정성을 낮출 수 있는 이상한 것이 감지되었을 때 Sentinel이 들어갈 수 있는
특수한 "보호" 모드입니다.
Sentinel 타이머 인터럽트는 보통 초당 10번 호출되므로, 타이머 인터럽트의 두 호출 사이에 대략
100밀리초가 지날 것으로
예상합니다.

Sentinel은 타이머 인터럽트가 이전에 호출된 시간을 기록하고 이를 현재 호출과 비교합니다. 시간 차이가
음수이거나 예상 밖으로 크면(2초 이상) TILT 모드에 들어갑니다(또는 이미 들어가 있으면 TILT 모드에서
나오는 것이 연기됩니다).

TILT 모드일 때 Sentinel은 모든 것을 계속 모니터링하지만 다음과 같이 동작합니다.

- 조치를 취하는 것을 완전히 중지합니다.
- 장애를 감지하는 능력을 더 이상 신뢰할 수 없으므로 `SENTINEL is-master-down-by-addr` 요청에 부정적으로 응답하기 시작합니다.

30초 동안 모든 것이 정상으로 보이면 TILT 모드에서 나옵니다.

Sentinel TILT 모드에서 INFO 명령을 보내면 다음과 같은 응답을 받을 수 있습니다.

```
$ redis-cli -p 26379
127.0.0.1:26379> info
(Other information from Sentinel server skipped.)

# Sentinel
sentinel_masters:1
sentinel_tilt:0
sentinel_tilt_since_seconds:-1
sentinel_running_scripts:0
sentinel_scripts_queue_length:0
sentinel_simulate_failure_flags:0
master0:name=mymaster,status=ok,address=127.0.0.1:6379,slaves=0,sentinels=1
```

"sentinel_tilt_since_seconds" 필드는 Sentinel이 TILT 모드에 있은 지 몇 초가 되었는지 나타냅니다.
TILT 모드가 아니면 값은 -1입니다.

어떤 면에서는 많은 커널이 제공하는 단조 시계 API를 사용하여 TILT 모드를 대체할 수 있다는 점에
유의하세요. 하지만 현재 시스템은 프로세스가 일시 중단되거나 스케줄러가 오랫동안 실행하지 않은
경우의 문제를 피하므로, 이것이 좋은 해결책인지는 아직 분명하지 않습니다.

**이 매뉴얼 페이지에서 사용한 slave라는 단어에 대한 참고 사항**: Redis 5부터 Redis 프로젝트는 하위 호환성을 위한 경우가 아니면 더 이상 슬레이브(slave)라는 단어를 사용하지 않습니다. 안타깝게도 이 명령에서 slave라는 단어는 프로토콜의 일부이므로, 이 API가 자연스럽게 사용 중단될 때만 이러한 표현을 제거할 수 있습니다.
