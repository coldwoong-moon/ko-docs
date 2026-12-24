<!-- 원문: https://docs.docker.com/engine/swarm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Swarm 모드

!!! note "Note"

    Swarm 모드는 Docker 데몬 클러스터를 관리하기 위한 고급 기능입니다.

    Swarm을 프로덕션 런타임 환경으로 사용하려는 경우 Swarm 모드를 사용하세요.

    Swarm으로 배포할 계획이 없다면 대신 [Docker Compose](../../compose/index.md)를 사용하세요. Kubernetes 배포용으로 개발하고 있다면 Docker Desktop의 [통합 Kubernetes 기능](https://docs.docker.com/desktop/use-desktop/kubernetes/)을 사용하는 것을 고려하세요.

현재 버전의 Docker에는 Swarm이라는 Docker Engine 클러스터를 네이티브로 관리하는 Swarm 모드가 포함되어 있습니다. Docker CLI를 사용해 Swarm을 만들고, 애플리케이션 서비스를 Swarm에 배포하고, Swarm 동작을 관리합니다.

Docker Swarm 모드는 Docker Engine에 내장되어 있습니다. Docker Swarm 모드를 더 이상 활발히 개발되지 않는 [Docker Classic Swarm](https://github.com/docker/classicswarm)과 혼동하지 마세요.

## 주요 기능

### Docker Engine과 통합된 클러스터 관리

Docker Engine CLI를 사용해 애플리케이션 서비스를 배포할 수 있는 Docker Engine의 Swarm을 만듭니다. Swarm을 만들거나 관리하는 데 추가 오케스트레이션 소프트웨어가 필요하지 않습니다.

### 분산형 설계

배포 시점에 노드 역할의 구분을 처리하는 대신, Docker Engine은 런타임에 모든 특수화를 처리합니다. Docker Engine을 사용해 매니저와 워커라는 두 종류의 노드를 모두 배포할 수 있습니다. 즉 단일 디스크 이미지로 전체 Swarm을 구축할 수 있습니다.

### 선언적 서비스 모델

Docker Engine은 선언적 접근 방식을 사용해 애플리케이션 스택에 있는 여러 서비스의 원하는 상태를 정의할 수 있게 합니다. 예를 들어 메시지 큐 서비스와 데이터베이스 백엔드가 있는 웹 프런트엔드 서비스로 구성된 애플리케이션을 기술할 수 있습니다.

### 확장

각 서비스에 대해 실행하려는 태스크 수를 선언할 수 있습니다. 확장하거나 축소하면 Swarm 매니저는 원하는 상태를 유지하기 위해 태스크를 추가하거나 제거해 자동으로 조정합니다.

### 원하는 상태로 조정

Swarm 매니저 노드는 클러스터 상태를 지속적으로 모니터링하고 실제 상태와 표현한 원하는 상태 사이의 차이를 조정합니다. 예를 들어 컨테이너의 복제본 10개를 실행하도록 서비스를 설정했는데 그중 복제본 2개를 호스팅하는 워커 머신에 충돌이 발생하면, 매니저는 충돌한 복제본을 대체할 새 복제본 2개를 만듭니다. Swarm 매니저는 실행 중이며 사용할 수 있는 워커에 새 복제본을 할당합니다.

### 다중 호스트 네트워킹

서비스에 오버레이 네트워크를 지정할 수 있습니다. Swarm 매니저는 애플리케이션을 초기화하거나 업데이트할 때 오버레이 네트워크의 컨테이너에 주소를 자동으로 할당합니다.

### 서비스 검색

Swarm 매니저 노드는 Swarm의 각 서비스에 고유한 DNS 이름을 할당하고 실행 중인 컨테이너의 부하를 분산합니다. Swarm에 내장된 DNS 서버를 통해 Swarm에서 실행 중인 모든 컨테이너를 쿼리할 수 있습니다.

### 부하 분산

서비스의 포트를 외부 로드 밸런서에 노출할 수 있습니다. 내부적으로 Swarm은 노드 사이에 서비스 컨테이너를 분산하는 방법을 지정할 수 있게 합니다.

### 기본적으로 안전하게

Swarm의 각 노드는 자신과 다른 모든 노드 사이의 통신을 보호하기 위해 TLS 상호 인증과 암호화를 적용합니다. 자체 서명된 루트 인증서나 사용자 지정 루트 CA의 인증서를 사용할 수 있습니다.

### 롤링 업데이트

롤아웃 시점에 노드에 서비스 업데이트를 점진적으로 적용할 수 있습니다. Swarm 매니저를 사용하면 서로 다른 노드 집합에 서비스를 배포하는 사이의 지연을 제어할 수 있습니다. 문제가 발생하면 서비스의 이전 버전으로 롤백할 수 있습니다.

## 다음 단계

* Swarm 모드 [핵심 개념](key-concepts.md)을 알아보세요.
* [Swarm 모드 튜토리얼](swarm-tutorial/index.md)로 시작하세요.
* Swarm 모드 CLI 명령을 살펴보세요.

    * [swarm init](https://docs.docker.com/reference/cli/docker/swarm/init/)
    * [swarm join](https://docs.docker.com/reference/cli/docker/swarm/join/)
    * [service create](https://docs.docker.com/reference/cli/docker/service/create/)
    * [service inspect](https://docs.docker.com/reference/cli/docker/service/inspect/)
    * [service ls](https://docs.docker.com/reference/cli/docker/service/ls/)
    * [service rm](https://docs.docker.com/reference/cli/docker/service/rm/)
    * [service scale](https://docs.docker.com/reference/cli/docker/service/scale/)
    * [service ps](https://docs.docker.com/reference/cli/docker/service/ps/)
    * [service update](https://docs.docker.com/reference/cli/docker/service/update/)
