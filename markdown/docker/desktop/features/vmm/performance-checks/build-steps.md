<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/build-steps/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 빌드의 단계별 비용 측정하기

Dockerfile의 각 명령어를 처리할 때마다 빌더는 컨테이너를 시작하고, 명령을 실행하고, 결과를 레이어로 저장합니다. 이 점검은 두 빌드의 시간을 측정한 뒤 빼는 방식으로 명령어당 고정 비용을 측정합니다.

```text
(20-step build - one-line build) / 20
```

첫 번째 빌드는 단일 `FROM` 줄입니다. 그 소요 시간은 빌더를 시작하고, 베이스 이미지를 준비하고, 이미지를 쓰는 고정 비용입니다. 두 번째 빌드는 각각 아주 작은 파일을 쓰는 명령어 20개를 추가합니다. 두 번째 소요 시간에서 첫 번째 소요 시간을 빼고 20으로 나누면 고정 비용이 제거됩니다.

두 빌드 모두 빈 빌드 캐시에서 시작합니다. 각 소요 시간은 머신에서 `docker build` 명령을 실행하는 데 걸린 실제 경과 시간입니다. 빌드 한 쌍마다 하나의 결과가 나옵니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

!!! warning "Warning"

    이 점검은 로컬 빌드 캐시 전체를 삭제하는 `docker buildx prune --all --force`를 실행합니다. 해당 캐시가 필요한 머신에서는 실행하지 마세요.

## 설정

```console
$ mkdir -p ~/perfcheck/twenty-steps && cd ~/perfcheck/twenty-steps

$ printf 'FROM alpine:3.24\n' > Dockerfile.baseline

$ printf 'FROM alpine:3.24\n' > Dockerfile.twentysteps
$ i=1
$ while [ "$i" -le 20 ]; do
  printf 'RUN mkdir -p /steps && printf "%02d" > /steps/%02d\n' "$i" "$i" >> Dockerfile.twentysteps
  i=$((i + 1))
done

$ printf 'Dockerfile.baseline\nDockerfile.twentysteps\n.dockerignore\n' > .dockerignore

$ docker pull alpine:3.24
```

베이스 이미지를 미리 풀하면 시간을 측정하는 두 빌드에서 다운로드가 제외됩니다. 실행하는 동안 이 디렉터리에 머무르세요.

`Dockerfile.twentysteps`에 `RUN` 줄이 정확히 20개 있는지 확인합니다.

```console
$ grep -c '^RUN ' Dockerfile.twentysteps
20
```

## 점검 실행하기

1. 이전 이미지를 제거하고 빌드 캐시를 비웁니다. 이 단계는 시간을 측정하지 않습니다.
    처음 실행할 때는 제거 시 `No such image`가 보고됩니다. 이는 예상된 동작입니다.

    ```console
    $ docker image rm --force perfcheck/twenty-baseline:current perfcheck/twenty-steps:current
    $ docker buildx prune --all --force
    ```

2. 한 줄짜리 빌드의 시간을 측정합니다.

    ```console
    $ time docker build --pull=false --progress=plain \
      -f Dockerfile.baseline -t perfcheck/twenty-baseline:current .
    ```

3. 두 번째 빌드도 아무것도 없는 상태에서 시작하도록 해당 이미지를 제거하고 빌드
    캐시를 다시 비웁니다. 이 단계는 시간을 측정하지 않습니다.

    ```console
    $ docker image rm --force perfcheck/twenty-baseline:current
    $ docker buildx prune --all --force
    ```

4. 20단계 빌드의 시간을 측정합니다.

    ```console
    $ time docker build --pull=false --progress=plain \
      -f Dockerfile.twentysteps -t perfcheck/twenty-steps:current .
    ```

5. 실행이 유효한지 확인한 다음 정리합니다.

    ```console
    $ docker image inspect --format '{{.Id}}' perfcheck/twenty-steps:current
    $ docker image rm --force perfcheck/twenty-steps:current
    ```

6. 결과를 밀리초 단위로 계산합니다.

    ```text
    (step 4 duration - step 2 duration) / 20
    ```

    결과가 음수이면 무언가 잘못된 것이며, 대개 시간을 측정하는 빌드 중에 베이스 이미지가 다운로드된 경우입니다.

빌드 한 쌍마다 결과를 한 번씩 계산하세요. 여러 빌드의 평균을 낸 다음 한 번만 나누지 마세요.
