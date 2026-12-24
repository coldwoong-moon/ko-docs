<!-- 원문: https://docs.docker.com/build-cloud/optimization/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 빌드에 맞게 최적화하기

Docker Build Cloud는 빌드를 호출한 컴퓨터가 아니라 원격에서 빌드를 실행합니다. 따라서 클라이언트와 빌더 사이의 파일 전송이 네트워크를 통해 이루어집니다.

네트워크를 통한 파일 전송은 로컬 전송보다 지연 시간이 길고 대역폭이 낮습니다. Docker Build Cloud에는 이를 완화하는 여러 기능이 있습니다.

- 빌드 캐시에 연결된 스토리지 볼륨을 사용하므로 캐시를 매우 빠르게 읽고 쓸 수 있습니다.
- 빌드 결과를 클라이언트로 다시 로드할 때 이전 빌드와 비교하여 변경된 레이어만 풀합니다.

이러한 최적화에도 불구하고, 프로젝트가 크거나 네트워크 연결이 느리면 원격 빌드에서 컨텍스트 전송과 이미지 로드가 느릴 수 있습니다. 전송이 더 효율적으로 이루어지도록 빌드를 최적화하는 몇 가지 방법은 다음과 같습니다.

- [Dockerignore 파일](#dockerignore-files)
- [슬림 기본 이미지](#slim-base-images)
- [다단계 빌드](#multi-stage-builds)
- [빌드 중에 원격 파일 가져오기](#fetch-remote-files-in-build)
- [멀티스레드 도구](#multi-threaded-tools)

빌드를 최적화하는 방법에 대한 자세한 내용은 [빌드 모범 사례](../build/building/best-practices.md)를 참고하세요.

### Dockerignore 파일

[`.dockerignore` 파일](../build/concepts/context.md#dockerignore-files)을 사용하면 빌드 컨텍스트에 포함하지 않을 로컬 파일을 명시할 수 있습니다. ignore 파일에 지정한 glob 패턴에 해당하는 파일은 원격 빌더로 전송되지 않습니다.

`.dockerignore` 파일에 추가할 만한 항목의 예는 다음과 같습니다.

- `.git`: 빌드 컨텍스트에서 버전 관리 기록을 보내지 않습니다. 이 경우 빌드 단계에서 `git rev-parse`와 같은 Git 명령을 실행할 수 없게 됩니다.
- 바이너리와 같은 빌드 아티팩트가 있는 디렉터리. 개발 중에 로컬에서 생성된 빌드 아티팩트.
- `node_modules`와 같은 패키지 관리자용 벤더 디렉터리.

일반적으로 `.dockerignore` 파일의 내용은 `.gitignore`의 내용과 비슷해야 합니다.

### 슬림 기본 이미지

Dockerfile의 `FROM` 명령에 더 작은 이미지를 선택하면 최종 이미지의 크기를 줄이는 데 도움이 됩니다. [Alpine 이미지](https://hub.docker.com/_/alpine)는 Linux 컨테이너에 기대하는 모든 OS 유틸리티를 제공하는 최소 Docker 이미지의 좋은 예입니다.

아무것도 들어 있지 않은 [특별한 `scratch` 이미지](https://hub.docker.com/_/scratch)도 있습니다. 예를 들어 정적으로 링크된 바이너리의 이미지를 만들 때 유용합니다.

### 다단계 빌드

[다단계 빌드](../build/building/multi-stage.md)를 사용하면 스테이지를 병렬로 실행할 수 있으므로 빌드가 더 빨라질 수 있습니다. 최종 결과물의 크기도 줄일 수 있습니다. 최종 런타임 스테이지가 가능한 한 가장 작은 기본 이미지를 사용하고 프로그램 실행에 필요한 자원만 포함하도록 Dockerfile을 작성하세요.

Dockerfile `COPY --from` 명령을 사용하여 [다른 이미지나 스테이지에서 자원을 복사](../build/building/multi-stage.md#name-your-build-stages)할 수도 있습니다. 이 기법을 사용하면 최종 스테이지의 레이어 수와 레이어 크기를 줄일 수 있습니다.

### 빌드 중에 원격 파일 가져오기

가능하면 파일을 빌드 컨텍스트에 포함하지 말고 빌드 중에 원격 위치에서 가져와야 합니다. Docker Build Cloud 서버에서 직접 파일을 다운로드하는 편이 빌드 컨텍스트와 함께 파일을 전송하는 것보다 빠를 가능성이 높으므로 더 좋습니다.

[Dockerfile `ADD` 명령](../reference/dockerfile.md#add)을 사용하거나, `RUN` 명령에서 `wget`과 `rsync` 같은 도구를 사용하여 빌드 중에 원격 파일을 가져올 수 있습니다.

### 멀티스레드 도구

빌드 명령에서 사용하는 일부 도구는 기본적으로 여러 코어를 활용하지 않을 수 있습니다. 한 예로 `make`는 `make --jobs=<n>` 옵션을 지정하지 않는 한 기본적으로 단일 스레드를 사용합니다. 이러한 도구가 포함된 빌드 단계에서는 병렬화로 실행을 최적화할 수 있는지 확인해 보세요.
