<!-- 원문: https://docs.docker.com/desktop/features/containerd/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# containerd 이미지 저장소(image store)

Docker Desktop은 기본적으로 containerd를 이미지 저장소로 사용합니다. 이미지 저장소는 이미지를 푸시하고, 풀하고, 파일 시스템에 저장하는 역할을 하는 구성 요소입니다. containerd 이미지 저장소는 다중 플랫폼 이미지, 이미지 증명(attestation), 대체 스냅샷터(snapshotter)와 같은 기능을 지원합니다.

## `containerd`란?

`containerd`는 컨테이너 수명 주기와 이미지 관리를 위한 가볍고 일관된 인터페이스를 제공하는 컨테이너 런타임입니다. Docker Engine은 내부적으로 이를 사용하여 컨테이너를 생성, 시작, 중지합니다.

## `containerd` 이미지 저장소란?

이미지 저장소는 이미지를 푸시하고, 풀하고, 파일 시스템에 저장하는 역할을 하는 구성 요소입니다.

containerd 이미지 저장소는 Docker Engine이 기본적으로 상호 작용할 수 있는 이미지 유형의 범위를 확장합니다. 이는 저수준 아키텍처 변경이지만, 다음을 포함한 다양한 새로운 사용 사례를 가능하게 하는 전제 조건입니다.

- [다중 플랫폼 이미지](#build-multi-platform-images)와 증명이 포함된 이미지 빌드
- 고유한 특성을 가진 containerd 스냅샷터 사용 지원. 예를 들어 컨테이너 시작 시 이미지를 지연 풀하는 [stargz][1], 피어 투 피어 이미지 배포를 위한 [nydus][2]와 [dragonfly][3]가 있습니다.
- [Wasm](wasm.md) 컨테이너 실행 기능

[1]: <https://github.com/containerd/stargz-snapshotter>
[2]: <https://github.com/containerd/nydus-snapshotter>
[3]: <https://github.com/dragonflyoss/image-service>

## 클래식 이미지 저장소

클래식 이미지 저장소는 Docker의 레거시 스토리지 백엔드로, containerd 이미지 저장소로 대체되었습니다. 이미지 인덱스나 매니페스트 목록을 지원하지 않으므로, 다중 플랫폼 이미지를 로컬에 로드하거나 증명이 포함된 이미지를 빌드할 수 없습니다.

대부분의 사용자는 클래식 이미지 저장소를 사용할 이유가 없습니다. 이전 동작과 맞춰야 하거나 호환성 요구 사항이 있는 경우를 위해 제공됩니다.

## 이미지 저장소 전환하기

containerd 이미지 저장소는 기본적으로 활성화되어 있습니다. 이미지 저장소를 전환하려면 다음과 같이 합니다.

1. Docker Desktop에서 **Settings**로 이동합니다.
2. **General** 탭에서 **Use containerd for pulling and storing images** 옵션을 선택하거나 선택 해제합니다.
3. **Apply**를 선택합니다.

!!! note "Note"

    Docker Desktop은 클래식 이미지 저장소와 containerd 이미지 저장소를 별도로 유지합니다. 둘 사이를 전환하면 비활성 저장소의 이미지와 컨테이너는 디스크에 남아 있지만, 다시 전환할 때까지 숨겨집니다.

## 다중 플랫폼 이미지 빌드하기

containerd 이미지 저장소를 사용하면 다중 플랫폼 이미지를 빌드하고 로컬 이미지 저장소에 로드할 수 있습니다.

<script async id="asciicast-ZSUI4Mi2foChLjbevl2dxt5GD" src="https://asciinema.org/a/ZSUI4Mi2foChLjbevl2dxt5GD.js"></script>

클래식 이미지 저장소에서는 다중 플랫폼 이미지 빌드가 지원되지 않습니다.

```console
$ docker build --platform=linux/amd64,linux/arm64 .
[+] Building 0.0s (0/0)
ERROR: Multi-platform build is not supported for the docker driver.
Switch to a different driver, or turn on the containerd image store, and try again.
Learn more at https://docs.docker.com/go/build-multi-platform/
```
