<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/enhanced-container-isolation/limitations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Enhanced Container Isolation 제한 사항

**구독:** Business<br>
**대상:** 관리자

Enhanced Container Isolation에는 몇 가지 플랫폼별 제한과 기능 제약이 있습니다. 이러한 제한 사항을 이해하면 보안 전략을 계획하고 적절한 기대치를 설정하는 데 도움이 됩니다.

## WSL 2 보안 고려 사항

!!! note "Note"

    Docker Desktop에는 WSL 2 2.1.5 이상 버전이 필요합니다. 그러나 Enhanced Container Isolation(ECI)은 6.3.0 이상의 Linux 커널 버전에 의존하므로, WSL 2 백엔드에서 ECI를 사용하려면 WSL 2.6 이상 버전이 필요합니다. WSL 2.1.5~2.5 사용자는 Docker Desktop을 실행할 수 있지만 ECI를 활성화할 수는 없습니다. WSL 2.6 이상에는 커널 6.6 버전이 포함되어 있습니다. `wsl --version`으로 버전을 확인하고 필요하면 `wsl --update`로 업데이트하세요.

Enhanced Container Isolation은 Windows 백엔드 구성에 따라 서로 다른 보안 수준을 제공합니다.

다음 표에서는 WSL 2의 ECI와 Hyper-V의 ECI를 비교합니다.

| 보안 기능                                   | WSL의 ECI   | Hyper-V의 ECI   | 설명               |
| -------------------------------------------------- | ------------ | ---------------- | --------------------- |
| 강력하게 보호되는 컨테이너                         | 예          | 예              | 악성 컨테이너 워크로드가 Docker Desktop Linux VM과 호스트를 침해하기 더 어렵게 만듭니다. |
| 사용자 접근으로부터 보호되는 Docker Desktop Linux VM | 아니요           | 예              | WSL에서는 사용자가 Docker Engine에 직접 접근하거나 Docker Desktop 보안 설정을 우회할 수 있습니다. |
| 전용 커널을 가진 Docker Desktop Linux VM     | 아니요           | 예              | WSL에서는 Docker Desktop이 커널 수준 구성의 무결성을 보장할 수 없습니다. |

WSL 2의 보안 취약 지점은 다음과 같습니다.

- 직접적인 VM 접근: 사용자가 `wsl -d docker-desktop`으로 VM에 직접 접근하여 Docker Desktop 보안을 우회할 수 있습니다. 이렇게 하면 사용자가 루트 접근 권한을 얻어 Docker Engine 설정을 수정하고 Settings Management 구성을 우회할 수 있습니다.
- 공유 커널 취약점: 모든 WSL 2 배포판은 같은 Linux 커널 인스턴스를 공유합니다. 다른 WSL 배포판이 Docker Desktop의 보안에 영향을 주는 커널 설정을 수정할 수 있습니다.

### 권장 사항

보안을 극대화하려면 Hyper-V 백엔드를 사용하세요. WSL 2는 성능과 리소스 활용도가 더 좋지만 보안 격리 수준은 더 낮습니다.

## Windows 컨테이너는 지원되지 않음

ECI는 Linux 컨테이너(Docker Desktop의 기본 모드)에서만 작동합니다. 네이티브 Windows 컨테이너 모드는 지원되지 않습니다.

## Docker Build 보호 수준의 차이

Docker Build 보호는 드라이버와 Docker Desktop 버전에 따라 다릅니다.

| 빌드 드라이버 | 보호 | 버전 요구 사항 |
|:------------|:-----------|:---------------------|
| `docker`(기본값) | 보호됨 | Docker Desktop 4.30 이상(WSL 2 제외) |
| `docker`(레거시) | 보호되지 않음 | Docker Desktop 4.30 미만 버전 |
| `docker-container` | 항상 보호됨 | 모든 Docker Desktop 버전 |

다음 Docker Build 기능은 ECI에서 작동하지 않습니다.

- `docker build --network=host`
- Docker Buildx 권한(entitlement): `network.host`, `security.insecure`

### 권장 사항

이러한 기능이 필요한 빌드에는 `docker-container` 빌드 드라이버를 사용하세요.

```console
$ docker buildx create --driver docker-container --use
$ docker buildx build --network=host .
```

## Kubeadm 모드에서 보호되지 않는 Docker Desktop Kubernetes

통합 Kubernetes 기능을 레거시 Kubeadm 프로비저너와 함께 사용하면 ECI의 보호를 받지 못합니다. 악성 파드나 특권 파드가 Docker Desktop VM을 침해하고 보안 제어를 우회할 수 있습니다.

### 권장 사항

Docker Desktop Kubernetes의 `kind` 프로비저너를 사용하세요([클러스터 프로비저닝 방법](../../../use-desktop/kubernetes.md#cluster-provisioning-method) 참고). 이 모드에서 ECI를 켜면 각 Kubernetes 노드가 ECI로 보호되는 컨테이너에서 실행되어 Docker Desktop VM으로부터 더 강력하게 격리됩니다. 또한 `kind` 프로비저너는 더 빠르고 다중 노드 Kubernetes 클러스터를 지원합니다.

## 보호되지 않는 컨테이너 유형

다음 컨테이너 유형은 현재 ECI의 보호를 받지 못합니다.

- Docker Extensions: 확장 컨테이너는 ECI 보호 없이 실행됩니다.
- Kubernetes 파드: 이전 Kubeadm 프로비저너와 함께 Docker Desktop의 통합 Kubernetes를 사용하는 경우입니다.

### 권장 사항

보안이 중요한 환경에서는 신뢰할 수 있는 출처의 확장만 사용하세요.

## 전역 명령 제한

명령 목록은 Docker 소켓을 마운트하도록 허용된 모든 컨테이너에 적용됩니다. 컨테이너 이미지별로 서로 다른 명령 제한을 구성할 수는 없습니다.

## 로컬 전용 이미지는 지원되지 않음

다음 중 하나에 해당하지 않는 한, 임의의 로컬 전용 이미지(레지스트리에 없는 이미지)가 Docker 소켓을 마운트하도록 허용할 수 없습니다.

- 허용된 베이스 이미지에서 파생된 이미지(`allowDerivedImages: true` 사용)
- 와일드카드 허용 목록을 사용하는 경우(`"*"`, Docker Desktop 4.36 이상)

## 지원되지 않는 Docker 명령

다음 Docker 명령은 아직 명령 목록 제한에서 지원되지 않습니다.

- `compose`: Docker Compose 명령
- `dev`: 개발 환경 명령
- `extension`: Docker Extensions 관리
- `feedback`: Docker 피드백 제출
- `init`: Docker 초기화 명령
- `manifest`: 이미지 매니페스트 관리
- `plugin`: 플러그인 관리
- `sbom`: 소프트웨어 자재 명세서(Software Bill of Materials)
- `scout`: Docker Scout 명령
- `trust`: 이미지 신뢰 관리

## 성능 고려 사항

### 파생 이미지의 영향

`allowDerivedImages: true`를 활성화하면 이미지 검증 때문에 컨테이너 시작 시간이 약 1초 늘어납니다.

### 레지스트리 의존성

- Docker Desktop은 검증을 위해 레지스트리에서 이미지 다이제스트를 주기적으로 가져옵니다.
- 컨테이너를 처음 시작할 때 허용된 이미지를 검증하려면 레지스트리에 접근할 수 있어야 합니다.
- 네트워크 연결 문제로 컨테이너 시작이 지연될 수 있습니다.

### 이미지 다이제스트 검증

레지스트리에서 허용된 이미지가 업데이트되면, 로컬 이미지를 새로 고칠 때까지 로컬 컨테이너가 예기치 않게 차단될 수 있습니다.

```console
$ docker image rm <image>
$ docker pull <image>
```

## 프로덕션 호환성

### 컨테이너 동작 차이

대부분의 컨테이너는 ECI 사용 여부와 관계없이 동일하게 실행됩니다. 그러나 다음과 같은 일부 고급 워크로드는 다르게 동작할 수 있습니다.

- 커널 모듈 로드가 필요한 컨테이너
- 전역 커널 설정(BPF, sysctl)을 수정하는 워크로드
- 특정 권한 상승 동작을 예상하는 애플리케이션
- 하드웨어 디바이스에 직접 접근해야 하는 도구

호환성을 보장하려면 프로덕션에 배포하기 전에 개발 환경에서 ECI로 고급 워크로드를 테스트하세요.

### 런타임 고려 사항

(ECI와 함께) Sysbox 런타임을 사용하는 컨테이너는 프로덕션의 표준 OCI runc 런타임과 미묘한 차이가 있을 수 있습니다. 이러한 차이는 일반적으로 특권 작업이나 시스템 수준 작업에만 영향을 줍니다.
