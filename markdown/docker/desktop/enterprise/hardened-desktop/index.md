<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Hardened Docker Desktop

**구독:** Business<br>
**대상:** 관리자

Hardened Docker Desktop은 생산성이나 개발자 경험을 해치지 않으면서 개발자 환경을 강화하도록 설계된 보안 기능 모음을 제공합니다.

Hardened Docker Desktop을 사용하면 개발자와 컨테이너가 조직의 제어를 우회하지 못하게 하는 엄격한 보안 정책을 강제할 수 있습니다. 또한 컨테이너 격리를 강화하여, Docker Desktop Linux VM이나 기반 호스트 시스템을 침해할 수 있는 악성 페이로드와 같은 보안 위협으로부터 보호할 수 있습니다.

## Hardened Docker Desktop을 사용해야 하는 경우

Hardened Docker Desktop은 다음과 같은 보안 중심 조직에 이상적입니다.

- 개발자 머신에 대한 루트 또는 관리자 접근 권한을 제공하지 않는 조직
- Docker Desktop 구성을 중앙에서 제어하려는 조직
- 특정 규정 준수 요구 사항을 충족해야 하는 조직

## Hardened Docker Desktop의 작동 방식

Hardened Docker Desktop 기능은 독립적으로도, 함께도 작동하여 심층 방어 보안 전략을 구성합니다. Docker Desktop 구성, 컨테이너 이미지 관리, 컨테이너 런타임 보안을 포함한 여러 계층에서 개발자 워크스테이션을 공격으로부터 보호합니다.

- Registry Access Management와 Image Access Management는 승인되지 않은 컨테이너 레지스트리와 이미지 유형에 대한 접근을 방지하여 악성 페이로드에 노출될 위험을 줄입니다.
- Enhanced Container Isolation은 Linux 사용자 네임스페이스 안에서 루트 권한 없이 컨테이너를 실행하여 악성 컨테이너의 영향을 제한합니다.
- 에어갭 컨테이너를 사용하면 컨테이너에 대한 네트워크 제한을 구성하여 악성 컨테이너가 조직의 내부 네트워크 리소스에 접근하지 못하게 할 수 있습니다.
- 네임스페이스 접근은 조직 구성원이 개인 Docker Hub 네임스페이스에 콘텐츠를 푸시할 수 있는지를 제어하여, 승인된 위치 밖에 이미지가 실수로 게시되는 것을 방지합니다.
- Settings Management는 Docker Desktop 구성을 잠가 회사 정책을 강제하고, 고의든 실수든 개발자가 안전하지 않은 설정을 도입하는 것을 방지합니다.

## 다음 단계

Hardened Docker Desktop 기능을 살펴보고 조직의 보안 태세를 어떻게 강화할 수 있는지 알아보세요.

- [Settings Management](settings-management/index.md): Settings Management로 개발자 워크플로를 보호하는 방법을 알아봅니다.
- [Enhanced Container Isolation](enhanced-container-isolation/index.md): Enhanced Container Isolation이 컨테이너 공격을 방지하는 방법을 이해합니다.
- [Registry Access Management](registry-access-management.md): 개발자가 Docker Desktop을 사용하는 동안 접근할 수 있는 레지스트리를 제어합니다.
- [Image Access Management](image-access-management.md): 개발자가 Docker Hub에서 풀할 수 있는 이미지를 제어합니다.
- [에어갭 컨테이너](air-gapped-containers.md): 컨테이너가 원치 않는 네트워크 리소스에 접근하지 못하게 제한합니다.
- [네임스페이스 접근](namespace-access.md): 조직 구성원이 개인 네임스페이스에 콘텐츠를 푸시할 수 있는지를 제어합니다.
