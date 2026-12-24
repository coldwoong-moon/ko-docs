<!-- 원문: https://docs.docker.com/compose/how-tos/project-name/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프로젝트 이름 지정하기

기본적으로 Compose는 Compose 파일이 들어 있는 디렉터리의 이름을 바탕으로 프로젝트 이름을 할당합니다. 여러 방법으로 이를 재정의할 수 있습니다.

이 페이지에서는 사용자 지정 프로젝트 이름이 도움이 되는 시나리오의 예를 들고, 프로젝트 이름을 설정하는 다양한 방법을 설명하며, 각 방법의 우선순위를 안내합니다.

!!! note "Note"

    기본 프로젝트 디렉터리는 Compose 파일의 기준 디렉터리입니다. [`--project-directory` 명령줄 옵션](https://docs.docker.com/reference/cli/docker/compose/#options)으로 사용자 지정 값을 설정할 수도 있습니다.

## 사용 사례 예

Compose는 프로젝트 이름을 사용해 환경을 서로 격리합니다. 프로젝트 이름이 유용한 상황은 여러 가지입니다.

- 개발 호스트에서: 단일 환경의 복사본을 여러 개 만듭니다. 프로젝트의 기능 브랜치마다 안정적인 복사본을 실행할 때 유용합니다.
- CI 서버에서: 프로젝트 이름을 고유한 빌드 번호로 설정해 빌드 간 간섭을 방지합니다.
- 공유 호스트나 개발 호스트에서: 같은 서비스 이름을 사용할 수 있는 서로 다른 프로젝트 간의 간섭을 피합니다.

## 프로젝트 이름 설정하기

프로젝트 이름에는 소문자, 십진 숫자, 대시, 밑줄만 사용할 수 있으며 소문자나 십진 숫자로 시작해야 합니다. 프로젝트 디렉터리나 현재 디렉터리의 기본 이름이 이 제약을 어기면 다른 메커니즘을 사용할 수 있습니다.

각 방법의 우선순위는 높은 것부터 낮은 것까지 다음과 같습니다.

1. `-p` 명령줄 플래그
2. [COMPOSE_PROJECT_NAME 환경 변수](environment-variables/envvars.md)
3. Compose 파일의 [최상위 `name:` 속성](../../reference/compose-file/version-and-name.md). 또는 명령줄에서 `-f` 플래그로 [여러 Compose 파일을 지정](multiple-compose-files/merge.md)한 경우 마지막 `name:`
4. Compose 파일이 들어 있는 프로젝트 디렉터리의 기본 이름. 또는 명령줄에서 `-f` 플래그로 [여러 Compose 파일을 지정](multiple-compose-files/merge.md)한 경우 첫 번째 Compose 파일의 기본 이름
5. Compose 파일을 지정하지 않은 경우 현재 디렉터리의 기본 이름

## 다음 단계

- [여러 Compose 파일 사용하기](multiple-compose-files/index.md)를 읽어 보세요.
- [샘플 앱](https://github.com/docker/awesome-compose)을 살펴보세요.
