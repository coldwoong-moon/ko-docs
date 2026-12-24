<!-- 원문: https://docs.docker.com/scout/release-notes/platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout 릴리스 노트

이 페이지에는 Docker Scout 릴리스의 새 기능, 개선 사항, 알려진 문제, 버그 수정에 관한 정보가 있습니다. 이 릴리스 노트는 Dashboard를 포함한 Docker Scout 플랫폼을 다룹니다. CLI 릴리스 노트는 [Docker Scout CLI 릴리스 노트](https://docs.docker.com/scout/release-notes/cli/)를 참고하세요.

## Q2 2026

### 2026-09-01

다음 Docker Scout 기능이 폐지되었습니다.

- 알림: 새로 공개된 CVE에 대한 제품 내 알림과 이메일 알림입니다. 푸시 알림 없이 취약점과 정책 결과를 표시하려면 `docker scout cves` 또는 `docker scout policy`를 CI 파이프라인에 통합하세요.
- 네이티브 Amazon ECR 통합: 지속적인 폴링을 위해 [`docker scout watch`](../integrations/registry.md)를 사용하거나 Scout를 CI 파이프라인에 통합하면 ECR을 계속 사용할 수 있습니다.
- 네이티브 Azure Container Registry 통합: ECR과 같은 옵션을 사용하여 ACR을 계속 사용할 수 있습니다.
- Dashboard의 Policies 페이지: `docker scout policy` 명령이 정책 평가를 위한 더 많은 옵션과 함께 이 페이지를 대체합니다. 로컬이나 CI에서, 사용자 지정 Rego 정책에 대해 또는 OCI 번들을 사용하여 평가를 실행할 수 있습니다. [정책 평가하기](../policy/local.md)를 참고하세요.
- SonarQube 통합.

### 2026-07-30

다음 Docker Scout 기능이 폐지되었습니다.

- Slack 통합: 푸시 알림 없이 취약점과 정책 결과를 표시하려면 `docker scout cves` 또는 `docker scout policy`를 CI 파이프라인에 통합하세요.

### 2026-07-01

다음 Docker Scout 기능이 폐지되었습니다.

- 상태 점수와 Scout Everywhere: Docker Hub와 Docker Desktop은 더 이상 상태 점수나 상시 작동하는 Scout 환경을 표시하지 않습니다. 취약점과 정책을 간단히 요약해 보려면 `docker scout quickview`를 사용하세요. 이는 `docker scout policy`, `docker scout quickview`, `docker scout compare`가 로컬에서 보고하는 상태 점수와는 관련이 없습니다. [상태 점수](../policy/local.md#health-score)를 참고하세요.
- Sysdig 통합: Sysdig 런타임 환경 통합이 제거되었습니다.
- GitHub 소스 코드 관리 통합: 기본 이미지 업데이트에는 GitHub Dependabot으로 마이그레이션하고, 이미지와 소스를 연결하려면 `--provenance=mode=max`로 빌드하세요.

다음 기능은 사용 중단되었으며 2026년 7월 30일에 폐지됩니다.

- Slack 통합: Slack 채널로 보내는 취약점 및 정책 준수 알림입니다.

다음 기능은 사용 중단되었으며 2026년 9월 1일에 폐지됩니다.

- 알림: 새로 공개된 CVE에 대한 제품 내 알림과 이메일 알림입니다.
- Amazon ECR 통합: ECR 레지스트리에 푸시된 이미지를 자동으로 분석했습니다.
- Azure Container Registry 통합: ACR 레지스트리에 푸시된 이미지를 자동으로 분석했습니다.
- Dashboard의 Policies 페이지: Docker Scout Dashboard에서 정책 준수를 추적하는 시각적 인터페이스를 제공했습니다.
- SonarQube 통합.

## Q4 2024

2024년 4분기에 릴리스된 새 기능과 개선 사항입니다.

### 2024-10-09

정책 평가(Policy Evaluation)가 얼리 액세스에서 정식 출시로 전환되었습니다.

Docker Scout Dashboard UI 변경 사항은 다음과 같습니다.

- 이제 Docker Scout Dashboard에서 정책 카드를 선택하면 정책 결과 페이지 대신 정책 세부 정보 페이지가 열립니다.
- 이제 정책 결과 페이지와 정책 세부 정보 측면 패널은 읽기 전용입니다. 정책 작업(편집, 비활성화, 삭제)은 이제 정책 세부 정보 페이지에서 수행할 수 있습니다.

## Q3 2024

2024년 3분기에 릴리스된 새 기능과 개선 사항입니다.

### 2024-09-30

이 릴리스에서는 사용자 지정 정책의 작동 방식을 변경했습니다. 이전에는 기본 제공 정책을 복사하여 사용자 지정 정책을 만들었습니다. 이제는 템플릿 역할을 하는 **정책 유형**의 기본 정책을 편집하여 정책을 사용자 지정할 수 있습니다. Docker Scout의 기본 정책도 이러한 유형을 기반으로 구현됩니다.

자세한 내용은 [정책 유형](../policy/index.md#policy-types)을 참고하세요.

### 2024-09-09

이 릴리스에서는 Docker Scout에서 상태 점수를 계산하는 방식이 바뀝니다. 이제 상태 점수 계산에 조직에서 구성한 선택적 정책과 사용자 지정 정책이 고려됩니다.

즉, 기본 정책을 활성화, 비활성화 또는 사용자 지정한 경우 이제 Docker Scout는 조직 이미지의 상태 점수를 계산할 때 해당 정책을 고려합니다.

조직에서 아직 Docker Scout를 활성화하지 않았다면 상태 점수는 기본 제공 정책을 기준으로 계산됩니다.

### 2024-08-13

이 릴리스에서는 기본 제공 정책을 Docker Scout 상태 점수 평가에 사용되는 정책 구성에 맞게 변경합니다.

이제 기본으로 제공되는 정책은 다음과 같습니다.

- **No high-profile vulnerabilities**
- **No fixable critical or high vulnerabilities**
- **Approved Base Images**
- **Default non-root user**
- **Supply chain attestations**
- **Up-to-Date Base Images**
- **No AGPL v3 licenses**

이제 이러한 정책의 구성은 상태 점수 계산에 사용되는 구성과 같습니다. 이전에는 기본 제공 정책의 구성이 상태 점수 정책과 달랐습니다.

## Q2 2024

2024년 2분기에 릴리스된 새 기능과 개선 사항입니다.

### 2024-06-27

이 릴리스에서는 Docker Scout Dashboard에 **예외**에 대한 초기 지원을 도입합니다. 예외를 사용하면 VEX 문서를 사용하여 이미지에서 발견된 취약점(오탐)을 숨길 수 있습니다. VEX 문서를 이미지에 증명으로 첨부하거나 이미지 파일 시스템에 포함하면 Docker Scout가 자동으로 VEX 진술을 감지하여 이미지 분석 결과에 반영합니다.

새로운 [Exceptions 페이지](https://scout.docker.com/reports/vex/)는 조직의 이미지에 영향을 주는 모든 예외를 나열합니다. Docker Scout Dashboard의 이미지 보기로 이동하여 특정 이미지에 적용되는 모든 예외를 확인할 수도 있습니다.

자세한 내용은 [취약점 예외 관리하기](../explore/exceptions.md)를 참고하세요.

### 2024-05-06

Prometheus로 Docker Scout의 데이터를 스크레이핑하여 Grafana로 자체 취약점 및 정책 대시보드를 만들 수 있는 새로운 HTTP 엔드포인트입니다. 자세한 내용은 [Docker Scout 메트릭 익스포터](../explore/metrics-exporter.md)를 참고하세요.

## Q1 2024

2024년 1분기에 릴리스된 새 기능과 개선 사항입니다.

### 2024-03-29

이제 **No high-profile vulnerabilities** 정책이 `xz` 백도어 취약점 [CVE-2024-3094](https://scout.docker.com/v/CVE-2024-3094)를 보고합니다. Docker 조직에서 백도어가 있는 버전의 `xz/liblzma`를 포함하는 이미지는 **No high-profile vulnerabilities** 정책을 준수하지 않는 것으로 처리됩니다.

### 2024-03-20

이제 **No fixable critical or high vulnerabilities** 정책이 **Fixable vulnerabilities only** 구성 옵션을 지원합니다. 이 옵션으로 수정 버전이 있는 취약점만 표시할지 여부를 결정할 수 있습니다.

### 2024-03-14

**All critical vulnerabilities** 정책을 제거했습니다. **No fixable critical or high vulnerabilities** 정책이 비슷한 기능을 제공하며, 앞으로 더 폭넓은 사용자 지정이 가능하도록 업데이트될 예정이므로 제거된 **All critical vulnerabilities** 정책은 더 이상 필요하지 않습니다.

### 2024-01-26

**Azure Container Registry** 통합이 [얼리 액세스](../../release-lifecycle.md#early-access-ea)에서 [정식 출시](../../release-lifecycle.md#general-availability-ga)로 전환되었습니다.

자세한 내용과 설정 지침은 Azure Container Registry 통합하기를 참고하세요.

### 2024-01-23

빌드에 허용할 기본 이미지를 제한할 수 있는 새로운 **Approved Base Images** 정책입니다. 허용되는 기본 이미지는 패턴으로 정의합니다. 이미지 참조가 지정된 패턴과 일치하지 않는 기본 이미지가 있으면 정책이 실패합니다.

### 2024-01-12

기본적으로 전체 시스템 관리 권한을 가진 `root` 슈퍼유저로 실행되는 이미지를 표시하는 새로운 **Default non-root user** 정책입니다. 이미지에 root가 아닌 기본 사용자를 지정하면 런타임 보안을 강화하는 데 도움이 됩니다.

### 2024-01-11

Docker Scout를 소스 코드 관리와 통합하는 새로운 GitHub 앱과 정책 준수를 개선하는 데 도움이 되는 조치 기능의 [베타](../../release-lifecycle.md#beta) 출시입니다.

조치(remediation)는 정책 평가 결과를 바탕으로 준수 상태를 개선하는 방법에 관한 상황별 권장 작업을 제공하는 Docker Scout의 새로운 기능입니다.

GitHub 통합은 조치 기능을 강화합니다. 통합을 활성화하면 Docker Scout가 분석 결과를 소스에 연결할 수 있습니다. 이미지가 빌드되는 방식에 관한 이러한 추가 컨텍스트는 더 정확하고 나은 권장 사항을 생성하는 데 사용됩니다.

정책 준수를 개선하는 데 도움이 되도록 Docker Scout가 제공할 수 있는 권장 사항의 유형에 대한 자세한 내용은 Dashboard 사용하기를 참고하세요.

소스 저장소에 Docker Scout GitHub 앱의 권한을 부여하는 방법에 대한 자세한 내용은 Docker Scout와 GitHub 통합하기를 참고하세요.

## Q4 2023

2023년 4분기에 릴리스된 새 기능과 개선 사항입니다.

### 2023-12-20

**Azure Container Registry** 통합이 [베타](../../release-lifecycle.md#beta)에서 [얼리 액세스](../../release-lifecycle.md#early-access-ea)로 전환되었습니다.

자세한 내용과 설정 지침은 Azure Container Registry 통합하기를 참고하세요.

### 2023-12-06

새로운 [SonarQube](https://www.sonarsource.com/products/sonarqube/) 통합과 관련 정책입니다. SonarQube는 코드 품질을 지속적으로 검사하는 오픈 소스 플랫폼입니다. 이 통합을 사용하면 SonarQube의 품질 게이트를 Docker Scout의 정책 평가로 추가할 수 있습니다. 통합을 활성화하고 이미지를 푸시하면 새로운 **SonarQube quality gates passed** 정책에 SonarQube 품질 게이트 조건이 표시됩니다.

### 2023-12-01

Docker Scout가 ACR 저장소의 이미지를 자동으로 풀하고 분석할 수 있게 하는 새로운 **Azure Container Registry**(ACR) 통합의 [베타](../../release-lifecycle.md#beta) 릴리스입니다.

이 통합과 시작 방법에 대해 자세히 알아보려면 Azure Container Registry 통합하기를 참고하세요.

### 2023-11-21

기본 제공 정책을 원하는 대로 조정하거나, 요구 사항에 맞지 않으면 완전히 비활성화할 수 있는 새로운 **구성 가능한 정책** 기능입니다. 조직에 맞게 정책을 조정하는 방법의 예는 다음과 같습니다.

- 취약점 관련 정책이 사용하는 심각도 임곗값 변경
- "high-profile vulnerabilities" 목록 사용자 지정
- "copyleft"로 표시할 소프트웨어 라이선스 추가 또는 제거

자세한 내용은 구성 가능한 정책을 참고하세요.

### 2023-11-10

이미지가 SBOM 및 출처 증명과 함께 빌드되었는지 추적하는 데 도움이 되는 새로운 **Supply chain attestations** 정책입니다. 이미지에 증명을 추가하는 것은 공급망 관리를 개선하는 좋은 첫 단계이며, 더 많은 작업을 하기 위한 전제 조건인 경우가 많습니다.

### 2023-11-01

위험하다고 널리 알려진 취약점을 엄선한 목록에 아티팩트가 해당하지 않도록 보장하는 새로운 **No high-profile vulnerabilities** 정책입니다.

### 2023-10-04

Docker Scout의 정식 출시(GA) 릴리스입니다.

이 릴리스에는 다음과 같은 새 기능이 포함되어 있습니다.

- [정책 평가](#policy-evaluation)(얼리 액세스)
- [Amazon ECR 통합](#amazon-ecr-integration)
- [Sysdig 통합](#sysdig-integration)
- [JFrog Artifactory 통합](#jfrog-artifactory-integration)

#### 정책 평가

정책 평가는 소프트웨어 무결성을 보장하고 시간 경과에 따른 아티팩트의 상태를 추적하는 데 도움이 되는 얼리 액세스 기능입니다. 이 릴리스에는 모든 조직에 기본적으로 활성화되는 네 가지 기본 제공 정책이 포함되어 있습니다.

- **Base images not up-to-date**는 기본 이미지가 오래되어 업데이트가 필요한지 평가합니다. 최신 기본 이미지는 환경을 안정적이고 안전하게 유지하는 데 도움이 됩니다.
- **Critical and high vulnerabilities with fixes**는 이미지에 심각도가 치명적이거나 높은 취약점이 있고 업그레이드할 수 있는 수정 버전이 있는지 보고합니다.
- **All critical vulnerabilities**는 이미지에서 발견된 심각도가 치명적인 모든 취약점을 찾습니다.
- **Packages with AGPLv3, GPLv3 license**는 이미지에 사용된, 원치 않을 수 있는 카피레프트 라이선스를 찾아내는 데 도움이 됩니다.

Docker Scout Dashboard와 `docker scout policy` CLI 명령을 사용하여 이미지의 정책 상태를 확인하고 평가할 수 있습니다. 자세한 내용은 [정책 평가 문서](../policy/index.md)를 참고하세요.

#### Amazon ECR 통합

새로운 Amazon Elastic Container Registry(ECR) 통합을 사용하면 ECR 저장소에 호스팅된 이미지를 분석할 수 있습니다.

계정에 필요한 AWS 리소스를 부트스트랩하는 사전 구성된 CloudFormation 스택 템플릿을 사용하여 통합을 설정합니다. Docker Scout는 레지스트리에 푸시하는 이미지를 자동으로 분석하며, 컨테이너 이미지 자체가 아니라 이미지 내용에 관한 메타데이터만 저장합니다.

이 통합은 저장소를 추가하고, 특정 저장소에 Docker Scout를 활성화하고, 필요한 경우 통합을 제거하는 간단한 절차를 제공합니다. 자세한 내용은 Amazon ECR 통합 문서를 참고하세요.

#### Sysdig 통합

새로운 Sysdig 통합은 Kubernetes 런타임 환경에 대한 실시간 보안 인사이트를 제공합니다.

이 통합을 활성화하면 프로덕션 워크로드를 실행하는 데 사용되는 이미지의 위험을 해결하고 우선순위를 정하는 데 도움이 됩니다. 또한 VEX 문서를 사용하여 메모리에 로드되지 않는 프로그램의 취약점을 자동으로 제외함으로써 모니터링 노이즈를 줄이는 데도 도움이 됩니다.

자세한 내용은 [Scout 플랫폼 릴리스 노트](#2026-07-01)를 참고하세요.

#### JFrog Artifactory 통합

새로운 JFrog Artifactory 통합을 사용하면 Artifactory 레지스트리에서 이미지를 자동으로 분석할 수 있습니다.

이 통합에서는 이미지 데이터의 무결성을 유지하면서 새 이미지를 폴링하고, 분석을 수행하고, 결과를 Docker Scout에 업로드하는 Docker Scout Artifactory 에이전트를 배포합니다.

#### 알려진 제한 사항

- 이미지 분석은 Linux 이미지에서만 작동합니다
- Docker Scout는 압축된 크기가 12GB를 초과하는 이미지를 처리할 수 없습니다
- 이미지 SBOM 생성(이미지 분석의 일부)에는 4분의 타임아웃 제한이 있습니다
