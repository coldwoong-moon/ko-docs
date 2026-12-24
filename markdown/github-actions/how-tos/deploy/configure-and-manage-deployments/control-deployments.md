<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions로 배포하기

GitHub Actions는 환경, 동시성 그룹, 보호 규칙을 통해 배포를 세밀하게 제어할 수 있게 해 줍니다.

## 사전 요구 사항

GitHub Actions의 구문에 익숙해야 합니다. 자세한 내용은 [워크플로 작성하기](../../write-workflows/index.md)를 참고하세요.

## 배포 트리거하기

다양한 이벤트를 사용해 배포 워크플로를 트리거할 수 있습니다. 가장 일반적인 것으로는 `pull_request`, `push`, `workflow_dispatch`가 있습니다.

예를 들어 다음 트리거가 있는 워크플로는 다음과 같은 경우에 실행됩니다.

- `main` 브랜치에 푸시가 있는 경우
- `main` 브랜치를 대상으로 하는 풀 리퀘스트가 열리거나, 동기화되거나, 다시 열린 경우
- 누군가 수동으로 트리거한 경우

```yaml
on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main
  workflow_dispatch:
```

자세한 내용은 [워크플로를 트리거하는 이벤트](../../../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.

## 환경 사용하기

환경은 `production`, `staging`, `development`와 같은 일반적인 배포 대상을 설명하는 데 사용합니다. GitHub Actions 워크플로가 환경에 배포하면 그 환경이 리포지토리의 기본 페이지에 표시됩니다. 환경을 사용해 작업을 진행하기 전에 승인을 요구하거나, 워크플로를 트리거할 수 있는 브랜치를 제한하거나, 사용자 지정 배포 보호 규칙으로 배포를 통제하거나, 시크릿 접근을 제한할 수 있습니다. 환경을 만드는 방법에 대한 자세한 내용은 [배포용 환경 관리하기](manage-environments.md)를 참고하세요.

보호 규칙과 시크릿으로 환경을 구성할 수 있습니다. 워크플로 작업이 환경을 참조하면, 환경의 모든 보호 규칙을 통과할 때까지 작업이 시작되지 않습니다. 또한 모든 배포 보호 규칙을 통과할 때까지 작업은 환경에 정의된 시크릿에 액세스할 수 없습니다. 자세한 내용은 이 문서의 [사용자 지정 배포 보호 규칙 사용하기](#using-custom-deployment-protection-rules)를 참고하세요.

## 동시성 사용하기

동시성은 같은 동시성 그룹을 사용하는 단일 작업이나 워크플로만 한 번에 실행되도록 보장합니다. 동시성을 사용하면 환경에서 진행 중인 배포를 한 번에 최대 하나로 제한할 수 있습니다. 동시성에 대한 자세한 내용은 [워크플로와 작업의 동시성 제어하기](../../write-workflows/choose-when-workflows-run/control-workflow-concurrency.md)를 참고하세요.

## 배포 없이 환경 사용하기

기본적으로 워크플로 작업이 환경을 참조하면 GitHub는 배포를 추적하기 위해 배포 개체를 만듭니다. 환경 구성에서 `deployment`를 `false`로 설정해 배포 생성을 사용하지 않을 수 있습니다. 유효한 값은 `true`(기본값)와 `false`입니다. `deployment: ${{ github.ref_name == 'main' }}`처럼 표현식을 사용할 수도 있습니다.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    environment:
      name: staging
      deployment: false
    steps:
      - name: run tests
        env:
          API_KEY: ${{ secrets.API_KEY }}
        run: echo "Running tests with staging secrets"
```

`deployment`를 `false`로 설정하면 다음과 같이 동작합니다.

- 작업은 환경 시크릿과 변수에 대한 전체 액세스 권한을 갖습니다.
- GitHub 배포 개체가 만들어지지 않으므로 환경의 배포 기록이 업데이트되지 않습니다.
- 대기 타이머 보호 규칙은 계속 적용되므로 작업은 구성된 시간 동안 기다립니다.
- 필수 검토자는 계속 적용되므로 작업이 실행되기 전에 검토자가 승인해야 합니다.

이는 다음과 같은 용도로 환경을 사용하려는 경우에 유용합니다.

- **시크릿 정리**: 배포 기록을 만들지 않고 관련 시크릿을 환경 이름 아래에 그룹화합니다.
- **액세스 제어**: 배포 추적 없이 환경 브랜치 정책을 통해 특정 시크릿을 사용할 수 있는 브랜치를 제한합니다.
- **CI 및 테스트 작업**: 배포 기록에 불필요한 항목을 추가하지 않고 환경의 구성을 참조합니다.

### 보호 규칙과의 상호 작용

`deployment` 속성은 적용되는 보호 규칙을 제어합니다.

| 보호 규칙 | `deployment: true`(기본값) | `deployment: false` |
|----------------|------------------------------|---------------------|
| **없음** | 배포가 만들어지고 작업이 실행됨 | 배포 없이 작업이 실행됨 |
| **대기 타이머** | 대기 타이머 적용됨 | 대기 타이머 계속 적용됨 |
| **필수 검토자** | 검토자가 승인해야 함 | 검토자가 승인해야 함 |
| **사용자 지정 배포 보호 규칙 앱** | 앱 웹훅이 전송되고 승인해야 함 | **작업이 오류로 실패함** |

사용자 지정 배포 보호 규칙(GitHub Apps)이 작동하려면 배포 개체가 필요합니다. 사용자 지정 배포 보호 규칙이 있는 환경에서 `deployment: false`를 설정하면, 환경의 보호 규칙이 `deployment: false`와 호환되지 않는다고 설명하는 주석 또는 오류 메시지와 함께 작업이 즉시 실패합니다. 워크플로에서 `deployment: false`를 제거하거나 환경에서 사용자 지정 배포 보호 규칙을 제거하세요.

`concurrency`와 `environment`는 서로 연결되어 있지 않습니다. 동시성 값은 임의의 문자열일 수 있으며 환경 이름일 필요가 없습니다. 또한 다른 워크플로가 같은 환경을 사용하지만 동시성을 지정하지 않으면, 그 워크플로에는 동시성 규칙이 적용되지 않습니다.

예를 들어 다음 워크플로가 실행될 때 `production` 동시성 그룹을 사용하는 작업이나 워크플로가 진행 중이면 `pending` 상태로 일시 중지됩니다. 또한 `production` 동시성 그룹을 사용하고 상태가 `pending`인 모든 작업이나 워크플로를 취소합니다. 즉, `production` 동시성 그룹을 사용하는 작업이나 워크플로는 실행 중인 것이 최대 하나, 보류 중인 것이 최대 하나입니다.

```yaml
name: Deployment

concurrency: production

on:
  push:
    branches:
      - main

jobs:
  deployment:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: deploy
        # ...deployment-specific steps
```

작업 수준에서 동시성을 지정할 수도 있습니다. 이렇게 하면 동시 작업이 `pending` 상태이더라도 워크플로의 다른 작업은 진행할 수 있습니다.

```yaml
name: Deployment

on:
  push:
    branches:
      - main

jobs:
  deployment:
    runs-on: ubuntu-latest
    environment: production
    concurrency: production
    steps:
      - name: deploy
        # ...deployment-specific steps
```

`cancel-in-progress`를 사용해 같은 동시성 그룹에서 현재 실행 중인 작업이나 워크플로를 취소할 수도 있습니다.

```yaml
name: Deployment

concurrency:
  group: production
  cancel-in-progress: true

on:
  push:
    branches:
      - main

jobs:
  deployment:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: deploy
        # ...deployment-specific steps
```

배포별 단계를 작성하는 방법에 대한 안내는 [배포 예제 찾기](#finding-deployment-examples)를 참고하세요.

## 배포 기록 보기

GitHub Actions 워크플로가 환경에 배포하면 환경이 리포지토리의 기본 페이지에 표시됩니다. 환경에 대한 배포를 보는 방법에 대한 자세한 내용은 [배포 기록 보기](view-deployment-history.md)를 참고하세요.

조직은 연결된 아티팩트 페이지에 데이터를 업로드해 모든 빌드의 배포 기록을 한곳에 모을 수 있습니다. [연결된 아티팩트 소개](https://docs.github.com/en/code-security/concepts/supply-chain-security/linked-artifacts)를 참고하세요.

## 워크플로 실행 모니터링하기

모든 워크플로 실행은 실행 진행 상황을 보여 주는 실시간 그래프를 생성합니다. 이 그래프를 사용해 배포를 모니터링하고 디버그할 수 있습니다. 자세한 내용은 [시각화 그래프 사용하기](../../monitor-workflows/use-the-visualization-graph.md)를 참고하세요.

각 워크플로 실행의 로그와 워크플로 실행 기록도 볼 수 있습니다. 자세한 내용은 [워크플로 실행 기록 보기](../../monitor-workflows/view-workflow-run-history.md)를 참고하세요.

## 워크플로에서 필수 검토 사용하기

필수 검토자가 구성된 환경을 참조하는 작업은 시작하기 전에 승인을 기다립니다. 작업이 승인을 기다리는 동안 상태는 "Waiting"입니다. 30일 이내에 승인되지 않으면 작업은 자동으로 실패합니다.

환경과 필수 승인에 대한 자세한 내용은 [배포용 환경 관리하기](manage-environments.md)를 참고하세요. REST API로 배포를 검토하는 방법에 대한 내용은 [워크플로 실행용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflow-runs)를 참고하세요.

## 사용자 지정 배포 보호 규칙 사용하기

!!! note "Note"

    사용자 지정 배포 보호 규칙은 현재 공개 미리 보기이며 변경될 수 있습니다.

타사 서비스로 배포를 제어하는 자체 사용자 지정 보호 규칙을 활성화할 수 있습니다. 예를 들어 Datadog, Honeycomb, ServiceNow 같은 서비스를 사용해 GitHub에 대한 배포의 자동 승인을 제공할 수 있습니다.

사용자 지정 배포 보호 규칙은 GitHub Apps로 구동되며 웹훅과 콜백을 기반으로 실행됩니다. 워크플로 작업의 승인이나 거부는 `deployment_protection_rule` 웹훅의 사용을 기반으로 합니다. 자세한 내용은 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#deployment_protection_rule)와 [배포 승인 또는 거부](create-custom-protection-rules.md#approving-or-rejecting-deployments)를 참고하세요.

사용자 지정 배포 보호 규칙을 만들어 리포지토리에 설치하면, 리포지토리의 모든 환경에서 자동으로 그 규칙을 사용할 수 있게 됩니다.

환경에 대한 배포는 ITSM(IT 서비스 관리) 시스템의 승인된 티켓, 종속성의 취약점 검사 결과, 클라우드 리소스의 안정적인 상태 메트릭 같은 외부 서비스에 정의된 조건을 기반으로 승인하거나 거부할 수 있습니다. 배포를 승인하거나 거부하는 결정은 통합하는 타사 애플리케이션과 그 안에 정의한 제어 조건의 재량에 따릅니다. 다음은 배포 보호 규칙을 만들 수 있는 몇 가지 사용 사례입니다.

- ITSM 및 보안 운영: 배포 준비 상태를 확인하는 품질, 보안, 규정 준수 프로세스를 검증해 서비스 준비 상태를 확인할 수 있습니다.
- 관찰 가능성 시스템: 모니터링 또는 관찰 가능성 시스템(자산 성능 관리 시스템과 로깅 집계기, 클라우드 리소스 상태 확인 시스템 등)을 참조해 안전성과 배포 준비 상태를 확인할 수 있습니다.
- 코드 품질 및 테스트 도구: 환경에 배포해야 하는 CI 빌드의 자동화된 테스트를 확인할 수 있습니다.

또는 위의 사용 사례에 대해 자체 보호 규칙을 작성하거나, 사전 프로덕션 환경에서 프로덕션 환경으로의 배포를 안전하게 승인하거나 거부하는 사용자 지정 로직을 정의할 수 있습니다.

## 앱을 통해 배포 추적하기

GitHub의 개인 계정이나 조직이 Microsoft Teams 또는 Slack과 통합되어 있으면, Microsoft Teams 또는 Slack을 통해 환경을 사용하는 배포를 추적할 수 있습니다. 예를 들어 배포가 승인 대기 중일 때, 배포가 승인되었을 때, 또는 배포 상태가 변경되었을 때 앱을 통해 알림을 받을 수 있습니다. Microsoft Teams 또는 Slack을 통합하는 방법에 대한 자세한 내용은 [추천 GitHub 통합](https://docs.github.com/en/integrations/concepts/featured-github-integrations#team-communication-tools)을 참고하세요.

배포 및 배포 상태 웹훅을 사용해 배포를 추적하는 앱을 빌드할 수도 있습니다. 환경을 참조하는 워크플로 작업이 실행되면 `environment` 속성이 환경 이름으로 설정된 배포 개체를 만듭니다. 워크플로가 진행되면서 `environment` 속성은 환경 이름으로, `environment_url` 속성은 (워크플로에 지정된 경우) 환경의 URL로, `state` 속성은 작업의 상태로 설정된 배포 상태 개체도 만듭니다. 자세한 내용은 [GitHub Apps 문서](https://docs.github.com/en/apps)와 [웹훅 이벤트와 페이로드](https://docs.github.com/en/webhooks/webhook-events-and-payloads#deployment)를 참고하세요.

## 러너 선택하기

배포 워크플로는 GitHub 호스팅 러너나 자체 호스팅 러너에서 실행할 수 있습니다. GitHub 호스팅 러너의 트래픽은 [광범위한 네트워크 주소](https://docs.github.com/en/rest/meta/meta#get-github-meta-information)에서 올 수 있습니다. 내부 환경에 배포하고 회사에서 프라이빗 네트워크로 들어오는 외부 트래픽을 제한하는 경우, GitHub 호스팅 러너에서 실행되는 GitHub Actions 워크플로는 내부 서비스나 리소스와 통신하지 못할 수 있습니다. 이를 극복하려면 자체 러너를 호스팅할 수 있습니다. 자세한 내용은 [자체 호스팅 러너](../../../concepts/runners/self-hosted-runners.md)와 [GitHub 호스팅 러너](../../../concepts/runners/github-hosted-runners.md)를 참고하세요.

## 상태 배지 표시하기

상태 배지를 사용해 배포 워크플로의 상태를 표시할 수 있습니다. 상태 배지는 워크플로가 현재 실패하고 있는지 통과하고 있는지를 보여 줍니다. 상태 배지는 일반적으로 리포지토리의 `README.md` 파일에 추가하지만 원하는 어떤 웹 페이지에도 추가할 수 있습니다. 기본적으로 배지는 기본 브랜치의 상태를 표시합니다. 기본 브랜치에 워크플로 실행이 없으면 모든 브랜치에서 가장 최근 실행의 상태를 표시합니다. URL에 `branch`와 `event` 쿼리 매개변수를 사용해 특정 브랜치나 이벤트에 대한 워크플로 실행의 상태를 표시할 수 있습니다.

![워크플로 상태 배지의 스크린샷. 오른쪽에서 왼쪽으로 GitHub 로고, 워크플로 이름("GitHub Actions Demo"), 상태("passing")가 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-workflow-status-badge.png.webp)

자세한 내용은 [워크플로 상태 배지 추가하기](../../monitor-workflows/add-a-status-badge.md)를 참고하세요.

## 배포 예제 찾기

이 문서에서는 배포 워크플로에 추가할 수 있는 GitHub Actions의 기능을 보여 주었습니다.

GitHub는 Azure Web App 같은 여러 인기 서비스용 배포 워크플로 템플릿을 제공합니다. 워크플로 템플릿으로 시작하는 방법을 알아보려면 [워크플로 템플릿 사용하기](../../write-workflows/use-workflow-templates.md)를 참고하거나 [배포 워크플로 템플릿의 전체 목록을 살펴보세요](https://github.com/actions/starter-workflows/tree/main/deployments). [Azure App Service에 Node.js 배포하기](../deploy-to-third-party-platforms/nodejs-to-azure-app-service.md)처럼 특정 배포 워크플로를 더 자세히 다룬 안내도 확인할 수 있습니다.

많은 서비스 공급자가 자신의 서비스에 배포하기 위한 액션을 GitHub Marketplace에서 제공합니다. 전체 목록은 [GitHub Marketplace](https://github.com/marketplace?category=deployment&type=actions)를 참고하세요.
