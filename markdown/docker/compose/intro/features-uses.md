<!-- 원문: https://docs.docker.com/compose/intro/features-uses/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 왜 Compose를 사용하는가?

## Docker Compose의 주요 이점

Docker Compose를 사용하면 컨테이너화된 애플리케이션의 개발, 배포, 관리를 간소화하는 여러 이점을 얻을 수 있습니다.

- 단순한 제어: 하나의 YAML 파일에서 다중 컨테이너 앱을 정의하고 관리해 오케스트레이션과 복제를 간소화합니다.

- 효율적인 협업: 공유할 수 있는 YAML 파일은 개발자와 운영자의 원활한 협업을 지원해 워크플로와 문제 해결을 개선하고 전반적인 효율을 높입니다.

- 빠른 애플리케이션 개발: Compose는 컨테이너를 만드는 데 사용한 구성을 캐시합니다. 바뀌지 않은 서비스를 다시 시작하면 Compose는 기존 컨테이너를 재사용합니다. 컨테이너를 재사용하므로 환경을 빠르게 변경할 수 있습니다.

- 환경 간 이식성: Compose는 Compose 파일에서 변수를 지원합니다. 이 변수를 사용해 서로 다른 환경이나 사용자에 맞게 구성을 사용자 지정할 수 있습니다.

## Docker Compose의 일반적인 사용 사례

Compose는 여러 방식으로 사용할 수 있습니다. 일반적인 사용 사례 몇 가지는 다음과 같습니다.

### 개발 환경

소프트웨어를 개발할 때는 격리된 환경에서 애플리케이션을 실행하고 상호 작용하는 기능이 매우 중요합니다. Compose 명령줄 도구를 사용해 환경을 만들고 상호 작용할 수 있습니다.

[Compose 파일](../../reference/compose-file/index.md)은 애플리케이션의 모든 서비스 의존성(데이터베이스, 큐, 캐시, 웹 서비스 API 등)을 문서화하고 구성하는 방법을 제공합니다. Compose 명령줄 도구를 사용하면 명령 하나(`docker compose up`)로 각 의존성에 대해 하나 이상의 컨테이너를 만들고 시작할 수 있습니다.

이런 기능이 함께 어우러져 프로젝트를 편리하게 시작할 수 있습니다. Compose는 여러 쪽짜리 "개발자 시작 가이드"를 기계가 읽을 수 있는 Compose 파일 하나와 명령 몇 개로 줄일 수 있습니다.

### 자동화된 테스트 환경

자동화된 테스트 스위트는 모든 지속적 배포나 지속적 통합 과정의 중요한 부분입니다. 자동화된 종단 간 테스트에는 테스트를 실행할 환경이 필요합니다. Compose는 테스트 스위트를 위한 격리된 테스트 환경을 만들고 파기하는 편리한 방법을 제공합니다. [Compose 파일](../../reference/compose-file/index.md)에 전체 환경을 정의하면 명령 몇 개만으로 이런 환경을 만들고 파기할 수 있습니다.

```console
$ docker compose up -d
$ ./run_tests
$ docker compose down
```

### 단일 호스트 배포

Compose는 단일 호스트의 프로덕션 배포를 지원합니다. Compose를 사용해 원격 Docker 호스트에 애플리케이션을 배포하고 프로덕션 전용 구성을 관리할 수 있습니다.

프로덕션 지향 기능 사용에 대한 자세한 내용은 [프로덕션에서 Compose 사용하기](../how-tos/production.md)를 참고하세요.

## 다음 단계

- [Compose의 역사 알아보기](history.md)
- [Compose의 동작 방식 이해하기](compose-application-model.md)
- [빠른 시작 가이드 따라 하기](../gettingstarted.md)
