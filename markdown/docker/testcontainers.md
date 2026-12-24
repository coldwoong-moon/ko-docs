<!-- 원문: https://docs.docker.com/testcontainers/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Testcontainers

Testcontainers는 Docker 컨테이너로 감싼 실제 서비스를 사용하여 로컬 개발 및 테스트 의존성을 준비할 수 있는 쉽고 가벼운 API를 제공하는 오픈 소스 라이브러리 모음입니다. Testcontainers를 사용하면 모의 객체나 인메모리 서비스 없이, 프로덕션에서 사용하는 것과 동일한 서비스에 의존하는 테스트를 작성할 수 있습니다.

- [Testcontainers란?](https://testcontainers.com/getting-started/#what-is-testcontainers): Testcontainers의 역할과 주요 이점을 알아봅니다.
- [Testcontainers 워크플로](https://testcontainers.com/getting-started/#testcontainers-workflow): Testcontainers 워크플로를 이해합니다.

## 빠른 시작

### 지원되는 언어

Testcontainers는 가장 널리 쓰이는 언어를 지원하며, Docker는 다음 Testcontainers 구현의 개발을 후원합니다.

- [Go](https://golang.testcontainers.org/quickstart/)
- [Java](https://java.testcontainers.org/quickstart/junit_5_quickstart/)

나머지는 커뮤니티가 주도하며 독립 기여자가 유지 관리합니다.

### 사전 요구 사항

Testcontainers에는 Docker API와 호환되는 컨테이너 런타임이 필요합니다. 개발 과정에서 Testcontainers는 Linux의 최신 Docker 버전과 Mac 및 Windows의 Docker Desktop을 대상으로 활발히 테스트됩니다. Testcontainers는 별도의 추가 구성 없이 이러한 Docker 환경을 자동으로 감지하여 사용합니다.

원격 Docker 호스트나 Docker 대체 제품과 같은 다른 Docker 환경에서 작동하도록 Testcontainers를 구성할 수도 있습니다. 그러나 이러한 환경은 주요 개발 워크플로에서 활발히 테스트되지 않으므로, 일부 Testcontainers 기능을 사용하지 못할 수 있고 추가로 수동 구성이 필요할 수 있습니다.

사용 환경의 구성 세부 사항이나 Testcontainers 기반 테스트 실행 지원 여부에 대해 더 궁금한 점이 있으면 [Slack](https://slack.testcontainers.org/)에서 Testcontainers 팀과 Testcontainers 커뮤니티의 다른 사용자에게 문의하세요.

- [Testcontainers for Go](https://golang.testcontainers.org/quickstart/): 자동화된 통합/스모크 테스트를 위한 컨테이너 기반 의존성을 간단하게 생성하고 정리할 수 있게 해 주는 Go 패키지입니다.
- [Testcontainers for Java](https://java.testcontainers.org/): JUnit 테스트를 지원하는 Java 라이브러리로, Docker 컨테이너에서 실행할 수 있는 모든 것의 가벼운 일회용 인스턴스를 제공합니다.
