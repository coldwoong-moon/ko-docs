<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/enhanced-container-isolation/faq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Enhanced Container Isolation FAQ

**구독:** Business<br>
**대상:** 관리자

이 페이지에서는 주요 문서에서 다루지 않는 Enhanced Container Isolation(ECI)에 관해 자주 묻는 질문에 답합니다.

## ECI를 켜면 Docker 사용 방식을 바꿔야 하나요?

아니요. ECI는 백그라운드에서 자동으로 작동하여 더 안전한 컨테이너를 만듭니다. 기존 Docker 명령, 워크플로, 개발 도구를 변경 없이 모두 계속 사용할 수 있습니다.

## 모든 컨테이너 워크로드가 ECI에서 잘 작동하나요?

대부분의 컨테이너 워크로드는 ECI가 켜져 있어도 문제없이 실행됩니다. 그러나 특정 커널 수준 접근이 필요한 일부 고급 워크로드는 작동하지 않을 수 있습니다. 영향을 받는 워크로드에 대한 자세한 내용은 [ECI 제한 사항](limitations.md)을 참고하세요.

## 왜 단순히 `--privileged` 플래그의 사용을 제한하지 않나요?

특권 컨테이너는 Docker-in-Docker, Kubernetes-in-Docker, 하드웨어 디바이스 접근과 같은 정당한 용도로 사용됩니다. ECI는 이러한 고급 워크로드가 Docker Desktop VM을 침해하지 못하게 하면서 안전하게 실행되도록 허용하여 더 나은 해결책을 제공합니다.

## ECI가 컨테이너 성능에 영향을 주나요?

ECI가 컨테이너 성능에 미치는 영향은 매우 작습니다. 유일한 예외는 `mount`와 `umount` 시스템 호출을 많이 수행하는 컨테이너입니다. Sysbox 런타임이 보안을 위해 이러한 호출을 검사하기 때문입니다. 대부분의 개발 워크로드에서는 눈에 띄는 성능 차이가 없습니다.

## ECI가 켜진 상태에서 컨테이너 런타임을 재정의할 수 있나요?

아니요. ECI가 켜져 있으면 모든 컨테이너는 `--runtime` 플래그와 관계없이 Sysbox 런타임을 사용합니다.

```console
$ docker run --runtime=runc alpine echo "test"
# This still uses sysbox-runc, not runc
```

사용자가 Docker Desktop VM에서 컨테이너를 실제 루트로 실행하여 ECI 보안을 우회하지 못하도록 `--runtime` 플래그는 무시됩니다.

## ECI는 켜기 전에 생성된 컨테이너도 보호하나요?

아니요. ECI는 켜진 후에 생성된 컨테이너만 보호합니다. ECI를 켜기 전에 기존 컨테이너를 제거하세요.

```console
$ docker stop $(docker ps -q)
$ docker rm $(docker ps -aq)
```

자세한 내용은 [Enhanced Container Isolation 활성화하기](enable-eci.md)를 참고하세요.

## ECI는 어떤 컨테이너를 보호하나요?

ECI 보호는 컨테이너 유형과 Docker Desktop 버전에 따라 다릅니다.

### 항상 보호됨

- `docker run`과 `docker create`로 생성한 컨테이너
- `docker-container` 빌드 드라이버를 사용하는 컨테이너
- `kind` 프로비저너를 사용하는 Kubernetes

### 플랫폼에 따라 다름

- Docker Build: Mac용, Linux용, Hyper-V 백엔드를 사용하는 Windows용 Docker Desktop에서 보호됨

### 보호되지 않음

- Docker Extensions
- Docker Debug 컨테이너
- `kubeadm` 프로비저너를 사용하는 Kubernetes

전체 세부 정보는 [ECI 제한 사항](limitations.md)을 참고하세요.

## ECI가 켜진 상태에서 Docker 소켓을 마운트할 수 있나요?

기본적으로는 불가능합니다. ECI는 보안을 위해 Docker 소켓 바인드 마운트를 차단합니다. 그러나 Testcontainers와 같은 신뢰할 수 있는 이미지에 대해 예외를 구성할 수 있습니다.

구성에 대한 자세한 내용은 [Docker 소켓 예외 구성하기](config.md)를 참고하세요.

## ECI는 어떤 바인드 마운트를 제한하나요?

ECI는 Docker Desktop VM 디렉터리의 바인드 마운트를 제한하지만, Docker Desktop 설정에서 구성한 호스트 디렉터리 마운트는 허용합니다.
