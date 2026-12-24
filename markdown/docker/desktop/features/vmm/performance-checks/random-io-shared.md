<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/random-io-shared/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유 폴더에서 임의 읽기와 쓰기 측정하기

소스 트리에서 작동하는 빌드나 테스트 실행은 여러 파일을 동시에 읽고 씁니다. 이 점검은 머신에서 공유한 폴더에 그러한 부하를 가합니다. `stress-ng`를 사용하여 두 워커가 각각 2 GB를 임의 위치에 쓰고 임의 위치에서 다시 읽는 작업을 5초 동안 수행합니다.

결과는 소요 시간이 아니라 속도입니다. `stress-ng`는 5초 동안 완료한 작업의 수를 셉니다. 높을수록 좋습니다. `bogo-ops-per-second-real-time` 값을 읽으세요.

Alpine 3.24가 설치하는 버전인 `stress-ng` 0.21.02를 사용하세요. 다른 버전은 같은 작업을 다르게 집계하므로 수치를 비교할 수 없습니다. `stress-ng`는 자체 5초만 측정하므로 컨테이너 안에 도구를 설치하는 것은 결과에 영향을 주지 않습니다.

점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

!!! note "Note"

    gRPC-FUSE 파일 공유를 사용하는 Docker Desktop에서는 이 점검이 실패합니다. 이 구현은 프로그램이 이미 삭제한 파일을 조회하는 것을 허용하지 않기 때문입니다. VirtioFS를 사용하세요.

## 점검 실행하기

1. 빈 공유 폴더에서 시작합니다.

    ```console
    $ mkdir -p ~/perfcheck/stress-shared && cd ~/perfcheck/stress-shared
    $ rm -rf shared && mkdir shared
    ```

2. 측정을 실행하고 속도를 출력합니다.

    ```console
    $ docker run --rm -v "$PWD/shared:/bench" -w /bench alpine:3.24.1 sh -c '
      apk add -q --no-cache stress-ng && stress-ng --hdd 2 --hdd-bytes 2G --hdd-opts wr-rnd,rd-rnd --timeout 5s --metrics-brief --yaml /tmp/metrics.yaml &&
      grep -E "stressor:|bogo-ops-per-second-real-time:" /tmp/metrics.yaml
    '
    ```

    출력은 다음과 같은 형태이며 수치는 각자 다릅니다.

    ```text
        - stressor: hdd
          bogo-ops-per-second-real-time: 64821.661549
    ```

3. 실행이 유효한지 확인합니다. 명령은 오류 없이 종료되고 `stressor: hdd` 줄을 정확히
    하나 출력해야 합니다.

4. 정리합니다.

    ```console
    $ rm -rf shared
    ```

## 유효하지 않은 결과

- 0.21.02가 아닌 `stress-ng`를 사용한 경우.
- gRPC-FUSE 파일 공유를 사용하는 Docker Desktop. 이 파일 공유는 프로그램이 삭제한 파일을 조회하는 것을 허용하지 않으므로 이 점검이 실패합니다. VirtioFS를 사용하세요.
