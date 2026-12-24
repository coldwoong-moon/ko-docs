<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/builds/advanced/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 빌드와 자동 테스트의 고급 옵션

!!! warning "Warning"

    Docker Hub 자동 빌드는 사용 중단된 기능입니다. 2027년 4월 1일에 완전히 폐기됩니다. 지원되는 CI/CD 워크플로로 옮기려면 [마이그레이션 안내](migrate.md)를 참고하세요.

!!! note "Note"

    자동 빌드를 사용하려면 Docker Pro, Team 또는 Business 구독이 필요합니다.

다음 옵션을 사용하면 자동 빌드와 자동 테스트 과정을 사용자 지정할 수 있습니다.

## 빌드와 테스트용 환경 변수

빌드 과정에서는 여러 유틸리티 환경 변수가 설정되며, 자동 빌드와 자동 테스트 중에, 그리고 훅을 실행하는 동안 사용할 수 있습니다.

!!! note "Note"

    이 환경 변수는 빌드와 테스트 과정에서만 사용할 수 있으며 서비스의 실행 환경에는 영향을 주지 않습니다.

* `SOURCE_BRANCH`: 현재 테스트 중인 브랜치 또는 태그의 이름입니다.
* `SOURCE_COMMIT`: 테스트 중인 커밋의 SHA1 해시입니다.
* `COMMIT_MSG`: 테스트하고 빌드 중인 커밋의 메시지입니다.
* `DOCKER_REPO`: 빌드 중인 Docker 저장소의 이름입니다.
* `DOCKERFILE_PATH`: 현재 빌드 중인 Dockerfile입니다.
* `DOCKER_TAG`: 빌드 중인 Docker 저장소 태그입니다.
* `IMAGE_NAME`: 빌드 중인 Docker 저장소의 이름과 태그입니다. (이 변수는 `DOCKER_REPO`:`DOCKER_TAG` 조합입니다.)

자동 테스트용 `docker-compose.test.yml` 파일에서 이 빌드 환경 변수를 사용하는 경우, 아래와 같이 `sut` 서비스의 환경에 선언합니다.

```yaml
services:
  sut:
    build: .
    command: run_tests.sh
    environment:
      - SOURCE_BRANCH
```

## build, test, push 명령 재정의하기

Docker Hub에서는 훅을 사용해 자동 빌드 및 테스트 과정의 `build`, `test`, `push` 명령을 재정의하고 사용자 지정할 수 있습니다. 예를 들어 빌드 훅을 사용해 빌드 과정에서만 사용하는 빌드 인수를 설정할 수 있습니다. 이 명령들 사이에 작업을 수행하는 [사용자 지정 빌드 단계 훅](#custom-build-phase-hooks)을 설정할 수도 있습니다.

!!! important "Important"

    이 훅은 주의해서 사용하세요. 이 훅 파일의 내용은 기본 `docker` 명령을 대체하므로, 훅에 비슷한 build, test, push 명령을 포함해야 합니다. 그렇지 않으면 자동 과정이 완료되지 않습니다.

이 단계를 재정의하려면 소스 코드 저장소에서 Dockerfile과 같은 디렉터리 수준에 `hooks`라는 폴더를 만듭니다. `hooks/build`, `hooks/test` 또는 `hooks/push`라는 파일을 만들고, `docker` 명령이나 (앞에 `#!/bin/bash`를 적절히 붙인) `bash` 명령처럼 빌더 프로세스가 실행할 수 있는 명령을 포함합니다.

이 훅은 [Ubuntu](https://releases.ubuntu.com/) 인스턴스에서 실행되며, 여기에는 Perl이나 Python 같은 인터프리터와 `git`이나 `curl` 같은 유틸리티가 포함되어 있습니다. 사용할 수 있는 인터프리터와 유틸리티의 전체 목록은 [Ubuntu 문서](https://ubuntu.com/)를 참고하세요.

## 사용자 지정 빌드 단계 훅

훅을 만들어 빌드 과정의 단계 사이에 사용자 지정 명령을 실행할 수 있습니다. 훅을 사용하면 자동 빌드와 자동 테스트 과정에 추가 지침을 제공할 수 있습니다.

소스 코드 저장소에서 Dockerfile과 같은 디렉터리 수준에 `hooks`라는 폴더를 만듭니다. 훅을 정의하는 파일을 그 폴더에 넣습니다. 앞에 `#!/bin/bash`를 적절히 붙이기만 하면 훅 파일에 `docker` 명령과 `bash` 명령을 모두 포함할 수 있습니다. 빌더는 각 단계의 전후에 파일의 명령을 실행합니다.

다음 훅을 사용할 수 있습니다.

* `hooks/post_checkout`
* `hooks/pre_build`
* `hooks/post_build`
* `hooks/pre_test`
* `hooks/post_test`
* `hooks/pre_push`(빌드 규칙이나 [자동 빌드](index.md)를 실행할 때만 사용됨)
* `hooks/post_push`(빌드 규칙이나 [자동 빌드](index.md)를 실행할 때만 사용됨)

### 빌드 훅 예

#### 변수를 설정하도록 "build" 단계 재정의하기

Docker Hub에서는 훅 파일이나 자동 빌드 인터페이스에서 빌드 환경 변수를 정의하고 훅에서 참조할 수 있습니다.

다음 예는 Docker Hub 빌드 설정을 사용해 정의한 변수의 값에 따라 `docker build` 인수로 변수 `CUSTOM`을 설정하는 빌드 훅을 정의합니다. `$DOCKERFILE_PATH`는 빌드하려는 Dockerfile의 이름을 제공하는 변수이고, `$IMAGE_NAME`은 빌드 중인 이미지의 이름입니다.

```console
$ docker build --build-arg CUSTOM=$VAR -f $DOCKERFILE_PATH -t $IMAGE_NAME .
```

!!! important "Important"

    `hooks/build` 파일은 빌더가 사용하는 기본 `docker build` 명령을 재정의하므로, 훅에 비슷한 빌드 명령을 포함해야 합니다. 그렇지 않으면 자동 빌드가 실패합니다.

Docker 빌드 시점 변수에 대해 자세히 알아보려면 [docker build 문서](https://docs.docker.com/reference/cli/docker/buildx/build/#build-arg)를 참고하세요.

#### 여러 저장소에 푸시하기

기본적으로 빌드 과정은 빌드 설정이 구성된 저장소에만 이미지를 푸시합니다. 같은 이미지를 여러 저장소에 푸시해야 한다면, `post_push` 훅을 설정해 태그를 추가하고 더 많은 저장소에 푸시할 수 있습니다.

```console
$ docker tag $IMAGE_NAME $DOCKER_REPO:$SOURCE_COMMIT
$ docker push $DOCKER_REPO:$SOURCE_COMMIT
```

## 소스 저장소 또는 브랜치 복제

Docker Hub는 소스 코드 저장소에서 브랜치를 가져올 때 얕은 복제를 수행하며, 지정된 브랜치의 끝만 복제합니다. 이 방식은 필요한 최소한의 코드만 가져오므로 저장소에서 전송해야 하는 데이터 양을 최소화하고 빌드 속도를 높이는 장점이 있습니다.

따라서 `post_push` 훅처럼 다른 브랜치에 의존하는 사용자 지정 작업을 수행해야 한다면, 다음 중 하나를 수행하지 않는 한 그 브랜치를 체크아웃할 수 없습니다.

* 다음과 같이 대상 브랜치의 얕은 체크아웃을 가져올 수 있습니다.

    ```console
    $ git fetch origin branch:mytargetbranch --depth 1
    ```

* fetch에 `--unshallow` 플래그를 사용해 복제본을 "얕지 않게" 만들 수도 있습니다. 이렇게 하면 전체 Git 이력을 가져옵니다(시간이 오래 걸리거나 많은 데이터를 옮길 수 있습니다).

    ```console
    $ git fetch --unshallow origin
    ```
