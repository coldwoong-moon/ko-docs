<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/random-read-shared/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유 폴더의 큰 파일에서 임의 읽기 시간 측정하기

프로젝트 폴더의 데이터베이스, 검색 인덱스, 캐시는 큰 파일의 작은 부분들을 특정한 순서 없이 읽습니다. 이 점검은 엔진의 파일 공유를 통해 이를 측정합니다. `fio`를 사용하여 머신에서 공유한 1 GB 파일의 임의 위치에서 4 KB씩 25,000회 읽습니다.

시간 측정을 시작하기 전에 파일을 쓰므로 읽기만 측정됩니다. 결과는 머신에서 단일 `docker run` 명령을 실행하는 데 걸린 실제 경과 시간입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 설정

설치가 시간 측정에 포함되지 않도록 고정된 `fio`가 있는 이미지를 빌드합니다.

```console
$ mkdir -p ~/perfcheck/randread-shared && cd ~/perfcheck/randread-shared

$ printf 'FROM alpine:3.24.1\nRUN apk add --no-cache fio=~3.41\n' | docker build -t perfcheck/fio:3.41 -

$ docker run --rm perfcheck/fio:3.41 fio --version
fio-3.41
```

## 점검 실행하기

1. 빈 공유 폴더에 새로운 1 GB 파일을 씁니다. 이 단계는 시간을 측정하지 않습니다.

    ```console
    $ rm -rf shared && mkdir shared && cd shared
    $ docker run --rm -v "$PWD:/work" -w /work alpine:3.24.1 \
      sh -c 'dd if=/dev/zero of=test.img bs=1M count=1024 conv=fsync'
    ```

2. 시간을 측정할 명령을 실행합니다.

    ```console
    $ time docker run --rm -v "$PWD:/work" -w /work perfcheck/fio:3.41 \
      fio --name=randread --filename=test.img --rw=randread --bs=4k \
          --ioengine=psync --number_ios=25000 --invalidate=1
    ```

    경과 시간을 기록합니다.

3. 실행이 유효한지 확인합니다. `fio` 요약에서 `issued rwts:` 줄은
    `total=25000,0,0`으로 시작해야 합니다. 이는 읽기 25,000회, 쓰기 없음을 의미합니다.

4. 정리합니다.

    ```console
    $ cd ..
    $ rm -rf shared
    ```
