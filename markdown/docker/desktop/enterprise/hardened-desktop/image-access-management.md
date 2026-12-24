<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/image-access-management/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Image Access Management

**구독:** Business<br>
**대상:** 관리자

Image Access Management를 사용하면 관리자가 개발자가 Docker Hub에서 풀할 수 있는 이미지 유형을 제어할 수 있습니다. 이렇게 하면 개발자가 조직에 보안 위험을 초래할 수 있는 신뢰할 수 없는 커뮤니티 이미지를 실수로 사용하는 것을 방지할 수 있습니다.

Image Access Management를 사용하면 다음에 대한 접근을 제한할 수 있습니다.

- Docker Official Images: Docker가 유지 관리하는 엄선된 이미지
- Docker Verified Publisher Images: 신뢰할 수 있는 상업 게시자의 이미지
- 조직 이미지: 조직의 비공개 저장소
- 커뮤니티 이미지: 개별 개발자의 공개 이미지

저장소 허용 목록을 사용하여 다른 모든 접근 제어를 우회하는 특정 저장소를 승인할 수도 있습니다.

## Image Access Management를 사용해야 하는 경우

Image Access Management는 개발자가 신뢰할 수 있는 컨테이너 이미지만 사용하도록 하여 공급망 공격을 방지하는 데 도움이 됩니다. 예를 들어 새 애플리케이션을 빌드하는 개발자가 악성 커뮤니티 이미지를 구성 요소로 실수로 사용할 수 있습니다. Image Access Management는 승인된 이미지 유형에만 접근할 수 있도록 제한하여 이를 방지합니다.

일반적인 보안 시나리오는 다음과 같습니다.

- 유지 관리되지 않거나 악성인 커뮤니티 이미지의 사용 방지
- 개발자가 검증된 공식 베이스 이미지만 사용하도록 보장
- 상업용 서드파티 이미지에 대한 접근 제어
- 개발 팀 전체에서 일관된 보안 표준 유지

다음과 같은 경우 저장소 허용 목록을 사용하세요.

- 검증된 특정 커뮤니티 이미지에 대한 접근 권한을 부여해야 하는 경우
- 공식 범주에 속하지 않는 필수 서드파티 도구를 허용해야 하는 경우
- 특정 비즈니스 요구 사항을 위해 일반 이미지 접근 정책에 예외를 두어야 하는 경우

## 사전 요구 사항

Image Access Management를 구성하기 전에 다음을 수행해야 합니다.

- [로그인을 강제](../enforce-sign-in/index.md)합니다. Image Access Management는 사용자가 조직 자격 증명으로 Docker Desktop에 로그인한 경우에만 적용됩니다.
- 인증에 [개인용 액세스 토큰(PAT)](../../../security/access-tokens/personal-access-tokens.md)을 사용합니다(조직 액세스 토큰은 지원되지 않음).
- Docker Business 구독이 있어야 합니다.

## 이미지 접근 구성하기

!!! note "Note"

    Image Access Management는 조직 구성원에 대해 기본적으로 꺼져 있습니다. 조직 소유자는 정책 설정과 관계없이 항상 모든 이미지에 접근할 수 있습니다.

Image Access Management를 구성하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Image Access**를 선택합니다.
1. **토글**을 사용하여 이미지 접근을 활성화합니다.
1. 허용할 이미지 유형을 선택합니다.

    - **Organization images**: 조직의 이미지입니다(기본적으로 항상 허용됨). 조직 내 구성원이 만든 공개 또는 비공개 이미지일 수 있습니다.
    - **Community images**: 다양한 사용자가 기여한 이미지로, 보안 위험을 초래할 수 있습니다. 이 범주에는 Docker-Sponsored Open Source 이미지가 포함되며 기본적으로 꺼져 있습니다.
    - **Docker Verified Publisher Images**: Verified Publisher 프로그램에 참여하는 Docker 파트너의 이미지로, 안전한 공급망에 적합하다고 인정된 이미지입니다.
    - **Docker Official Images**: OS 저장소, Dockerfile 모범 사례, 바로 사용할 수 있는 솔루션, 시기적절한 보안 업데이트를 제공하는 엄선된 Docker 저장소입니다.
    - **Repository allowlist**: 허용해야 하는 특정 저장소의 목록입니다. 다음 단계에서 구성합니다.

1. 이전 단계에서 **Repository allowlist**를 활성화했다면 허용 목록에 특정 저장소를 추가하거나 제거할 수 있습니다.

    - 저장소를 추가하려면 **Repository allowlist** 섹션에서 **Add repositories to allowlist**를 선택하고 화면의 안내를 따릅니다.
    - 저장소를 제거하려면 **Repository allowlist** 섹션에서 해당 저장소 옆의 휴지통 아이콘을 선택합니다.

    허용 목록에 있는 저장소는 이전 단계에서 구성한 이미지 유형 제한과 관계없이 모든 조직 구성원이 접근할 수 있습니다.

제한이 적용된 후 조직 구성원은 권한 페이지를 읽기 전용으로 볼 수 있습니다.

## 접근 제한 확인하기

Image Access Management를 구성한 후 제한이 올바르게 작동하는지 테스트합니다.

개발자가 허용된 이미지 유형을 풀하는 경우:

```console
$ docker pull nginx  # Docker Official Image
# Pull succeeds if Docker Official Images are allowed
```

개발자가 차단된 이미지 유형을 풀하는 경우:

```console
$ docker pull someuser/custom-image  # Community image
Error response from daemon: image access denied: community images not allowed
```

이미지 접근 제한은 풀, `FROM` 명령어를 사용하는 빌드, Docker Compose 서비스를 포함한 모든 Docker Hub 작업에 적용됩니다.

## 모범 사례

- 가장 제한적인 정책으로 시작하고 정당한 비즈니스 요구에 따라 점진적으로 확장하세요.

    1. Docker Official Images와 조직 이미지로 시작합니다.
    2. 필요한 경우 상업용 도구를 위해 Docker Verified Publisher Images를 추가합니다.
    3. 검증된 특정 사용 사례에 대해서만 커뮤니티 이미지를 신중하게 평가합니다.
    4. 저장소 허용 목록은 최소한으로 사용합니다. 조직의 보안 검토 프로세스를 통해 철저히 검증되고 승인된 저장소만 추가합니다.

- 사용 패턴 모니터링: 개발자가 풀하려는 이미지를 검토하고, 추가 이미지 유형에 대한 정당한 요청을 파악하고, 승인된 이미지 범주가 여전히 적절한지 정기적으로 감사하고, Docker Desktop 분석을 사용하여 사용 패턴을 모니터링하세요.
- 저장소 허용 목록의 정기 검토: 허용 목록의 저장소가 여전히 필요하고 신뢰할 수 있는지 주기적으로 감사하고, 더 이상 필요하지 않거나 유지 관리되지 않는 저장소를 제거하세요.

## 적용 범위 및 우회 관련 고려 사항

- Image Access Management는 Docker Hub 이미지에 대한 접근만 제어합니다. 다른 레지스트리의 이미지는 이 정책의 영향을 받지 않습니다. 다른 레지스트리에 대한 접근을 제어하려면 [Registry Access Management](registry-access-management.md)를 사용하세요.
- 사용자는 Docker Desktop에서 로그아웃하거나(로그인이 강제되지 않은 경우), 제한되지 않은 다른 레지스트리의 이미지를 사용하거나, 레지스트리 미러 또는 프록시를 사용하여 Image Access Management를 우회할 가능성이 있습니다. 포괄적으로 제어하려면 로그인을 강제하고 Registry Access Management와 함께 사용하세요.
- 이미지 제한은 Dockerfile의 `FROM` 명령어에 적용되며, 제한된 이미지를 사용하는 Docker Compose 서비스는 실패합니다. 중간 이미지가 제한되면 멀티 스테이지 빌드가 영향을 받을 수 있고, 다양한 이미지 유형을 사용하는 CI/CD 파이프라인도 영향을 받을 수 있습니다.

## 다음 단계

- 보안 제어 계층화: Image Access Management는 개발자가 접근할 수 있는 레지스트리를 제어하는 [Registry Access Management](registry-access-management.md), 런타임에 컨테이너를 보호하는 [Enhanced Container Isolation](enhanced-container-isolation/index.md), Docker Desktop 구성을 제어하는 [Settings Management](settings-management/index.md)와 함께 사용할 때 가장 효과적입니다.
