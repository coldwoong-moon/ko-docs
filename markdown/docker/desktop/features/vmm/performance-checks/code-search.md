<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/code-search/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유 저장소에서 첫 텍스트 검색 시간 측정하기

이 점검은 머신에서 공유한, 새로 만든 PostHog 체크아웃에서 고정 문자열을 찾는 `ripgrep` 검색 한 번을 측정합니다. 체크아웃에는 약 47,000개의 파일이 있으며 크기는 589 MB입니다. 검색 전에는 컨테이너를 통해 파일을 읽는 것이 없습니다.

결과는 컨테이너 안에서 측정한 단일 검색 명령의 소요 시간(밀리초)입니다. `ripgrep`은 자체적으로 스레드 수를 선택합니다. 엔진이 컨테이너에 제공하는 병렬성도 측정 대상의 일부입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 소스 가져오기

```console
$ mkdir -p ~/perfcheck/code-search && cd ~/perfcheck/code-search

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

2. 체크아웃을 공유한 컨테이너를 시작하고 `ripgrep`을 설치합니다.
    두 명령 모두 체크아웃을 읽지 않습니다.

    ```console
    $ docker run -d --rm --name perfcheck-code-search \
      -v "$PWD/fixture/repo:/work" -w /work \
      alpine:3.24.1 sleep infinity

    $ docker exec perfcheck-code-search apk add --no-cache ripgrep=~15.1.0 coreutils
    ```

3. 버전을 확인합니다. `ripgrep` 릴리스마다 검색 속도가
    다릅니다.

    ```console
    $ docker exec perfcheck-code-search sh -c 'rg --version | head -1'
    ripgrep 15.1.0
    ```

4. 시간을 측정할 명령을 실행합니다.

    ```console
    $ docker exec perfcheck-code-search sh -c '
      set -e
      start=$(date +%s%3N)
      rg --no-config --hidden --glob "!.git/**" --fixed-strings posthog . >/dev/null
      end=$(date +%s%3N)
      printf "search_ms=%s\n" "$((end - start))"
    '
    ```

    `search_ms`의 값이 결과입니다.

5. 실행이 유효한지 확인합니다. 시간을 측정하지 않고 같은 검색을 다시 실행하고
    출력을 예상 값과 비교합니다.

    ```console
    $ docker exec perfcheck-code-search sh -c '
      rg --no-config --hidden --glob "!.git/**" --fixed-strings posthog . > /tmp/search.out
      printf "lines=%s\n"  "$(wc -l < /tmp/search.out | tr -d " ")"
      printf "digest=%s\n" "$(sed "s/\r$//" /tmp/search.out | LC_ALL=C sort | sha256sum | cut -d " " -f 1)"
    '
    ```

    예상 출력은 다음과 같습니다.

    ```text
    lines=177556
    digest=7b8e6be6abc6421718afda2e33a16b59b137f300895b75a2cea42ce98a9de996
    ```

    다른 출력이 나오면 다른 파일 집합을 검색했거나 다른 `ripgrep` 버전을 사용한 것입니다. 이 경우 소요 시간은 비교할 수 없습니다.

6. 정리합니다.

    ```console
    $ docker rm -f perfcheck-code-search
    $ rm -rf fixture
    ```
