<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/random-io-container/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 스토리지에서 임의 읽기와 쓰기 측정하기

이 점검은 [공유 폴더에서의 임의 읽기와 쓰기](random-io-shared.md)와 같은 부하를 컨테이너 자체 스토리지에 가합니다. 두 워커가 각각 2 GB를 임의 위치에 쓰고 임의 위치에서 다시 읽는 작업을 5초 동안 수행합니다. 이는 컨테이너의 애플리케이션이 로그, 임시 파일, 데이터를 쓰면서 동시에 읽는 상황을 나타냅니다.

결과는 `stress-ng`가 보고하는 속도입니다. 높을수록 좋습니다. `bogo-ops-per-second-real-time` 값을 읽으세요.

Alpine 3.24가 설치하는 버전인 `stress-ng` 0.21.02를 사용하세요. 다른 버전은 같은 작업을 다르게 집계하므로 수치를 비교할 수 없습니다.

점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 점검 실행하기

1. 측정을 실행하고 속도를 출력합니다.

    ```console
    $ docker run --rm -w /bench alpine:3.24.1 sh -c '
      apk add -q --no-cache stress-ng && stress-ng --hdd 2 --hdd-bytes 2G --hdd-opts wr-rnd,rd-rnd --timeout 5s --metrics-brief --yaml /tmp/metrics.yaml &&
      grep -E "stressor:|bogo-ops-per-second-real-time:" /tmp/metrics.yaml
    '
    ```

    출력은 다음과 같은 형태이며 수치는 각자 다릅니다.

    ```text
        - stressor: hdd
          bogo-ops-per-second-real-time: 64821.661549
    ```

2. 실행이 유효한지 확인합니다. 명령은 오류 없이 종료되고 `stressor: hdd` 줄을 정확히
    하나 출력해야 합니다. 정리할 것은 없습니다.
