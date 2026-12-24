<!-- 원문: https://docs.github.com/en/actions/reference/runners/self-hosted-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너 레퍼런스

자체 호스팅 러너를 설정하고 사용하는 방법에 대한 정보를 찾아보세요.

## 자체 호스팅 러너 머신의 요구 사항

다음 요구 사항을 충족하는 머신은 자체 호스팅 러너로 사용할 수 있습니다.

- 머신에 자체 호스팅 러너 애플리케이션을 설치하고 실행할 수 있습니다. [지원되는 운영 체제](#supported-operating-systems)와 [지원되는 프로세서 아키텍처](#supported-processor-architectures)를 참고하세요.
- 머신이 GitHub Actions와 통신할 수 있습니다.
- 머신에 실행하려는 워크플로 유형에 충분한 하드웨어 리소스가 있습니다. 자체 호스팅 러너 애플리케이션 자체는 최소한의 리소스만 필요합니다.
- Docker 컨테이너 액션이나 서비스 컨테이너를 사용하는 워크플로를 실행하려면 Linux 머신을 사용해야 하며 Docker가 설치되어 있어야 합니다.

### 지원되는 운영 체제

#### Linux

- Red Hat Enterprise Linux 8 이상
- CentOS 8 이상
- Oracle Linux 8 이상
- Fedora 29 이상
- Debian 10 이상
- Ubuntu 20.04 이상
- Linux Mint 20 이상
- openSUSE 15.2 이상
- SUSE Enterprise Linux(SLES) 15 SP2 이상

#### Windows

- Windows 10 64비트
- Windows 11 64비트
- Windows Server 2016 64비트
- Windows Server 2019 64비트
- Windows Server 2022 64비트

#### macOS

- macOS 11.0(Big Sur) 이상

### 지원되는 프로세서 아키텍처

- `x64` - Linux, macOS, Windows.
- `ARM64` - Linux, macOS, Windows(현재 공개 미리 보기).

## 자체 호스팅 러너의 라우팅 우선순위

작업을 자체 호스팅 러너로 라우팅할 때 GitHub는 작업의 `runs-on` 레이블 및 그룹과 일치하는 러너를 찾습니다.

- GitHub가 작업의 `runs-on` 레이블 및 그룹과 일치하는 온라인 유휴 러너를 찾으면 작업이 할당되어 러너로 전송됩니다.

    - 러너가 60초 이내에 할당된 작업을 선택하지 않으면 새 러너가 수락할 수 있도록 작업이 다시 대기열에 추가됩니다.

- GitHub가 작업의 `runs-on` 레이블 및 그룹과 일치하는 온라인 유휴 러너를 찾지 못하면 러너가 온라인 상태가 될 때까지 작업이 대기열에 남아 있습니다.
- 작업이 24시간 넘게 대기열에 남아 있으면 작업이 실패합니다.

## 자동 크기 조정

자동 크기 조정을 사용하면 수요에 따라 자체 호스팅 러너 수를 동적으로 조정할 수 있습니다. 이렇게 하면 리소스 사용률을 최적화하고 사용량이 많은 시간에 충분한 러너 용량을 보장하는 동시에 활동이 적은 기간에 비용을 줄일 수 있습니다. 자체 호스팅 러너의 자동 크기 조정을 구현하는 여러 접근 방식이 있으며, 각각 복잡성, 안정성, 응답성 측면에서 장단점이 다릅니다.

### Actions Runner Controller

GitHub 호스팅 러너는 기본적으로 필요에 따라 자동으로 크기가 조정됩니다. GitHub 호스팅 러너는 자동 크기 조정 솔루션을 개발하거나 구현하는 것에 비해 유지 관리가 적고 비용 효율적인 대안이 될 수 있습니다. 자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md)를 참고하세요.

ARC(Actions Runner Controller)는 GitHub 스케일 세트 API의 참조 구현이며, 자체 호스팅 러너의 자동 크기 조정에 권장되는 Kubernetes 기반 솔루션입니다. ARC는 Kubernetes 환경에서 GitHub Actions를 실행하는 팀을 위해 완전하고 프로덕션에 바로 사용할 수 있는 자동 크기 조정 솔루션을 제공합니다.

GitHub는 Kubernetes 인프라가 있는 조직과 Kubernetes 전문 지식이 있는 팀에 ARC를 권장합니다. ARC는 프로비저닝부터 작업 실행, 정리에 이르기까지 클러스터 내 러너의 전체 수명 주기를 처리합니다.

자세한 내용은 [Actions Runner Controller](../../concepts/runners/actions-runner-controller.md)와 [Actions Runner Controller 지원](../../concepts/runners/support-for-arc.md)을 참고하세요.

### GitHub Actions Runner Scale Set Client

GitHub Actions Runner Scale Set Client는 플랫폼 팀, 통합자, 인프라 공급자가 VM, 컨테이너, 온프레미스 인프라, 클라우드 서비스 전반에서 GitHub Actions 러너를 위한 사용자 지정 자동 크기 조정 솔루션을 빌드할 수 있게 해 주는 독립 실행형 Go 기반 모듈이며, Windows, Linux, macOS 플랫폼을 지원합니다.

클라이언트는 스케일 세트에 대한 GitHub API 상호 작용을 오케스트레이션하고 인프라 프로비저닝은 사용자에게 맡깁니다. 사용자는 러너를 만들고, 크기를 조정하고, 제거하는 방법을 정의하고, 유연한 작업 라우팅과 대상 지정을 위해 러너를 여러 레이블로 구성합니다. 이를 통해 조직은 러너 수명 주기 관리를 세밀하게 제어하고 작업 실행에 대한 실시간 원격 분석을 얻을 수 있습니다.

클라이언트는 기본 구성으로 바로 작동하도록 설계되어 팀이 자동 크기 조정을 빠르게 구현할 수 있습니다. 그러나 진정한 강점은 유연성에 있습니다. 클라이언트는 각 조직의 특정 인프라 요구 사항, 규정 준수 제약 조건, 운영 워크플로를 충족하도록 확장하고 사용자 지정할 수 있게 만들어졌습니다. 간단한 크기 조정 로직이 필요하든 복잡한 다중 환경 프로비저닝 전략이 필요하든 클라이언트는 요구 사항에 맞게 조정됩니다.

GitHub Actions Runner Scale Set Client는 오픈 소스 프로젝트입니다. [actions/scaleset 리포지토리](https://github.com/actions/scaleset)에는 시작하는 데 도움이 되는 전체 소스 코드, 포괄적인 문서, 실용적인 예가 포함되어 있습니다. 구현 가이드, 다양한 인프라 시나리오의 샘플 구성, 클라이언트를 여러 프로비저닝 시스템과 통합하는 방법을 보여 주는 참조 아키텍처를 찾을 수 있습니다. 리포지토리에는 클라이언트를 확장하거나 자동 크기 조정 패턴을 커뮤니티와 공유하는 데 관심이 있는 팀을 위한 기여 지침도 포함되어 있습니다.

> **참고:** Runner Scale Set Client는 ARC(Actions Runner Controller)를 대체하지 않습니다. ARC는 여전히 스케일 세트 API의 참조 구현이자 러너의 자동 크기 조정에 권장되는 Kubernetes 솔루션입니다. 대신 이 클라이언트는 같은 스케일 세트 API와 상호 작용해 Kubernetes 외부에서 사용자 지정 자동 크기 조정 솔루션을 빌드하기 위한 보완 도구입니다.

### 자동 크기 조정을 위한 임시 러너

GitHub는 임시 자체 호스팅 러너로 자동 크기 조정을 구현할 것을 권장합니다. 영구 자체 호스팅 러너로 자동 크기 조정을 하는 것은 권장하지 않습니다. 경우에 따라 GitHub는 영구 러너가 종료되는 동안 작업이 할당되지 않는다고 보장할 수 없습니다. 임시 러너의 경우 GitHub가 러너에 하나의 작업만 할당하므로 이를 보장할 수 있습니다.

이 접근 방식을 사용하면 자동화를 사용해 각 작업에 깨끗한 환경을 제공할 수 있으므로 러너를 임시 시스템으로 관리할 수 있습니다. 이렇게 하면 이전 작업의 민감한 리소스 노출을 제한하고, 손상된 러너가 새 작업을 받을 위험을 완화하는 데 도움이 됩니다.

!!! warning "Warning"

    임시 러너의 러너 애플리케이션 로그 파일은 문제 해결 및 진단을 위해 외부 로그 스토리지 솔루션으로 전달해야 합니다. 임시 러너를 배포하는 데 필수는 아니지만, 프로덕션 환경에 임시 러너 자동 크기 조정 솔루션을 배포하기 전에 러너 로그가 외부로 전달되고 보존되도록 하는 것이 좋습니다. 자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](../../how-tos/manage-runners/self-hosted-runners/monitor-and-troubleshoot.md#reviewing-the-self-hosted-runner-application-log-files)을 참고하세요.

환경에 임시 러너를 추가하려면 `config.sh`를 사용해 러너를 등록할 때 `--ephemeral` 매개변수를 포함하세요. 예를 들면 다음과 같습니다.

```shell
./config.sh --url https://github.com/octo-org --token example-token --ephemeral
```

그러면 GitHub Actions 서비스는 러너가 작업 하나를 처리한 후 러너의 등록을 자동으로 취소합니다. 그런 다음 등록이 취소된 후 러너를 초기화하는 자체 자동화를 만들 수 있습니다.

!!! note "Note"

    작업에 특정 유형의 러너에 대한 레이블이 지정되어 있지만 해당 유형과 일치하는 러너를 사용할 수 없는 경우, 작업은 대기열에 추가되는 시점에 즉시 실패하지 않습니다. 대신 24시간 타임아웃 기간이 만료될 때까지 작업이 대기열에 남아 있습니다.

또는 REST API를 사용해 임시 Just-In-Time 러너를 만들 수 있습니다. 자세한 내용은 [자체 호스팅 러너용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/self-hosted-runners)를 참고하세요.

### 자체 호스팅 러너의 러너 소프트웨어 업데이트

기본적으로 자체 호스팅 러너는 새 버전의 러너 소프트웨어를 사용할 수 있을 때마다 자동으로 소프트웨어 업데이트를 수행합니다. 컨테이너에서 임시 러너를 사용하는 경우 새 러너 버전이 릴리스되면 소프트웨어 업데이트가 반복될 수 있습니다. 자동 업데이트를 끄면 자체 일정에 따라 컨테이너 이미지에서 직접 러너 버전을 업데이트할 수 있습니다.

자동 소프트웨어 업데이트를 끄고 소프트웨어 업데이트를 직접 설치하려면 `config.sh`를 사용해 러너를 등록할 때 `--disableupdate` 플래그를 지정하세요. 예를 들면 다음과 같습니다.

```shell
./config.sh --url https://github.com/YOUR-ORGANIZATION --token EXAMPLE-TOKEN --disableupdate
```

자동 업데이트를 비활성화하더라도 러너 버전을 정기적으로 업데이트해야 합니다. GitHub Actions의 새로운 기능에는 GitHub Actions 서비스 *및* 러너 소프트웨어 모두의 변경이 필요합니다. 소프트웨어 업데이트가 없으면 러너가 GitHub Actions의 새로운 기능을 활용하는 작업을 올바르게 처리하지 못할 수 있습니다.

자동 업데이트를 비활성화하는 경우 새 버전을 사용할 수 있게 된 후 63일 이내에 러너 버전을 업데이트해야 합니다. [`actions/runner` 리포지토리](https://github.com/actions/runner/releases)의 릴리스 알림을 구독하는 것이 좋습니다. 자세한 내용은 [알림 구성하기](https://docs.github.com/en/subscriptions-and-notifications/get-started/configuring-notifications#about-custom-notifications)를 참고하세요.

러너 버전을 업데이트에 사용할 수 있게 되는 날짜는 릴리스 날짜와 다를 수 있습니다. 버전의 수명 종료 일정을 확인하려면 [리포지토리](https://docs.github.com/en/rest/actions/self-hosted-runners#get-runner-version-end-of-life-schedule-for-a-repository) 또는 [조직](https://docs.github.com/en/rest/actions/self-hosted-runners#get-runner-version-end-of-life-schedule-for-an-organization)의 REST API 엔드포인트를 사용하세요. `registration_deprecates_at` 날짜는 해당 버전을 사용해 러너를 더 이상 등록할 수 없게 되는 시점입니다. `runtime_deprecates_at` 날짜는 해당 버전의 러너가 더 이상 작업을 받을 수 없게 되는 시점입니다. `null` 값은 현재 예정된 날짜가 없음을 의미합니다.

최신 러너 버전을 설치하는 방법에 대한 지침은 [최신 릴리스](https://github.com/actions/runner/releases)의 설치 지침을 참고하세요.

!!! warning "Warning"

    새 주, 부 또는 패치 버전을 사용할 수 있게 된 후 63일 이내에 러너를 업데이트하지 않으면 GitHub Actions 서비스가 해당 러너에 작업을 할당하지 않습니다. 중요한 보안 업데이트가 필요한 경우 러너가 업데이트될 때까지 서비스가 작업을 할당하지 않습니다.

### 자동 크기 조정을 위한 웹훅

[`workflow_job`](https://docs.github.com/en/webhooks/webhook-events-and-payloads#workflow_job) 웹훅에서 받은 페이로드를 사용해 자체 자동 크기 조정 환경을 만들 수 있습니다. 이 웹훅은 리포지토리, 조직, 엔터프라이즈 수준에서 사용할 수 있으며, 이 이벤트의 페이로드에는 워크플로 작업 수명 주기의 단계에 해당하는 `action` 키가 포함됩니다. 예를 들면 작업이 `queued`, `in_progress`, `completed`일 때입니다. 그런 다음 이러한 웹훅 페이로드에 대응하는 자체 크기 조정 자동화를 만들어야 합니다.

- `workflow_job` 웹훅에 대한 자세한 내용은 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#workflow_job)를 참고하세요.
- 웹훅을 사용하는 방법을 알아보려면 [웹훅 문서](https://docs.github.com/en/webhooks)를 참고하세요.

> **참고:** 이 접근 방식은 크기 조정 결정을 내리는 데 웹훅 전달의 적시성에 의존하므로 지연과 안정성 문제가 발생할 수 있습니다. 대규모 자동 크기 조정 시나리오에는 Actions Controller 또는 Scale Set Client를 사용하는 것을 고려하세요.

### 인증 요구 사항

[API](https://docs.github.com/en/rest/actions/self-hosted-runners)를 사용해 리포지토리 및 조직 자체 호스팅 러너를 등록하고 삭제할 수 있습니다. API에 인증하기 위해 자동 크기 조정 구현에서 액세스 토큰이나 GitHub 앱을 사용할 수 있습니다.

액세스 토큰에는 다음 범위가 필요합니다.

- 비공개 리포지토리의 경우 [`repo` 범위](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes)가 있는 액세스 토큰을 사용하세요.
- 공개 리포지토리의 경우 [`public_repo` 범위](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes)가 있는 액세스 토큰을 사용하세요.
- 조직의 경우 [`admin:org` 범위](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes)가 있는 액세스 토큰을 사용하세요.

GitHub App을 사용해 인증하려면 다음 권한을 할당해야 합니다.

- 리포지토리의 경우 `administration` 권한을 할당하세요.
- 조직의 경우 `organization_self_hosted_runners` 권한을 할당하세요.

[API](https://docs.github.com/en/rest/actions/self-hosted-runners)를 사용해 엔터프라이즈 자체 호스팅 러너를 등록하고 삭제할 수 있습니다. API에 인증하기 위해 자동 크기 조정 구현에서 액세스 토큰을 사용할 수 있습니다.

액세스 토큰에는 `manage_runners:enterprise` 범위가 필요합니다.

## 통신

자체 호스팅 러너는 GitHub에 연결해 작업 할당을 받고 러너 애플리케이션의 새 버전을 다운로드합니다.

GitHub Actions 러너 애플리케이션은 오픈 소스입니다. [runner](https://github.com/actions/runner) 리포지토리에서 기여하고 이슈를 제출할 수 있습니다.  새 버전이 릴리스되면 러너 애플리케이션은 러너에 작업이 할당될 때, 또는 러너에 작업이 할당되지 않은 경우 릴리스 후 일주일 이내에 자동으로 업데이트됩니다.

### GitHub와의 통신 요구 사항

- GitHub Actions 작업을 수락하고 실행하려면 호스트 머신에서 자체 호스팅 러너 애플리케이션이 실행 중이어야 합니다.
- 호스트 머신에는 초당 최소 70킬로비트의 업로드 및 다운로드 속도를 갖춘 적절한 네트워크 액세스가 있어야 합니다.
- 호스트 머신은 포트 443을 통해 아웃바운드 HTTPS 연결을 만들 수 있어야 합니다.
- 자체 호스팅 러너에 할당된 워크플로의 기능에 따라 호스트 머신은 아래에 나열된 GitHub 도메인과 통신할 수 있어야 합니다.

### 기능별 액세스 가능한 도메인

!!! note "Note"

    나열된 도메인 중 일부는 `CNAME` 레코드를 사용해 구성됩니다. 일부 방화벽에서는 모든 `CNAME` 레코드에 대한 규칙을 재귀적으로 추가해야 할 수 있습니다. `CNAME` 레코드는 향후 변경될 수 있으며 나열된 도메인만 일정하게 유지됩니다.

**필수 작업에 필요:**

```shell
github.com
api.github.com
*.actions.githubusercontent.com
```

**액션 다운로드에 필요:**

```shell
codeload.github.com
```

**작업 요약, 로그, 워크플로 아티팩트, 캐시의 업로드/다운로드에 필요:**

```shell
results-receiver.actions.githubusercontent.com
*.blob.core.windows.net
```

**러너 버전 업데이트에 필요:**

```shell
objects.githubusercontent.com
objects-origin.githubusercontent.com
github-releases.githubusercontent.com
github-registry-files.githubusercontent.com
```

**OIDC 토큰 검색에 필요:**

```shell
*.actions.githubusercontent.com
```

**GitHub Packages에서 패키지 또는 컨테이너를 다운로드하거나 GitHub Packages에 게시하는 데 필요:**

```shell
*.pkg.github.com
pkg-containers.githubusercontent.com
ghcr.io
```

**Git Large File Storage에 필요**

```shell
github-cloud.githubusercontent.com
github-cloud.s3.amazonaws.com
```

**Dependabot 업데이트 작업에 필요**

```shell
dependabot-actions.githubapp.com
```

**릴리스 자산 다운로드에 필요:**

```shell
release-assets.githubusercontent.com
```

**VNet에 필요:**

```shell
api.snapcraft.io
*.core.windows.net
```

또한 워크플로에서 다른 네트워크 리소스에 대한 액세스가 필요할 수 있습니다.

GitHub 조직 또는 엔터프라이즈 계정에 IP 주소 허용 목록을 사용하는 경우 자체 호스팅 러너의 IP 주소를 허용 목록에 추가해야 합니다. GitHub Enterprise Cloud 문서의 [조직에 허용되는 IP 주소 관리하기](https://docs.github.com/en/enterprise-cloud@latest/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/managing-allowed-ip-addresses-for-your-organization#using-github-actions-with-an-ip-allow-list) 또는 [엔터프라이즈에서 보안 설정 정책 적용하기](https://docs.github.com/en/enterprise-cloud@latest/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-security-settings-in-your-enterprise)를 참고하세요.
