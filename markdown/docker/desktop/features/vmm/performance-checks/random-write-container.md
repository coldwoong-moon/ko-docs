<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/random-write-container/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너의 큰 파일에 임의 쓰기 시간 측정하기

컨테이너 안의 데이터베이스나 캐시는 파일의 작은 부분들을 특정한 순서 없이 갱신합니다. 이 점검은 `fio`를 사용하여 컨테이너 자체 스토리지에 있는 512 MB 파일의 임의 위치에 4 KB씩 25,000회 씁니다. 쓰기는 한 번에 하나씩 디스크에 강제로 기록되지 않으며, 이는 대부분의 애플리케이션이 쓰는 방식과 일치합니다.

결과는 `fio`가 파일을 만드는 데 걸리는 시간을 포함하여, 머신에서 단일 `docker run` 명령을 실행하는 데 걸린 실제 경과 시간입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 설정

```console
$ mkdir -p ~/perfcheck/randwrite-container && cd ~/perfcheck/randwrite-container

$ printf 'FROM alpine:3.24.1\nRUN apk add --no-cache fio=~3.41\n' | docker build -t perfcheck/fio:3.41 -

$ docker run --rm perfcheck/fio:3.41 fio --version
fio-3.41
```

## 점검 실행하기

1. 시간을 측정할 명령을 실행합니다.

    ```console
    $ time docker run --rm perfcheck/fio:3.41 \
      fio --name=randwrite --filename=/tmp/test.img --rw=randwrite --bs=4k \
          --ioengine=psync --number_ios=25000 --size=512M --invalidate=1
    ```

    경과 시간을 기록합니다.

2. 실행이 유효한지 확인합니다. `issued rwts:` 줄은 `total=0,25000,0`으로 시작해야
    합니다. 이는 읽기 없음, 쓰기 25,000회를 의미합니다. Docker는 종료 시 컨테이너와 그
    파일을 제거하므로 정리할 것은 없습니다.
