<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 성능 점검

Docker가 공개한 성능 결과의 모든 수치는 직접 실행할 수 있는 명령에서 나온 것입니다. 대부분의 수치는 명령의 소요 시간입니다. 두 가지는 테스트 도구가 보고하는 속도입니다. 이 페이지들에서는 각 명령을 실행하고 터미널에서 같은 수치를 읽는 방법을 보여 줍니다.

각 점검은 정확한 버전으로 고정된 공개 저장소나 공개 이미지를 사용하므로 공개된 수치와 같은 작업의 시간을 측정하게 됩니다. 각 페이지는 독립적입니다. 확인하려는 수치를 골라 해당 페이지를 따르세요.

## 점검 목록

| 점검 | 결과 |
| ----- | ------ |
| [공유 저장소에서의 첫 `git status`](git-status.md) | 밀리초, 컨테이너 안에서 측정 |
| [공유 저장소에서의 첫 텍스트 검색](code-search.md) | 밀리초, 컨테이너 안에서 측정 |
| [공유 폴더에서의 `git worktree add`](git-worktree.md) | 밀리초, 컨테이너 안에서 측정 |
| [큰 `COPY`가 있는 이미지 빌드](build-copy-source.md) | 빌드 시간 |
| [20단계 이미지 빌드](build-steps.md) | 단계당 밀리초 |
| [이미지 빌드에서의 Rust 컴파일](build-rust.md) | 빌드 시간 |
| [다중 서비스 Compose 시작](compose-startup.md) | 요청이 성공할 때까지의 시간 |
| [Kubernetes 설치](kubernetes-startup.md) | 결제가 성공할 때까지의 시간 |
| [공유 폴더의 작은 파일](small-files.md) | 컨테이너 네 개의 시간 |
| [공유 폴더에서의 임의 읽기와 쓰기](random-io-shared.md) | 초당 작업 수 |
| [공유 폴더의 큰 파일에서 임의 읽기](random-read-shared.md) | 읽기 25,000회의 시간 |
| [컨테이너의 큰 파일에서 임의 읽기](random-read-container.md) | 읽기 25,000회의 시간 |
| [컨테이너의 큰 파일에 임의 쓰기](random-write-container.md) | 쓰기 25,000회의 시간 |
| [컨테이너 스토리지에서의 임의 읽기와 쓰기](random-io-container.md) | 초당 작업 수 |

## 사전 요구 사항

모든 점검에는 다음이 필요합니다.

- `docker` 명령이 작동하는, 측정하려는 엔진
- `bash` 또는 `zsh`. 시간 측정은 셸의 `time` 키워드에 의존합니다. Windows에서는 Git
    Bash를 사용하거나 모든 것을 WSL에서 실행하세요. 한 세트의 실행에서 두 환경을 섞지
    마세요.
- Git v2.20 이상
- 점검에 따라 2-15 GB의 여유 디스크 공간
- 점검당 10-60분. 대부분은 이미지와 소스 코드의 첫 다운로드에 걸리는 시간입니다.

두 가지 점검에는 추가로 필요한 것이 있습니다.

- [Compose 시작](compose-startup.md)에는 Docker Compose 2.24.4 이상과 `curl`이
    필요합니다. 이미지를 위한 약 12 GB의 공간도 필요합니다.
- [Kubernetes 설치](kubernetes-startup.md)에는 Docker Desktop의 Kubernetes처럼 측정하려는
    엔진이 제공하는 단일 노드 로컬 클러스터가 필요하며, `kubectl`이 이를 가리켜야
    합니다. `helm`, `curl`, `jq`도 필요합니다.

엔진이 공유할 수 있는 폴더에서 작업하세요. Docker Desktop에서는 **Settings** > **Resources** > **File sharing**에 나열된, 홈 디렉터리 안의 경로입니다. Mac에서는 보통 `/tmp`가 공유되지 않습니다. 이 안내에서는 `~/perfcheck`를 사용하며 점검마다 하위 폴더를 하나씩 둡니다.

신뢰할 수 있는 결과를 얻으려면 다음과 같이 하세요.

- 빌드, IDE 인덱싱, 백업, 바이러스 백신 검사를 종료합니다.
- 노트북은 전원에 연결합니다.
- 한 번에 하나의 점검만 실행합니다.

### 환경 기록하기

소요 시간은 측정에 사용한 머신과 설정이 함께 있어야만 의미가 있습니다. 시작하기 전에 다음 명령의 출력을 저장하세요.

```console
$ docker version
$ docker info
$ uname -a
```

Docker Desktop에서는 다음 설정도 기록하세요.

- 가상 머신의 CPU 및 메모리 제한
- Apple Virtualization, Docker VMM, WSL 2, Hyper-V와 같은 가상화
    백엔드
- VirtioFS, gRPC-FUSE, osxfs와 같은 파일 공유 구현
- containerd 이미지 스토어가 켜져 있는지 여부
- Rosetta 또는 기타 에뮬레이션이 켜져 있는지 여부

이 중 하나만 달라도 결과가 두 배 넘게 달라질 수 있습니다.

## 소요 시간 측정 방법

점검은 두 가지 방법 중 하나를 사용하며, 각 페이지에 어떤 방법인지 나와 있습니다.

### 머신에서 측정하기

셸의 `time` 키워드가 명령을 측정합니다.

```console
$ time docker build ...
real    0m22.964s
user    0m1.760s
sys     0m0.929s
```

기록할 값은 경과 시간입니다. bash에서는 `real`입니다. zsh에서는 같은 명령이 `22.964 total`로 끝나는 한 줄을 출력하며, 경과 시간은 `total` 앞의 숫자입니다.

### 컨테이너 안에서 측정하기

실행 중인 컨테이너에서 명령의 시간을 측정하는 점검은 같은 컨테이너 안에서 명령 전후에 시계를 읽습니다.

```console
$ docker exec some-container sh -c '
  start=$(date +%s%3N)
  ...the command...
  end=$(date +%s%3N)
  printf "ms=%s\n" "$((end - start))"
'
```

이렇게 하면 컨테이너 시작과 `docker exec`의 오버헤드가 소요 시간에서 제외됩니다. Alpine에 내장된 `date`는 초의 소수점 이하를 출력할 수 없으므로, 이 점검들은 시간 측정을 시작하기 전에 GNU coreutils를 설치합니다.

### 속도

두 가지 점검은 소요 시간 대신 속도를 보고합니다. `stress-ng`는 5초 동안 실행되며 초당 작업 수를 보고합니다. 높을수록 좋습니다.

## 점검 반복하기

결과가 예상 밖이라면 점검을 두세 번 실행하고 중간 결과를 비교하세요.
세션의 첫 번째 실행이 가장 느린 경우가 많습니다.

점검을 반복하려면 다음과 같이 합니다.

- 소스나 폴더의 새 사본에서 시작하세요. 이 점검들은 어떤 작업을 처음 수행하는 것을
    측정합니다. 같은 파일에서 다시 실행하면 워밍된 캐시를 측정하게 됩니다. 삭제할
    항목은 각 페이지에 나와 있습니다.
- 실행 사이에 엔진의 파일 캐시를 비우세요.

    ```console
    $ docker run --rm --privileged alpine:3.24 sh -c 'sync && echo 3 > /proc/sys/vm/drop_caches'
    ```

    이 명령은 컴퓨터가 아니라 작업이 이루어지는 엔진의 가상 머신에 있는 캐시를 비웁니다. 엔진이 `--privileged`를 거부하면 이 단계를 건너뛰세요.

## 결과 해석하기

소요 시간은 하드웨어, 엔진, 설정에 따라 달라지므로 공개된 값과 다릅니다. 한 머신에서 두 엔진이나 두 설정을 측정하면 그 차이가 공개된 차이와 일치해야 합니다.

- 약 20% 미만의 차이는 노이즈로 취급하세요. 내부 테스트에서 한 점검은 데몬과 파일 캐시가 안정되면서 20분 동안 235 ms에서 180 ms로 변했습니다.
- 소요 시간의 표준 편차가 평균의 약 15%를 넘으면 머신에서 무언가가 간섭하고 있는
    것입니다. 해당 실행은 폐기하세요.
