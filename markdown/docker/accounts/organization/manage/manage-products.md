<!-- 원문: https://docs.docker.com/accounts/organization/manage/manage-products/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 제품의 사용량 및 접근 관리하기

**구독:** Team, Business<br>
**대상:** 관리자

이 페이지에서는 조직 구성원의 제품 접근과 사용량을 제어하고 모니터링하는 방법을 알아봅니다.

## 제품 접근과 사용량의 동작 방식

구성원은 시트, 라이선스, 그리고 구성한 제어를 통해 제품에 접근할 수 있습니다.

- 구성원은 Docker Team 또는 Business [구독](../../../subscription-billing/plans/index.md)에서 시트 하나를 사용합니다. 시트에는 Docker Desktop과 Docker Hub 같은 요금제의 제품이 포함됩니다.
- 일부 제품에는 팀이나 구성원에게 할당하는 별도의 [라이선스](manage-licenses.md)가 필요합니다.
- 구성원이 시트나 라이선스를 받은 후에는 이 페이지의 제어가 각 제품에서 할 수 있는 일을 결정합니다. 예를 들어 풀할 수 있는 Hub 이미지, Scout가 분석하는 저장소, Docker Desktop에서 Docker Offload v1을 사용할 수 있는지 여부 등입니다.

제품에 사용 허용량이 있으면 **Usage** 섹션에 조직이 얼마나 사용했는지 확인할 수 있는 위치가 나와 있습니다. 허용량은 빌드 시간(분), Hub 풀 횟수, 런타임 시간(분)처럼 제품마다 다른 단위로 측정됩니다.

이 페이지는 제품 접근을 다루며 액세스 토큰은 다루지 않습니다. 조직 액세스 토큰은 [액세스 토큰](../../../security/access-tokens/index.md)을 참고하세요.

## Docker Desktop

설정과 구성은 [Docker Desktop 매뉴얼](../../../desktop/index.md)을 참고하세요.

### 접근

Docker Desktop 접근을 관리하려면 다음을 수행하세요.

1. [로그인을 강제](../../../desktop/enterprise/enforce-sign-in/index.md)합니다.
1. 구성원을 [수동으로](members.md) 관리하거나 [프로비저닝](../../../security/provisioning/index.md)을 사용합니다.

로그인을 강제하면 조직의 구성원만 로그인한 후 Docker Desktop을 사용할 수 있습니다.

Image Access와 Registry Access는 Docker Desktop 제어입니다. Image Access는 구성원이 Docker Hub에서 풀할 수 있는 이미지를 제한합니다. Registry Access는 Docker Desktop이 연결할 수 있는 레지스트리를 제한합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택한 다음 **Docker Desktop**을 선택합니다.
1. **Registry Access**를 선택하여 [Registry Access Management](../../../desktop/enterprise/hardened-desktop/registry-access-management.md)를 구성합니다.
1. **Image Access**를 선택하여 [Image Access Management](../../../desktop/enterprise/hardened-desktop/image-access-management.md)를 제어합니다.

### 사용량

Desktop insights는 활성 사용자, 빌드, 컨테이너, 이미지, 확장을 포함하여 구성원이 Docker Desktop을 어떻게 사용하는지 보여 줍니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 [**Desktop insights**](../insights.md)를 선택합니다.

## Docker Hub

설정과 구성은 [Docker Hub 매뉴얼](../../../docker-hub/index.md)을 참고하세요.

### 사용량

Hub 사용량은 구성원이 이미지를 풀한 횟수와 조직의 저장소가 차지하는 공간을 집계합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Go to Hub**를 선택합니다.
1. **Usage**를 선택한 다음 **Pulls** 또는 **Storage**를 선택합니다. 예: `https://hub.docker.com/orgs/{namespace}/usage`.

## Docker Build Cloud

설정과 구성은 [Docker Build Cloud 매뉴얼](../../../build-cloud/index.md)을 참고하세요.

### 접근

Docker Build Cloud를 설정하려면 [Docker Build Cloud](https://app.docker.com/build)에 로그인하고 화면의 안내를 따르세요.

Docker Build Cloud 접근을 관리하려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Build Cloud**를 선택한 다음 **Account settings**를 선택합니다.
1. **Lock access to Docker Build Account**를 선택합니다.

!!! warning "Warning"

    **Lock access to Docker Build Account**는 클라우드 빌더나 빌드 시간을 사용할 수 없게 하고 빌드 데이터를 완전히 삭제합니다.

### 사용량

빌드 시간(분)은 조직이 클라우드 빌드에 사용하는 시간입니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Build Cloud**를 선택한 다음 **Build minutes**를 선택합니다.

## Docker Scout

설정과 구성은 [Docker Scout 매뉴얼](../../../scout/index.md)을 참고하세요.

### 접근

Docker Scout를 설정하려면 [Docker Scout](https://scout.docker.com/)에 로그인하고 화면의 안내를 따르세요.

Docker Scout 접근을 관리하려면 다음을 수행하세요.

1. [Docker Home](https://app.docker.com/)에 로그인한 다음 [Docker Scout](https://scout.docker.com/)를 선택합니다.
1. 조직을 선택한 다음 **Settings**를 선택합니다.
1. Docker Scout가 분석하는 저장소를 관리하려면 **Repository settings**를 선택합니다. [저장소 설정](../../../scout/explore/dashboard.md#repository-settings)을 참고하세요.
1. Docker Desktop의 로컬 이미지에 대한 Docker Scout를 관리하려면 [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 사용하고 **SBOM indexing**(`sbomIndexing`)을 **Enabled**, **Disabled**, **User defined** 중 하나로 설정합니다. **Enabled**는 이미지를 Docker Desktop에서 검사하거나 Docker Scout CLI 명령으로 검사할 때 색인합니다.

### 사용량

[저장소 설정](../../../scout/explore/dashboard.md#repository-settings)에는 Docker Scout가 분석하는 저장소가 나열됩니다. 위의 접근 단계를 따라 **Repository settings**를 선택하세요.

## Testcontainers Cloud

설정과 구성은 [Testcontainers Cloud 시작하기](https://testcontainers.com/cloud/docs/#getting-started)를 참고하세요.

### 접근

Testcontainers Cloud를 설정하려면 [Testcontainers Cloud](https://app.testcontainers.cloud/)에 로그인하고 화면의 안내를 따르세요.

Testcontainers Cloud 접근을 관리하려면 다음을 수행하세요.

1. [Testcontainers Cloud](https://app.testcontainers.cloud/)에 로그인한 다음 메뉴 아이콘을 선택합니다.
1. **Account**를 선택한 다음 **Settings**를 선택합니다.
1. **Lock access to Testcontainers Cloud**를 선택합니다.

### 사용량

결제 페이지에는 구독에 포함된 Testcontainers Cloud 런타임 시간(분)이 표시됩니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Go to Testcontainers Cloud**를 선택합니다.
1. 메뉴 아이콘을 선택한 다음 [**Billing**](https://app.testcontainers.cloud/dashboard/billing)을 선택합니다.

## Docker Offload v1

설정과 구성은 [Docker Offload v1 매뉴얼](../../../offload/v1/index.md)을 참고하세요.

Docker Offload v1은 자체 [라이선스](manage-licenses.md)를 사용합니다. 팀이나 구성원에게 할당하거나, 자동 할당을 켜서 구성원이 Docker Offload v1을 처음 사용할 때 라이선스를 받게 하세요.

### 접근

**Offload access**는 조직의 Docker Offload v1을 켜거나 끕니다. **Disabled**로 설정하면 CI/CD를 포함하여 조직의 누구도 Offload 리소스를 사용하거나 Offload 시간을 소비할 수 없습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Docker Offload**를 선택한 다음 **Offload access**를 선택합니다.
1. **Enable Docker Offload**를 **Enabled** 또는 **Disabled**로 설정합니다.
1. Offload가 활성화되어 있을 때 구성원이 클라우드 모드에서 GPU 워크로드를 실행할 수 있게 하려면 **Allow GPU access**를 선택합니다.

Docker Desktop 내부의 Docker Offload v1 기본값을 설정하려면 [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 사용하세요.

1. **Docker Desktop**을 선택한 다음 **Settings Management**를 선택합니다.
1. **Enable Docker Offload**를 다음 구성 중 하나로 설정합니다.

    - **Always enabled**: Offload가 켜진 상태로 유지되며 구성원이 끌 수 없습니다.
    - **Enabled**: Offload가 기본적으로 켜져 있으며 구성원이 끌 수 있습니다.
    - **Disabled**: Offload가 기본적으로 꺼져 있으며 구성원이 켤 수 있습니다.
    - **Always disabled**: Offload가 꺼진 상태로 유지되며 구성원이 켤 수 없습니다.
    - **User defined**: Docker Desktop이 기본값을 강제하지 않습니다. 구성원이 Offload를 켤지 선택합니다.

1. **Save**를 선택합니다.

Settings Management에 대한 자세한 내용은 [설정 레퍼런스](../../../desktop/enterprise/hardened-desktop/settings-management/settings-reference.md#enable-docker-offload)를 참고하세요.

### 사용량

[Offload 활동](../../../offload/v1/usage.md)에는 실행 시간과 사용한 이미지를 포함한 Docker Offload v1 세션이 표시됩니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Docker Offload**를 선택한 다음 **Offload activity**를 선택합니다.

## AI Governance

설정과 구성은 [Docker Sandboxes](../../../sandboxes/index.md)와 [AI Governance](../../../ai-governance/index.md)를 참고하세요.

AI Governance는 [Docker Sandboxes](../../../sandboxes/index.md)에 조직 수준 제어를 추가하는 별도의 유료 구독입니다. 구성원의 로컬 샌드박스가 네트워크에서 접근하거나, 파일 시스템에서 마운트하거나, MCP를 통해 호출할 수 있는 대상에 대한 정책과 함께 로그인 강제 및 감사 로그를 제공합니다.

### 접근

조직 정책은 AI Governance 라이선스를 보유한 구성원에게만 적용됩니다.

- [라이선스 관리](manage-licenses.md): AI Governance 라이선스를 팀이나 구성원에게 할당하거나, **Automatic license assignment**를 켜서 구성원이 `sbx login`을 실행할 때 라이선스를 받게 합니다.
- [조직 정책](../../../ai-governance/organization/policies/create-manage.md): Docker Home의 **AI Platform** 아래에서 네트워크, 파일 시스템, MCP 정책을 만들고, 적용 범위를 조직 전체나 특정 팀으로 지정합니다.
- [로그인 강제](../../../ai-governance/organization/sign-in-enforcement.md): 엔드포인트 관리 도구를 통해 구성을 배포하여 조직의 구성원만 `sbx login`에 성공하도록 합니다.

### 사용량

- [라이선스 보기](manage-licenses.md#view-licenses): **Licenses** 페이지에는 보유한 AI Governance 라이선스 수, 할당된 수, 팀에 할당되었는지 개별 구성원에게 할당되었는지가 표시됩니다.
- [감사 이벤트 보기 및 내보내기](../../../ai-governance/organization/audit/view-export.md): **AI Platform** > **Audit logs**에는 요청한 사람, 대상 리소스, Docker의 허용 또는 거부 여부를 포함하여 구성원의 샌드박스에 대해 Docker가 기록한 정책 결정이 표시됩니다.

## 다음 단계

- [구독 시트를 관리](manage-seats.md)하여 시트를 추가하고, [라이선스를 관리](manage-licenses.md)하여 제품 라이선스를 할당합니다.
- [조직 구성원을 초대하고 관리](members.md)하여 사람들을 초대하고 역할을 할당합니다.
- [사용자 접근을 계획하고 유지 관리](user-access.md)하여 역할, 프로비저닝, 접근 검토 방법을 선택합니다.
