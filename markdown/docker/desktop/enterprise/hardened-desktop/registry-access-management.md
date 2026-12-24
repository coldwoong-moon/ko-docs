<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/registry-access-management/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Registry Access Management

**구독:** Business<br>
**대상:** 관리자

Registry Access Management(RAM)를 사용하면 관리자가 개발자가 Docker Desktop을 통해 접근할 수 있는 컨테이너 레지스트리를 제어할 수 있습니다. 이 DNS 수준 필터링은 풀과 푸시를 승인된 레지스트리로 제한합니다.

RAM은 클라우드 레지스트리, 온프레미스 레지스트리, 레지스트리 미러에서 작동합니다. 모든 호스트 이름이나 도메인을 허용할 수 있지만, 리디렉션 도메인(예: 일부 레지스트리의 `s3.amazonaws.com`)도 허용 목록에 포함해야 합니다.

## 지원되는 레지스트리

Registry Access Management는 다음을 포함한 모든 컨테이너 레지스트리에서 작동합니다.

- Docker Hub(기본적으로 허용됨)
- 클라우드 레지스트리: Amazon ECR, Google Artifact Registry, Azure Container Registry
- Git 기반 레지스트리: GitHub Container Registry, GitLab Container Registry
- 온프레미스 솔루션: Nexus, Artifactory, Harbor
- 레지스트리 미러: Docker Hub 미러 포함

## 사전 요구 사항

Registry Access Management를 구성하기 전에 다음을 수행해야 합니다.

- [로그인을 강제](../enforce-sign-in/index.md)합니다. Registry Access Management는 사용자가 조직 자격 증명으로 Docker Desktop에 로그인한 경우에만 적용됩니다.
- 인증에 [조직 액세스 토큰(OAT)](../../../security/access-tokens/organization-access-tokens.md)을 사용합니다.
- Docker Business 구독이 있어야 합니다.

## 레지스트리 권한 구성하기

1. [Docker Home](https://app.docker.com)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Registry Access**를 선택합니다.
1. 토글을 사용하여 레지스트리 접근을 켭니다. 기본적으로 Docker Hub는 레지스트리 목록에서 활성화되어 있습니다.
1. 레지스트리를 추가하려면 **Add registry**를 선택하고 **Registry address**와 **Registry nickname**을 입력합니다.
1. **Create**를 선택합니다. 레지스트리는 최대 100개까지 추가할 수 있습니다.
1. 레지스트리 목록에 레지스트리가 나타나는지 확인하고 **Save changes**를 선택합니다.

!!! note "Note"

    정책 변경 사항이 전파되는 데 최대 24시간이 걸릴 수 있습니다. 변경 사항을 즉시 적용하려면 개발자에게 Docker Desktop에서 로그아웃했다가 다시 로그인하도록 요청하세요.

개발자가 서로 다른 RAM 정책을 가진 여러 조직에 속해 있는 경우, 구성 파일에 있는 첫 번째 조직의 정책만 강제됩니다.

!!! tip "Tip"

    RAM 제한은 URL로 콘텐츠를 가져오는 Dockerfile의 `ADD` 명령어에도 적용됩니다. `ADD`를 URL과 함께 사용할 때는 신뢰할 수 있는 레지스트리 도메인을 허용 목록에 포함하세요.

    RAM은 컨테이너 레지스트리용으로 설계되었으며, 패키지 미러나 스토리지 서비스와 같은 범용 URL을 위한 것이 아닙니다. 도메인을 너무 많이 추가하면 오류가 발생하거나 시스템 한도에 도달할 수 있습니다.

## 제한이 작동하는지 확인하기

사용자가 조직 자격 증명으로 Docker Desktop에 로그인하면 Registry Access Management가 즉시 적용됩니다.

사용자가 차단된 레지스트리에서 풀하려고 하는 경우:

```console
$ docker pull blocked-registry.com/image:tag
Error response from daemon: registry access to blocked-registry.com is not allowed
```

허용된 레지스트리에는 정상적으로 접근할 수 있습니다.

```console
$ docker pull allowed-registry.com/image:tag
# Pull succeeds
```

레지스트리 제한은 풀, 푸시, 외부 레지스트리를 참조하는 빌드를 포함한 모든 Docker 작업에 적용됩니다.

## 레지스트리 한도 및 플랫폼 제약

Registry Access Management에는 다음과 같은 한도와 플랫폼별 동작이 있습니다.

- 허용 목록 최대 크기: 조직당 레지스트리 또는 도메인 100개
- DNS 기반 필터링: 제한은 IP 주소가 아니라 호스트 이름 수준에서 작동합니다.
- 리디렉션 도메인 필요: 레지스트리가 리디렉션하는 모든 도메인(CDN 엔드포인트, 스토리지 서비스)을 포함하세요.
- Windows 컨테이너: Windows 이미지 작업은 기본적으로 제한되지 않습니다. 제한을 적용하려면 Docker Desktop 설정에서 **Use proxy for Windows Docker daemon**을 켜세요.
- WSL 2 요구 사항: Linux 커널 5.4 이상이 필요합니다. 제한은 모든 WSL 2 배포판에 적용됩니다.

## 빌드 및 배포 제한

다음 시나리오는 Registry Access Management로 제한되지 않습니다.

- Kubernetes 드라이버를 사용하는 Docker Buildx
- 사용자 지정 Docker-container 드라이버를 사용하는 Docker Buildx
- 일부 Docker Debug 및 Kubernetes 이미지 풀(Docker Hub가 차단된 경우에도)
- 이전에 레지스트리 미러가 캐시한 이미지는 원본 레지스트리가 제한된 경우 여전히 차단될 수 있음

## 보안 우회 관련 고려 사항

사용자는 다음을 통해 Registry Access Management를 우회할 가능성이 있습니다.

- 로컬 프록시 또는 DNS 조작
- Docker Desktop에서 로그아웃(로그인이 강제되지 않은 경우)
- Docker Desktop이 제어할 수 없는 네트워크 수준의 변경

보안 효과를 극대화하려면 다음과 같이 합니다.

- 로그아웃을 통한 우회를 방지하기 위해 [로그인을 강제](../enforce-sign-in/index.md)합니다.
- 완전한 보호를 위해 추가적인 네트워크 수준 제어를 구현합니다.
- Registry Access Management를 더 광범위한 보안 전략의 일부로 사용합니다.

## 레지스트리 허용 목록 모범 사례

- 모든 레지스트리 도메인을 포함하세요. 일부 레지스트리는 여러 도메인으로 리디렉션합니다. AWS ECR의 경우 다음을 포함하세요.

    ```text
    your-account.dkr.ecr.us-west-2.amazonaws.com
    amazonaws.com
    s3.amazonaws.com
    ```

- 허용 목록을 정기적으로 유지 관리하세요.

    - 사용하지 않는 레지스트리를 주기적으로 제거합니다.
    - 필요에 따라 새로 승인된 레지스트리를 추가합니다.
    - 변경되었을 수 있는 도메인 이름을 업데이트합니다.
    - Docker Desktop 분석을 통해 레지스트리 사용을 모니터링합니다.

- 구성 변경 사항을 테스트하세요.

    - 허용 목록을 업데이트한 후 레지스트리 접근을 확인합니다.
    - 필요한 리디렉션 도메인이 모두 포함되어 있는지 확인합니다.
    - 개발 워크플로가 중단되지 않는지 확인합니다.

- 더 광범위한 Desktop 보안을 위해 [Enhanced Container Isolation](enhanced-container-isolation/index.md)과 함께 사용하세요.
