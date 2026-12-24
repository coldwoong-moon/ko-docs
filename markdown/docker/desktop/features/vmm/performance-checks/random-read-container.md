<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/random-read-container/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너의 큰 파일에서 임의 읽기 시간 측정하기

이 점검은 [공유 폴더에서의 임의 읽기](random-read-shared.md)와 같은 임의 읽기를 컨테이너 자체 스토리지에서 수행합니다. 이는 컨테이너 안에 데이터를 보관하는 데이터베이스나 캐시를 나타냅니다. `fio`가 1 GB 파일을 쓴 다음 임의 위치에서 4 KB씩 25,000회 읽습니다.

공개된 수치와 마찬가지로 파일을 쓰는 것도 시간을 측정하는 명령의 일부입니다. 결과는 머신에서 단일 `docker run` 명령을 실행하는 데 걸린 실제 경과 시간입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 설정

```console
$ mkdir -p ~/perfcheck/randread-container && cd ~/perfcheck/randread-container

$ printf 'FROM alpine:3.24.1\nRUN apk add --no-cache fio=~3.41\n' | docker build -t perfcheck/fio:3.41 -

$ docker run --rm perfcheck/fio:3.41 fio --version
fio-3.41
```

## 점검 실행하기

1. 시간을 측정할 명령을 실행합니다.

    ```console
    $ time docker run --rm perfcheck/fio:3.41 \
      fio --name=randread --filename=/tmp/test.img --rw=randread --bs=4k \
          --ioengine=psync --number_ios=25000 --size=1G --invalidate=1
    ```

    경과 시간을 기록합니다.

2. 실행이 유효한지 확인합니다. `issued rwts:` 줄은 `total=25000,0,0`으로 시작해야
    합니다. Docker는 종료 시 컨테이너와 그 파일을 제거하므로 정리할 것은
    없습니다.
