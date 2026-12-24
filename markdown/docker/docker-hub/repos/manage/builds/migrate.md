<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/builds/migrate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 빌드에서 마이그레이션하기

!!! warning "Warning"

    Docker Hub 자동 빌드는 사용 중단된 기능입니다. 2027년 4월 1일에 완전히 폐기됩니다.

이 안내에서는 Docker Hub 자동 빌드 설정을 지속적 통합(CI) 워크플로로 마이그레이션하는 방법을 설명합니다. 자동 빌드가 지원하는 두 버전 관리 서비스의 내장 CI 서비스인 GitHub Actions와 Bitbucket Pipelines에 초점을 맞춥니다.

## 1단계: 액세스 토큰 만들기

CI 워크플로에 Docker Hub에서 이미지를 풀하고 Docker Hub로 푸시할 수 있는 권한을 부여하려면 먼저 액세스 토큰을 만들어야 합니다.

- 개인 저장소의 경우: **Read & Write** 권한이 있는 [개인 액세스 토큰](https://docs.docker.com/security/access-tokens/personal-access-tokens/)을 만듭니다.

- 조직 저장소의 경우: 다음 권한이 있는 [조직 액세스 토큰](https://docs.docker.com/security/access-tokens/organization-access-tokens/)을 만듭니다.

    - **Read public repositories**
    - 빌드가 풀해야 하는 모든 비공개 저장소에 대한 **Image Pull**
    - 빌드된 이미지를 푸시할 저장소에 대한 **Image Push**

관련된 모든 Docker Hub 저장소에 대한 적절한 권한이 있다면, 계정의 네임스페이스 아래 모든 CI 워크플로에서 같은 토큰을 사용할 수 있습니다.

토큰을 비밀번호 관리자나 CI/CD 플랫폼의 시크릿 관리자에 안전하게 저장하세요. 소스 코드 저장소에 토큰을 절대 커밋하지 마세요.

## 2단계: 자동 빌드 구성 추출하기

현재 자동 빌드를 사용하도록 구성된 각 Docker Hub 저장소에 대해, 기존 기능을 그대로 재현하도록 CI 워크플로를 설정하려면 구성을 추출해야 합니다. 구성을 추출하는 유일한 방법은 Docker Hub 웹 인터페이스를 이용하는 것입니다.

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.

2. **My Hub** > ***Your namespace*** > **Repositories** > ***Your Repository***로 이동해 저장소로 이동합니다.

3. **Builds** 탭으로 이동해 **Configure automated builds**를 선택합니다.

    기존 빌드 구성이 없다면 이 저장소에는 자동 빌드가 구성되어 있지 않은 것입니다.

4. 다음 구성 세부 정보를 기록해 둡니다.

    - **Source Repository**: GitHub 또는 Bitbucket 저장소입니다. 조직은 네임스페이스이고 저장소는 저장소 이름입니다. 이곳이 워크플로를 추가해야 하는 위치입니다.

    - **Autotest**: 풀 리퀘스트에 대해 Autotest가 활성화되어 있으면(내부만 또는 내부와 외부 모두), 워크플로에서 Autotest 단계를 실행하기 위한 추가 단계가 필요합니다.

    - **Repository Links**: 지원되지 않으며 무시해도 됩니다. 연쇄 빌드가 필요하다면 빌드를 연결하는 방법에 대한 CI 서비스 문서를 참고하세요.

    - **Build Rules**: 빌드의 트리거, 태그, 경로를 지정합니다. **Autobuild**가 꺼져 있는 항목은 무시합니다.

    - **Build Environment Variables**: 빌드에 환경 변수로 주입되는 사용자 정의 변수입니다. 이를 워크플로에 추가해야 합니다. 환경 변수에 시크릿이 들어 있으면 CI 서비스의 시크릿 관리자에 추가합니다. 그런 다음 CI 플랫폼의 구문을 사용해 이 시크릿을 참조하도록 Dockerfile이나 빌드 스크립트를 업데이트합니다. 시크릿을 처리하는 방법은 CI 서비스 문서를 참고하세요.

### 구성 예

다음 이미지는 자동 빌드 구성의 예를 보여 줍니다.

![자동 빌드 구성 예](../../../../../../docker/docker-hub/repos/manage/builds/images/autobuild-example.png.webp)

그림의 예를 바탕으로, 이 자동 빌드 구성에서는 다음 항목을 기록하게 됩니다.

- 소스 코드 저장소: GitHub 저장소 `docker/docker-rust-hello`
- Autotest: 비활성화됨
- 빌드 규칙 1: `main` 브랜치에서 새 커밋이 감지되면 `latest` 태그로 이미지를 빌드하고 푸시합니다. Dockerfile은 `./Dockerfile`에 있고 빌드 컨텍스트는 복제된 코드의 루트입니다.
- 빌드 규칙 2: 정규 표현식 `^v([0-9.]+)$`와 일치하는 태그에서 새 커밋이 감지되면 `v{\1}` 태그로 이미지를 빌드하고 푸시합니다. Dockerfile은 `./Dockerfile`에 있고 빌드 컨텍스트는 복제된 코드의 루트입니다.
- 환경 변수: 키 `ENV_KEY`, 값 `ENV_VALUE`

## 3단계: CI/CD 플랫폼으로 마이그레이션하기

소스 코드 저장소 호스팅 플랫폼에 맞는 탭을 선택합니다.

=== "GitHub Actions"

    소스 코드 저장소가 GitHub에 호스팅되어 있다면 [Docker 자동 빌드 예제 저장소](https://github.com/docker/autobuilds-actions)를 참고하세요.

    `.github/workflows` 디렉터리 아래의 파일을 제외한 모든 파일은 예시용일 뿐입니다.

    저장소의 readme는 제공된 두 워크플로 중 하나를 사용해 자동 빌드에서 GitHub Actions로 마이그레이션하는 방법을 자세히 설명합니다.

    - `simple-build` 워크플로는 Docker 이미지를 빌드해 Docker Hub 저장소에 푸시합니다.
    - `full-autobuilds` 워크플로에는 빌드, 태그 지정, Docker Compose 테스트 실행, 선택적 bash 훅 파일 실행을 포함해 자동 빌드 실행에서 일반적으로 사용하는 모든 단계가 들어 있습니다.

    ### 마이그레이션 단계

    1. [예제 저장소 readme](https://github.com/docker/autobuilds-actions)의 안내에 따라 GitHub 저장소에 CI GitHub Action 워크플로를 구성합니다.

    2. 워크플로에는 각 단계가 하는 일과 변경해야 할 위치에 대한 주석이 들어 있습니다. 중요한 변경 사항은 다음과 같습니다.

        - `DOCKER_REPOSITORY_NAME` 환경 변수를 Docker Hub 저장소의 전체 이름으로 설정합니다.
        - 이미지 태그 지정 정책을 설정합니다.
        - 워크플로 트리거를 설정합니다.

        관련 문서의 링크는 readme와 워크플로 주석에 있습니다.

    3. GitHub Actions로 마이그레이션을 완료한 후 Docker Hub 저장소에서 빌드 구성을 삭제합니다.

        1. 저장소의 **Builds** 탭으로 이동합니다.

        2. **Configure automated builds**를 선택합니다.

        3. **Delete Build Configuration**을 선택합니다.

=== "Bitbucket Pipelines"

    소스 코드 저장소가 Bitbucket에 호스팅되어 있다면 [Docker 자동 빌드 Bitbucket 예제 저장소](https://bitbucket.org/docker-io/autobuilds-pipeline)를 참고하세요.

    `bitbucket-pipelines.yml` 파일을 제외한 모든 파일은 예시용일 뿐입니다.

    저장소의 readme는 제공된 예제 `bitbucket-pipelines.yml` 구성 파일을 사용해 자동 빌드에서 Bitbucket Pipelines로 마이그레이션하는 방법을 자세히 설명합니다.

    파이프라인 예제에는 별도의 파이프라인 세 개가 들어 있습니다.

    - `branches/main`: 특정 브랜치가 변경될 때 이미지를 빌드, 테스트, 푸시하는 방법을 보여 줍니다.
    - `tags/*`: 이미지에 Git 태그와 같은 태그를 지정하는 것을 포함해, 태그가 푸시될 때 이미지를 빌드, 테스트, 푸시하는 방법을 보여 줍니다.
    - `pull-requests/*`: 풀 리퀘스트에서 이미지를 푸시하지 않고 빌드하고 테스트하는 방법을 보여 줍니다.

    ### 마이그레이션 단계

    1. [예제 저장소 readme](https://bitbucket.org/docker-io/autobuilds-pipeline)의 안내에 따라 Bitbucket 저장소에 Bitbucket Pipeline을 구성합니다.

    2. 파이프라인 구성의 주석은 각 부분이 하는 일과 변경해야 할 위치를 설명합니다. 중요한 변경 사항은 다음과 같습니다.

        - `DOCKER_REPOSITORY_NAME` 환경 변수를 Docker Hub 저장소의 전체 이름으로 설정합니다.
        - 이미지 태그 지정 정책을 설정합니다(각 파이프라인에서 `DOCKER_TAG` 변수가 설정되는 위치를 참고하세요).
        - 브랜치, 태그, 풀 리퀘스트에 대한 파이프라인 트리거를 설정합니다.

        관련 문서의 링크는 readme와 워크플로 주석에 있습니다.

    3. Bitbucket Pipelines로 마이그레이션을 완료한 후 Docker Hub 저장소에서 빌드 구성을 삭제합니다.

        1. 저장소의 **Builds** 탭으로 이동합니다.

        2. **Configure automated builds**를 선택합니다.

        3. **Delete Build Configuration**을 선택합니다.
