<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/build-copy-source/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대규모 소스 트리를 복사하는 이미지 빌드 시간 측정하기

대부분의 `docker build` 실행은 소스 디렉터리를 빌더로 보내 이미지에 복사하는 것으로 시작합니다. 이 점검은 그 단계만 측정합니다. 컴파일러도 패키지 다운로드도 없이 전체 내용이 589 MB의 소스 트리뿐인 이미지를 사용합니다.

결과는 빈 빌드 캐시에서 시작하여 머신에서 단일 `docker build` 명령을 실행하는 데 걸린 실제 경과 시간(wall-clock time)입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

!!! warning "Warning"

    3단계에서는 로컬 빌드 캐시 전체를 삭제하는 `docker buildx prune --all --force`를 실행합니다. 이후 머신에서 수행하는 모든 빌드는 처음부터 다시 시작합니다. 해당 캐시가 필요한 머신에서는 이 점검을 실행하지 마세요.

## 소스 가져오기

```console
$ mkdir -p ~/perfcheck/copy-build && cd ~/perfcheck/copy-build

$ git init --bare -q posthog-mirror.git
$ git -C posthog-mirror.git remote add origin https://github.com/PostHog/posthog.git
$ git -C posthog-mirror.git fetch -q --depth=1 origin 4fa8e10ae2e988fd64ce93c8408856100af16c4f
$ git -C posthog-mirror.git update-ref refs/heads/pinned FETCH_HEAD

$ git -C posthog-mirror.git rev-parse refs/heads/pinned
4fa8e10ae2e988fd64ce93c8408856100af16c4f
```

## 점검 실행하기

1. 새 체크아웃을 만듭니다. 이 단계는 시간을 측정하지 않습니다.

    ```console
    $ rm -rf fixture && mkdir fixture
    $ git clone -q --no-local --no-checkout posthog-mirror.git fixture/repo
    $ git -C fixture/repo checkout -q --detach 4fa8e10ae2e988fd64ce93c8408856100af16c4f
    ```

2. 체크아웃에 빌드 파일을 작성합니다. `FROM scratch`는 이미지에 가져올 베이스
    레이어가 없음을 의미하므로 빌드는 네트워크를 사용하지 않습니다. `.dockerignore`
    파일은 Git의 데이터를 빌드 컨텍스트에서 제외합니다.

    ```console
    $ cd fixture/repo
    $ printf 'FROM scratch\nCOPY . /src\n' > Dockerfile.copy
    $ printf '.git\nDockerfile.copy\n.dockerignore\n' > .dockerignore
    ```

3. 이전 이미지를 제거하고 빌드 캐시를 비웁니다. 이 단계는 시간을 측정하지 않습니다.
    처음 실행할 때는 이미지 제거 시 `No such image`가 보고됩니다. 이는 예상된
    동작입니다.

    ```console
    $ docker image rm --force perfcheck/posthog-copy:current
    $ docker buildx prune --all --force
    ```

4. 시간을 측정할 명령을 실행합니다.

    ```console
    $ time docker build --pull=false --progress=plain \
      -f Dockerfile.copy -t perfcheck/posthog-copy:current .
    ```

    경과 시간을 기록합니다.

5. 실행이 유효한지 확인합니다. 이미지가 존재해야 합니다.

    ```console
    $ docker image inspect --format '{{.Id}}' perfcheck/posthog-copy:current
    ```

6. 정리합니다. 589 MB 이미지가 디스크에 부담을 주어 이후 측정에 영향을 미치지
    않도록 제거합니다.

    ```console
    $ docker image rm --force perfcheck/posthog-copy:current
    $ cd ../..
    $ rm -rf fixture
    ```

결과와 함께 엔진이 containerd 이미지 스토어를 사용하는지 여부를 보고하세요.
두 이미지 스토어는 이미지를 쓰는 방식이 달라 이 점검에 영향을 줍니다.
