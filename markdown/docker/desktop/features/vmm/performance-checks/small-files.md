<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/small-files/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유 폴더에서 많은 작은 파일 작업 시간 측정하기

프로젝트 폴더에서 의존성을 설치하거나, 아카이브를 풀거나, 코드 생성기를 실행하면 엔진의 파일 공유를 통해 많은 작은 파일이 생성되고, 확인되고, 읽히고, 제거됩니다. 이 점검은 머신에서 공유한 폴더에서 같은 작업을 네 단계로 수행합니다.

1. 한 줄짜리 파일 10,000개를 만듭니다.
2. 각 파일의 크기를 조회합니다.
3. 모든 파일을 읽습니다.
4. 모든 파일을 삭제합니다.

각 단계는 `-v "$PWD:/bind"`로 폴더를 공유한, 수명이 짧은 자체 컨테이너에서 실행됩니다. 결과는 컨테이너 시작을 포함하여 머신에서 네 개의 `docker run` 명령을 모두 실행하는 데 걸린 실제 경과 시간입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 설정

다운로드가 시간 측정에 포함되지 않도록 이미지를 풀합니다.

```console
$ mkdir -p ~/perfcheck/small-files && cd ~/perfcheck/small-files

$ docker pull alpine:3.24.1
```

## 점검 실행하기

1. 빈 공유 폴더에서 시작합니다. 이 단계는 시간을 측정하지 않습니다.

    ```console
    $ rm -rf shared && mkdir shared && cd shared
    ```

2. 시간을 측정할 명령을 실행합니다.

    ```console
    $ time (
      docker run --rm -v "$PWD:/bind" alpine:3.24.1 sh -c 'cd /bind && i=1; while [ $i -le 10000 ]; do echo $i > f$i; i=$((i+1)); done' &&
      docker run --rm -v "$PWD:/bind" alpine:3.24.1 sh -c 'find /bind -type f -exec stat -c "%s" {} + > /dev/null' &&
      docker run --rm -v "$PWD:/bind" alpine:3.24.1 sh -c 'find /bind -type f -exec cat {} + > /dev/null' &&
      docker run --rm -v "$PWD:/bind" alpine:3.24.1 sh -c 'find /bind -type f -delete'
    )
    ```

    경과 시간을 기록합니다.

3. 실행이 유효한지 확인합니다. 시간을 측정한 블록은 오류 없이 끝나야 하며, 마지막
    단계에서 모든 파일이 제거되었어야 합니다.

    ```console
    $ ls -A | wc -l
    0
    ```

4. 정리합니다.

    ```console
    $ cd ..
    $ rm -rf shared
    ```
