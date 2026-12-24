<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/git-status/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유 저장소에서 첫 git status 시간 측정하기

이 점검은 머신에서 공유한, 새로 만든 PostHog 체크아웃에 대해 컨테이너 안에서 실행하는 첫 번째 `git status`를 측정합니다. 체크아웃에는 약 47,000개의 파일이 있으며 크기는 589 MB입니다. 결과는 컨테이너 안에서 측정한 단일 `git status` 명령의 소요 시간(밀리초)입니다. 시간을 측정하는 명령 전에는 컨테이너를 통해 파일을 읽는 것이 없습니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 소스 가져오기

고정된 커밋을 한 번 다운로드합니다.

```console
$ mkdir -p ~/perfcheck/git-status && cd ~/perfcheck/git-status

$ git init --bare -q posthog-mirror.git
$ git -C posthog-mirror.git remote add origin https://github.com/PostHog/posthog.git
$ git -C posthog-mirror.git fetch -q --depth=1 origin 4fa8e10ae2e988fd64ce93c8408856100af16c4f
$ git -C posthog-mirror.git update-ref refs/heads/pinned FETCH_HEAD
```

커밋을 확인합니다.

```console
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

2. 잠시 기다린 다음 머신에서 Git 인덱스를 새로 고칩니다. 파일의 타임스탬프가
    인덱스와 같으면 Git이 파일 내용을 다시 읽으므로 점검의 측정 대상이
    달라집니다.

    ```console
    $ sleep 2
    $ (cd fixture/repo && git update-index --really-refresh)
    ```

3. 체크아웃을 공유한 컨테이너를 시작하고 Git을 설치합니다. 두 명령 모두
    체크아웃을 읽지 않습니다.

    ```console
    $ docker run -d --rm --name perfcheck-git-status \
      -v "$PWD/fixture/repo:/work" -w /work \
      alpine:3.24.1 sleep infinity

    $ docker exec perfcheck-git-status apk add --no-cache git=~2.54.0 coreutils
    ```

4. Git 버전이 다르면 수행하는 작업량도 다르므로 고정된 버전인지
    확인합니다.

    ```console
    $ docker exec perfcheck-git-status git --version
    git version 2.54.0
    ```

5. 시간을 측정할 명령을 실행합니다. `-c` 옵션은 Git의 선택적 속도 향상 기능을 끄므로
    전역 Git 구성이 결과를 바꿀 수 없습니다.

    ```console
    $ docker exec perfcheck-git-status sh -c '
      set -e
      start=$(date +%s%3N)
      git -c safe.directory=/work \
          -c core.preloadindex=true \
          -c core.fsmonitor=false \
          -c core.untrackedCache=false \
          status --porcelain=v1 --untracked-files=all > /tmp/status.out
      end=$(date +%s%3N)
      printf "git_status_ms=%s\n" "$((end - start))"
      if [ -s /tmp/status.out ]; then echo "INVALID: the checkout is not clean"; fi
    '
    ```

    `git_status_ms`의 값이 결과입니다.

6. 실행이 유효한지 확인합니다. 명령은 오류 없이 종료되고 `INVALID` 줄을 출력하지
    않아야 합니다. 상태가 비어 있지 않으면 체크아웃이 수정되었거나, 파일 공유가 파일이
    변경되었다고 Git이 판단하게 하는 방식으로 파일 정보를 보고한다는 의미입니다. 이
    실행은 폐기하세요.

7. 정리합니다.

    ```console
    $ docker rm -f perfcheck-git-status
    $ rm -rf fixture
    ```

## 유효하지 않은 결과

- 같은 체크아웃에서 `git status`를 두 번 실행한 경우. 두 번째 실행은 워밍된
    인덱스를 사용하므로 다른 측정입니다.
- 머신의 Git 구성이 기본값이 아닌 경우. 예를 들어 전역 `core.autocrlf`, 파일 시스템
    모니터, clean 또는 smudge 필터가 설정된 경우입니다.
- 편집기나 파일 인덱서가 체크아웃을 연 경우.
