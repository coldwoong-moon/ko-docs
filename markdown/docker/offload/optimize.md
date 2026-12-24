<!-- 원문: https://docs.docker.com/offload/optimize/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload 사용 최적화하기

Docker Offload는 명령을 실행하는 컴퓨터가 아니라 원격에서 컨테이너를 빌드하고 실행합니다. 따라서 파일을 로컬 시스템에서 네트워크를 통해 클라우드로 전송해야 합니다.

네트워크를 통한 파일 전송은 로컬 전송에 비해 지연 시간이 길고 대역폭이 낮습니다.

최적화하더라도 프로젝트가 크거나 네트워크 연결이 느리면 전송 시간이 길어질 수 있습니다. Docker Offload에 맞게 설정을 최적화하는 몇 가지 방법은 다음과 같습니다.

- [`.dockerignore` 파일 사용하기](#dockerignore-files)
- [슬림 기본 이미지 선택하기](#slim-base-images)
- [다단계 빌드 사용하기](#multi-stage-builds)
- [빌드 중에 원격 파일 가져오기](#fetch-remote-files-in-build)
- [멀티스레드 도구 활용하기](#multi-threaded-tools)

일반적인 Dockerfile 팁은 [빌드 모범 사례](../build/building/best-practices.md)를 참고하세요.

## dockerignore 파일

[`.dockerignore` 파일](../build/concepts/context.md#dockerignore-files)을 사용하면 빌드 컨텍스트에 포함하지 *않을* 로컬 파일을 지정할 수 있습니다. 이 패턴으로 제외된 파일은 빌드 중에 Docker Offload로 업로드되지 않습니다.

일반적으로 무시할 항목은 다음과 같습니다.

- `.git`: 버전 기록의 전송을 피합니다. (참고: 빌드에서 `git` 명령을 실행할 수 없게 됩니다.)
- 빌드 아티팩트 또는 로컬에서 생성한 바이너리.
- `node_modules`와 같은 의존성 폴더(빌드 과정에서 복원되는 경우).

경험상 `.dockerignore`는 `.gitignore`와 비슷하게 작성하면 됩니다.

## 슬림 기본 이미지

`FROM` 명령에 더 작은 기본 이미지를 사용하면 최종 이미지 크기를 줄이고 빌드 성능을 개선할 수 있습니다. [`alpine`](https://hub.docker.com/_/alpine) 이미지는 최소 기본 이미지의 좋은 예입니다.

완전한 정적 바이너리에는 빈 기본 이미지인 [`scratch`](https://hub.docker.com/_/scratch)를 사용할 수 있습니다.

## 다단계 빌드

[다단계 빌드](../build/building/multi-stage.md)를 사용하면 Dockerfile에서 빌드 시점 환경과 런타임 환경을 분리할 수 있습니다. 이렇게 하면 최종 이미지의 크기가 줄어들 뿐만 아니라 빌드 중에 스테이지를 병렬로 실행할 수도 있습니다.

이전 스테이지나 외부 이미지에서 파일을 복사하려면 `COPY --from`을 사용하세요. 이 방식은 불필요한 레이어를 최소화하고 최종 이미지 크기를 줄이는 데 도움이 됩니다.

## 빌드 중에 원격 파일 가져오기

가능하면 큰 파일을 로컬 컨텍스트에 포함하지 말고 빌드 중에 인터넷에서 직접 다운로드하세요. 이렇게 하면 클라이언트에서 Docker Offload로의 네트워크 전송을 피할 수 있습니다.

다음을 사용하여 이렇게 할 수 있습니다.

- Dockerfile [`ADD` 명령](../reference/dockerfile.md#add)
- `wget`, `curl`, `rsync`와 같은 `RUN` 명령

### 멀티스레드 도구

`make`와 같은 일부 빌드 도구는 기본적으로 단일 스레드로 동작합니다. 도구가 지원한다면 병렬로 실행되도록 구성하세요. 예를 들어 네 개의 작업을 동시에 실행하려면 `make --jobs=4`를 사용합니다.

클라우드에서 사용할 수 있는 CPU 자원을 활용하면 빌드 시간을 크게 개선할 수 있습니다.
