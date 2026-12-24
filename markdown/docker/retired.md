<!-- 원문: https://docs.docker.com/retired/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용 중단 및 종료된 Docker 제품과 기능

이 문서에서는 사용 중단되었거나, 종료되었거나, 이관된 Docker 기능, 제품, 오픈 소스 프로젝트를 개괄합니다.

!!! note "Note"

    이 페이지에서는 사용 중단 및 제거된 Docker Engine 기능을 다루지 않습니다. 사용 중단된 Docker Engine 기능의 자세한 목록은 [Docker Engine 사용 중단 기능 문서](engine/deprecated.md)를 참고하세요.

## 제품과 기능

Docker, Inc.는 사용 중단되었거나 종료된 다음 기능을 더 이상 지원하지 않습니다. 서드 파티로 이관된 프로젝트는 새 메인테이너로부터 계속 업데이트를 받습니다.

### Docker Machine

Docker Machine은 가상 머신과 클라우드 공급자를 포함한 다양한 플랫폼에서 Docker 호스트를 프로비저닝하고 관리하는 도구였습니다. 더 이상 유지 관리되지 않으며, 지원되는 플랫폼에서 [Docker Desktop](desktop/index.md)이나 [Docker Engine](engine/index.md)을 직접 사용하는 것이 좋습니다. 호스트를 생성하고 구성하는 Machine의 방식은 Docker Desktop과 더 긴밀하게 통합되는 최신 워크플로로 대체되었습니다.

### Docker Toolbox

Docker Toolbox는 Docker Desktop을 실행할 수 없는 구형 시스템에서 사용되었습니다. Docker Machine, Docker Engine, Docker Compose를 하나의 설치 프로그램으로 묶어 제공했습니다. Toolbox는 더 이상 유지 관리되지 않으며, 현재 시스템에서는 사실상 [Docker Desktop](desktop/index.md)으로 대체되었습니다. 오래된 문서나 커뮤니티 튜토리얼에 Docker Toolbox가 가끔 언급되지만 새로 설치할 때는 권장하지 않습니다.

### Docker Cloud 통합

Docker는 이전에 컨테이너 워크플로를 간소화하기 위해 Amazon의 Elastic Container Service(ECS)와 Azure Container Instances(ACI)용 통합을 제공했습니다. 이러한 통합은 사용 중단되었으며, 이제 네이티브 클라우드 도구나 서드 파티 솔루션을 사용해 워크로드를 관리해야 합니다. 플랫폼별 또는 범용 오케스트레이션 도구로 옮겨 가면서 특화된 Docker Cloud 통합의 필요성이 줄었습니다.

이러한 통합의 관련 문서는 [Compose CLI 저장소](https://github.com/docker-archive/compose-cli/tree/main/docs)에서 계속 볼 수 있습니다.

### Docker Enterprise Edition

Docker Enterprise Edition(EE)은 대규모 컨테이너 환경을 배포하고 관리하기 위한 Docker의 상용 플랫폼이었습니다. 2019년에 Mirantis가 인수했으며, 엔터프라이즈 수준의 기능을 찾는 사용자는 이제 Mirantis Kubernetes Engine이나 Mirantis가 제공하는 다른 제품을 살펴볼 수 있습니다. Docker EE에 있던 기술과 기능의 상당 부분이 Mirantis 제품군에 흡수되었습니다.

!!! tip "Tip"

    현재 Docker가 제공하는 엔터프라이즈 수준의 기능에 대한 정보는 [Docker Business 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsRetired)을 참고하세요.

### Docker Data Center와 Docker Trusted Registry

Docker Data Center(DDC)는 Docker Universal Control Plane(UCP)과 Docker Trusted Registry(DTR)를 아우르는 포괄적인 용어였습니다. 이러한 구성 요소는 엔터프라이즈 환경에서 컨테이너, 보안, 레지스트리 서비스를 관리하기 위한 풀스택 솔루션을 제공했습니다. Docker Enterprise 인수 이후 현재는 Mirantis 포트폴리오에 속해 있습니다. DDC, UCP, DTR에 대한 언급을 여전히 접하는 사용자는 Mirantis 문서에서 이에 상응하는 최신 제품에 대한 안내를 참고하세요.

### Dev Environments

Dev Environments는 개발자가 개발 환경을 빠르게 시작할 수 있도록 Docker Desktop에 도입된 기능이었습니다. 사용 중단되었으며 Docker Desktop 버전 4.42 이상에서 제거되었습니다. Docker Compose를 사용하거나 특정 프로젝트 요구 사항에 맞춘 사용자 지정 구성을 만들어 비슷한 워크플로를 구현할 수 있습니다.

### Docker Desktop 샌드박스

Docker Desktop 샌드박스를 사용하면 `docker sandbox` 명령을 통해 격리된 마이크로VM에서 AI 코딩 에이전트를 실행할 수 있었습니다. `docker sandbox` 플러그인은 Docker Desktop 4.80.0에서 제거되었습니다. 대신 독립 실행형 [`sbx` CLI](sandboxes-cli/index.md)를 사용하세요.

### Docker Scout 기능

다음 Docker Scout 기능은 종료되었거나 사용 중단되었습니다. 자세한 내용은 [Scout 플랫폼 릴리스 노트](https://docs.docker.com/scout/release-notes/platform/)를 참고하세요.

- 상태 점수와 Scout Everywhere: 정책 준수 여부에 따라 Docker Hub 이미지에 A부터 F까지 등급을 매겨 Docker Hub 전반에 표시했습니다. 2026년 7월 1일에 종료되었습니다.
- Sysdig 통합: Sysdig API를 통해 클러스터에서 실행 중인 이미지를 감지했습니다. 2026년 7월 1일에 종료되었습니다.
- GitHub 소스 코드 관리 통합: 이미지를 소스 저장소에 연결하고 PR을 통해 기본 이미지 업데이트를 자동화했습니다. 2026년 7월 1일에 종료되었습니다. 기본 이미지 업데이트에는 `package-ecosystem: "docker"`를 지정한 [GitHub Dependabot](https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuring-dependabot-version-updates)을 사용하세요. 이미지와 소스를 연결하려면 `--provenance=mode=max`로 빌드하세요. 이 종료는 CI 파이프라인용 [`docker/scout-action`](https://github.com/docker/scout-action) GitHub Action에 영향을 주지 않습니다.
- Slack 통합: 취약점 및 정책 준수 알림을 Slack 채널로 보냈습니다. 2026년 7월 30일에 종료되었습니다.
- 알림: 새로 공개된 CVE를 제품 내에서와 이메일로 사용자에게 알렸습니다. 2026년 9월 1일에 종료되었습니다. 푸시 알림 없이 CVE와 정책 결과를 표시하려면 `docker scout cves` 또는 `docker scout policy`를 CI 파이프라인에 통합하세요.
- 네이티브 Amazon ECR 통합: CloudFormation 스택을 사용해 ECR 레지스트리에 푸시된 이미지를 자동으로 분석했습니다. 2026년 9월 1일에 종료되었습니다. Docker Scout는 [`docker scout watch`](scout/integrations/registry.md)를 통해 ECR을 계속 지원합니다.
- 네이티브 Azure Container Registry 통합: ARM 템플릿을 사용해 ACR 레지스트리에 푸시된 이미지를 자동으로 분석했습니다. 2026년 9월 1일에 종료되었습니다. Docker Scout는 [`docker scout watch`](scout/integrations/registry.md)를 통해 ACR을 계속 지원합니다.
- Dashboard의 Policies 페이지: `docker scout policy` CLI는 계속 동작합니다. 2026년 9월 1일에 종료되었습니다. [정책 평가](scout/policy/local.md)를 참고하세요.
- SonarQube 통합: SonarQube 품질 게이트 결과를 Docker Scout 정책으로 표시했습니다. 2026년 9월 1일에 종료되었습니다.

### GitHub Copilot 확장

Docker for GitHub Copilot 확장은 Docker 기능을 GitHub Copilot Chat과 통합해, 개발자가 대화형 프롬프트로 애플리케이션을 컨테이너화하고, Docker 자산을 생성하고, 취약점을 분석하도록 도왔습니다. 이 확장은 GitHub Marketplace에서 얼리 액세스로 제공되었습니다. GitHub가 [Copilot Extensions를 사용 중단](https://github.blog/changelog/2025-09-24-deprecate-github-copilot-extensions-github-apps/)하면서 Docker for GitHub Copilot 확장도 종료되었습니다. AI 지원 Docker 워크플로를 찾고 있다면 Docker MCP Toolkit과 MCP Catalog를 살펴보거나 Docker Desktop과 Docker CLI에서 Gordon을 사용하세요.

### Enhanced Service Account 추가 기능

Enhanced Service Account 추가 기능은 Docker Hub에 접근하는 자동화된 워크플로와 서비스 계정에 등급별 풀 속도 제한을 제공했습니다.

Docker는 [조직 액세스 토큰(OAT)](security/access-tokens/organization-access-tokens.md)으로 전환할 것을 권장합니다. OAT는 세분화된 저장소 권한, 토큰 만료, 향상된 보안 감사와 함께 Docker Hub에 대한 안전한 프로그래밍 방식 접근을 제공합니다. OAT는 Docker Team 및 Business 구독에 포함되어 있으며, 별도의 추가 기능을 구매하지 않아도 비슷한 기능을 제공합니다.

### Docker Hub 자동 빌드

Docker Hub 자동 빌드는 외부 저장소의 소스 코드로 Docker 이미지를 빌드하고 빌드된 이미지를 Docker 저장소에 자동으로 푸시할 수 있게 해 주는 Docker Hub의 기능이었습니다. 이 기능은 사용 중단되었으며 2027년 4월 1일에 제거될 예정입니다.

### Docker Content Trust(DCT)

Docker Content Trust(DCT)와 `notary.docker.io`의 Notary v1 서비스는 완전히 종료됩니다. `DOCKER_CONTENT_TRUST=1`을 설정하거나 `docker trust` 명령을 사용한 적이 없다면 이 변경은 영향을 주지 않습니다. 이 서비스는 7월과 8월의 일시 중단(brownout) 기간을 거쳐 2026년 12월 8일에 완전히 종료됩니다. 일정, 마이그레이션 안내, Sigstore/Cosign 및 Notation 같은 최신 대안은 [Docker Content Trust 종료 및 마이그레이션 블로그 게시물](https://www.docker.com/blog/docker-content-trust-retirement-and-migration-guidance/)을 참고하세요.

## 오픈 소스 프로젝트

원래 Docker가 유지 관리하던 여러 오픈 소스 프로젝트가 보관 처리되거나, 중단되거나, 다른 메인테이너나 조직으로 이관되었습니다.

### Registry(현재 CNCF Distribution)

Docker Registry는 컨테이너 이미지 레지스트리의 오픈 소스 구현체였습니다. 2019년에 Cloud Native Computing Foundation(CNCF)에 기증되었으며 "Distribution"이라는 이름으로 유지 관리되고 있습니다. 지금도 컨테이너 이미지를 관리하고 배포하는 데 초석이 되고 있습니다.

[CNCF Distribution](https://github.com/distribution/distribution)

### Docker Compose v1(Compose v2로 대체됨)

다중 컨테이너 애플리케이션을 정의하는 Python 기반 도구인 Docker Compose v1(`docker-compose`)은 Go로 작성되고 Docker CLI와 통합되는 Compose v2(`docker compose`)로 대체되었습니다. Compose v1은 더 이상 유지 관리되지 않으므로 Compose v2로 마이그레이션해야 합니다.

[Compose v2 문서](compose/index.md)

### Docker SBOM CLI 플러그인

Docker SBOM CLI 플러그인은 컨테이너 이미지의 소프트웨어 자재 명세서(SBOM)를 생성하고 보는 `docker sbom` 명령을 제공했습니다. 이 플러그인은 중단되었습니다. SBOM을 생성하고 검사하려면 [`docker scout sbom`](reference/cli/docker/scout/sbom.md)을 사용하세요.

[마이그레이션 안내는 Docker SBOM CLI 플러그인 릴리스 노트를 참고하세요](https://github.com/docker/sbom-cli-plugin/releases/tag/v0.7.0)

### InfraKit

InfraKit은 선언적 인프라를 관리하고 컨테이너 배포를 자동화하도록 설계된 오픈 소스 도구 모음이었습니다. 현재 보관 처리되었으며, 인프라 프로비저닝과 오케스트레이션에는 Terraform 같은 도구를 살펴보는 것이 좋습니다.

[InfraKit GitHub 저장소](https://github.com/docker/infrakit)

### Docker Notary(현재 CNCF Notary)

Docker Notary는 컨테이너 콘텐츠에 서명하고 진위를 검증하는 시스템이었습니다. 2017년에 CNCF에 기증되었으며 "Notary"라는 이름으로 계속 개발되고 있습니다. 안전한 콘텐츠 검증이 필요하면 CNCF Notary 프로젝트를 참고하세요.

[CNCF Notary](https://github.com/notaryproject/notary)

### SwarmKit

SwarmKit은 컨테이너 배포를 위한 오케스트레이션을 제공해 Docker Swarm 모드를 구동합니다. Swarm 모드는 여전히 동작하지만 Kubernetes 기반 솔루션이 선호되면서 개발 속도가 느려졌습니다. 컨테이너 오케스트레이션 옵션을 평가하고 있다면 SwarmKit이 최신 워크로드 요구 사항을 충족하는지 조사해 보세요.

[SwarmKit GitHub 저장소](https://github.com/docker/swarmkit)
