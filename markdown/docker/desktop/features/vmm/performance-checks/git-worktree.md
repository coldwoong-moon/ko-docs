<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/git-worktree/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유 폴더에서 git worktree add 시간 측정하기

`git worktree add`는 첫 번째 체크아웃 옆에 저장소의 두 번째 체크아웃을 만들며 수만 개의 파일을 씁니다. 이 점검은 저장소와 새 사본이 모두 머신에서 공유한 폴더에 있는 상태로 컨테이너 안에서 이 명령을 실행하므로, 모든 쓰기가 엔진의 파일 공유를 거칩니다.

저장소는 고정된 커밋의 PostHog이며 약 47,000개의 파일과 589 MB로 구성됩니다. 결과는 컨테이너 안에서 측정한 단일 `git worktree add` 명령의 소요 시간(밀리초)입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 소스 가져오기

```console
$ mkdir -p ~/perfcheck/worktree && cd ~/perfcheck/worktree

$ git init --bare -q posthog-mirror.git
$ git -C posthog-mirror.git remote add origin https://github.com/PostHog/posthog.git
$ git -C posthog-mirror.git fetch -q --depth=1 origin 4fa8e10ae2e988fd64ce93c8408856100af16c4f
$ git -C posthog-mirror.git update-ref refs/heads/pinned FETCH_HEAD

$ git -C posthog-mirror.git rev-parse refs/heads/pinned
4fa8e10ae2e988fd64ce93c8408856100af16c4f
```

## 점검 실행하기

1. 다른 것이 없는 빈 폴더에 새 체크아웃을 만듭니다. 이 단계는 시간을 측정하지 않습니다.
    `fixture/`에는 `repo/`만 있어야 합니다. 시간을 측정하는 명령이
    `posthog-worktree/`를 만듭니다.

    ```console
    $ rm -rf fixture && mkdir fixture
    $ git clone -q --no-local --no-checkout posthog-mirror.git fixture/repo
    $ git -C fixture/repo checkout -q --detach 4fa8e10ae2e988fd64ce93c8408856100af16c4f
    ```

2. `fixture` 폴더 전체를 컨테이너에 공유하고 Git을 설치합니다. 저장소와 대상 위치가
    모두 공유 경로에 있어야 합니다. 대상 위치가 컨테이너 자체 스토리지에 있으면 다른
    파일 시스템을 측정하게 됩니다.

    ```console
    $ docker run -d --rm --name perfcheck-worktree \
      -v "$PWD/fixture:/fixture" -w /fixture/repo \
      alpine:3.24.1 sleep infinity

    $ docker exec perfcheck-worktree apk add --no-cache git=~2.54.0 coreutils

    $ docker exec perfcheck-worktree git --version
    git version 2.54.0
    ```

3. 컨테이너에서 명령을 실행하는 헬퍼를 정의합니다. 루트리스가 아닌 Linux 엔진에서는
    헬퍼가 현재 사용자로 명령을 실행하므로 다음 단계에서 만드는 파일이 사용자의 소유로
    유지됩니다. Mac, Windows, 루트리스 Linux 엔진에서는 명령을 그대로
    실행합니다.

    ```bash
    in_container() {
      if [ "$(uname -s)" = Linux ] &&
         ! docker info --format '{{.SecurityOptions}}' | grep -q name=rootless; then
        docker exec --user "$(id -u):$(id -g)" --env HOME=/tmp perfcheck-worktree "$@"
      else
        docker exec perfcheck-worktree "$@"
      fi
    }
    ```

4. 시간을 측정할 명령을 실행합니다. `--detach` 플래그는 브랜치 처리를 측정에서
    제외하므로 파일 쓰기가 시간 측정 대상 작업이 됩니다.

    ```console
    $ in_container sh -c '
      set -e
      start=$(date +%s%3N)
      git -c safe.directory=/fixture/repo -C /fixture/repo \
          worktree add --quiet --detach /fixture/posthog-worktree \
          4fa8e10ae2e988fd64ce93c8408856100af16c4f
      end=$(date +%s%3N)
      printf "worktree_add_ms=%s\n" "$((end - start))"
    '
    ```

    `worktree_add_ms`의 값이 결과입니다.

5. 실행이 유효한지 확인합니다. 이 단계는 시간을 측정하지 않습니다. 새 사본은 고정된
    커밋에 있고 깨끗한 상태여야 합니다.

    ```console
    $ in_container sh -c '
      git -c safe.directory=/fixture/posthog-worktree -C /fixture/posthog-worktree rev-parse HEAD
      git -c safe.directory=/fixture/posthog-worktree -C /fixture/posthog-worktree \
          status --porcelain=v1 --untracked-files=all | head
    '
    ```

    첫 번째 명령은 `4fa8e10ae2e988fd64ce93c8408856100af16c4f`를 출력해야 합니다. 두 번째 명령은 아무것도 출력하지 않아야 합니다.

6. 정리합니다.

    ```console
    $ docker rm -f perfcheck-worktree
    $ rm -rf fixture
    ```
