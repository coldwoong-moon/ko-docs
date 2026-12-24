<!-- 원문: https://docs.docker.com/build/ci/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker를 사용한 지속적 통합

지속적 통합(CI)은 개발 과정에서 코드 변경 사항을 프로젝트의 메인 브랜치에 병합하려는 단계입니다. 이 시점에 개발 팀은 테스트와 빌드를 실행해 코드 변경 사항이 원하지 않거나 예상하지 못한 동작을 일으키지 않는지 검토합니다.

![병합을 앞둔 Git 브랜치](../../../../docker/build/ci/images/continuous-integration.svg)

최종적으로 애플리케이션을 컨테이너 이미지로 패키징하지 않더라도 이 개발 단계에서 Docker를 활용할 방법은 여러 가지입니다.

## 빌드 환경으로서의 Docker

컨테이너는 예측 가능한 결과를 내는 재현 가능하고 격리된 환경입니다. Docker 컨테이너에서 애플리케이션을 빌드하고 테스트하면 예상하지 못한 동작을 예방하기가 더 쉬워집니다. Dockerfile을 사용하면 프로그래밍 런타임, 운영 체제, 바이너리 등을 비롯해 빌드 환경의 정확한 요구 사항을 정의할 수 있습니다.

Docker로 빌드 환경을 관리하면 유지 관리도 쉬워집니다. 예를 들어 프로그래밍 런타임의 새 버전으로 업데이트하는 일은 Dockerfile의 태그나 다이제스트를 바꾸는 것만큼 간단할 수 있습니다. 직접 관리하는 VM에 SSH로 접속해 새 버전을 수동으로 다시 설치하고 관련 구성 파일을 업데이트할 필요가 없습니다.

또한 서드파티 오픈 소스 패키지가 안전하기를 기대하듯 빌드 환경도 안전해야 합니다. 다른 컨테이너화된 애플리케이션과 마찬가지로 빌더 이미지를 스캔하고 색인화할 수 있습니다.

다음 링크에서는 CI에서 Docker로 애플리케이션을 빌드하기 시작하는 방법을 안내합니다.

- [GitHub Actions](https://docs.github.com/en/actions/creating-actions/creating-a-docker-container-action)
- [GitLab](https://docs.gitlab.com/runner/executors/docker.html)
- [Circle CI](https://circleci.com/docs/using-docker/)
- [Render](https://render.com/docs/docker)

### Docker in Docker

Docker화된 빌드 환경을 사용해 Docker로 컨테이너 이미지를 빌드할 수도 있습니다. 즉, 빌드 환경이 Docker 빌드를 실행할 수 있는 컨테이너 안에서 실행됩니다. 이 방법을 "Docker in Docker"라고 합니다.

Docker는 이 목적으로 사용할 수 있는 공식 [Docker 이미지](https://hub.docker.com/_/docker)를 제공합니다.

## 다음 단계

Docker는 GitHub Actions 플랫폼에서 컨테이너 이미지를 빌드하고, 애너테이션을 추가하고, 푸시하는 데 사용할 수 있는 공식 GitHub Actions 모음을 유지 관리합니다. 자세히 알아보고 시작하려면 [GitHub Actions 소개](github-actions/index.md)를 참고하세요.
