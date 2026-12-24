<!-- 원문: https://docs.github.com/en/actions/how-tos/troubleshoot-workflows | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 문제 해결하기

GitHub Actions의 도구를 사용해 워크플로를 디버그할 수 있습니다.

## 초기 문제 해결 제안

실패한 워크플로 실행의 문제를 해결하는 방법은 여러 가지가 있습니다.

!!! note "Note"

    GitHub Copilot Free 구독을 사용 중이면 이는 월별 채팅 메시지 한도에 포함됩니다.

### GitHub Copilot 사용하기

실패한 워크플로 실행에 대해 GitHub Copilot과 채팅을 시작하려면 다음 중 하나를 수행합니다.

- 병합 상자에서 실패한 검사 옆의 **![kebab-horizontal](../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}**을 클릭한 다음 **Explain error**를 클릭합니다.
- 병합 상자에서 실패한 검사를 클릭합니다. 워크플로 실행 요약 페이지의 위쪽에서 **Explain error**를 클릭합니다.

그러면 GitHub Copilot과의 채팅 창이 열리고, GitHub Copilot이 문제를 해결하기 위한 안내를 제공합니다.

### 워크플로 실행 로그 사용하기

각 워크플로 실행은 보고, 검색하고, 다운로드할 수 있는 활동 로그를 생성합니다. 자세한 내용은 [워크플로 실행 로그 사용하기](monitor-workflows/use-workflow-run-logs.md)를 참고하세요.

### 디버그 로깅 활성화하기

워크플로, 작업 또는 단계가 예상대로 작동하지 않는 이유를 진단하기에 워크플로 로그의 세부 정보가 충분하지 않으면 추가 디버그 로깅을 활성화할 수 있습니다. 자세한 내용은 [디버그 로깅 활성화하기](monitor-workflows/enable-debug-logging.md)를 참고하세요.

워크플로에서 특정 도구나 액션을 사용하는 경우 해당 도구나 액션의 디버그 또는 상세 로깅 옵션을 활성화하면 문제 해결을 위한 더 자세한 출력을 생성하는 데 도움이 될 수 있습니다.
예를 들어 npm에는 `npm install --verbose`를, git에는 `GIT_TRACE=1 GIT_CURL_VERBOSE=1 git ...`을 사용할 수 있습니다.

## 청구 오류 검토하기

Actions 사용량에는 러너 시간(분)과 [워크플로 아티팩트](../tutorials/store-and-share-data.md)의 스토리지가 포함됩니다. 자세한 내용은 [GitHub Actions 청구](https://docs.github.com/en/billing/concepts/product-billing/github-actions)를 참고하세요.

### 예산 설정하기

Actions 예산을 설정하면 청구나 스토리지 오류로 실패하는 워크플로의 차단을 즉시 해제하는 데 도움이 될 수 있습니다. 설정된 예산 금액까지 추가 시간(분)과 스토리지 사용량이 청구될 수 있게 합니다. 자세히 알아보려면 [종량제 제품 지출을 제어하는 예산 설정하기](https://docs.github.com/en/billing/how-tos/set-up-budgets)를 참고하세요.

## 메트릭으로 GitHub Actions 활동 검토하기

메트릭을 사용해 워크플로의 효율성과 안정성을 분석하려면 [GitHub Actions 메트릭 보기](administer/view-metrics.md)를 참고하세요.

## 워크플로 트리거 문제 해결하기

먼저 워크플로가 수동으로 비활성화되지 않았는지 확인하세요. [워크플로 비활성화 및 활성화하기](manage-workflow-runs/disable-and-enable-workflows.md)를 참고하세요. 비활성화된 워크플로는 트리거에 응답하지 않습니다.

워크플로의 `on:` 필드를 검토해 무엇이 워크플로를 트리거할 것으로 예상되는지 파악할 수 있습니다. 자세한 내용은 [워크플로 트리거하기](write-workflows/choose-when-workflows-run/trigger-a-workflow.md)를 참고하세요.

사용할 수 있는 이벤트의 전체 목록은 [워크플로를 트리거하는 이벤트](../reference/workflows-and-actions/events-that-trigger-workflows.md)를 참고하세요.

### 트리거 이벤트 조건

일부 트리거 이벤트는 기본 브랜치에서만 실행됩니다(예: `issues`, `schedule`). 기본 브랜치 외부에 있는 워크플로 파일 버전은 이러한 이벤트에서 트리거되지 않습니다.

풀 리퀘스트에 병합 충돌이 있으면 `pull_request` 활동에서 워크플로가 실행되지 않습니다.

커밋 메시지에 건너뛰기 주석이 포함되어 있으면, 그렇지 않았다면 `push`나 `pull_request` 활동에서 트리거되었을 워크플로를 건너뜁니다. 자세한 내용은 [워크플로 실행 건너뛰기](manage-workflow-runs/skip-workflow-runs.md)를 참고하세요.

### 예약된 워크플로가 예기치 않은 시간에 실행되는 경우

예약된 이벤트는 GitHub Actions 워크플로 실행의 부하가 높은 기간에 지연될 수 있습니다.

부하가 높은 시간에는 매시 정각이 포함됩니다. 부하가 충분히 높으면 대기 중인 일부 작업이 삭제될 수 있습니다. 지연 가능성을 줄이려면 워크플로가 매시 다른 시간에 실행되도록 예약하세요. 자세한 내용은 [워크플로를 트리거하는 이벤트](../reference/workflows-and-actions/events-that-trigger-workflows.md#schedule)를 참고하세요.

### 예약된 워크플로의 실행이 중지된 경우

예약된(`cron`) 워크플로는 여전히 활성화되어 있고 수동 또는 `workflow_dispatch` 실행이 계속 작동하더라도 실행이 중지될 수 있습니다.

이는 워크플로와 연결된 `actor` 계정이 일시 중단되거나, 삭제되거나, 프로비저닝 해제된 경우에 발생할 수 있습니다. 워크플로를 다시 시작하려면 리포지토리에 대한 `write` 액세스 권한이 있는 사용자가 `cron` 일정에 대한 변경 사항을 커밋하면 됩니다. [워크플로를 트리거하는 이벤트](../reference/workflows-and-actions/events-that-trigger-workflows.md#actor-for-scheduled-workflows)를 참고하세요.

### 필터링 및 diff 제한

특정 이벤트에서는 사용자 지정할 수 있는 브랜치, 태그 및/또는 경로로 필터링할 수 있습니다. 필터 조건이 적용되어 워크플로가 필터링되면 워크플로 실행이 만들어지지 않습니다.

필터에 특수 문자를 사용할 수 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#filter-pattern-cheat-sheet)을 참고하세요.

경로 필터링의 경우 diff 평가는 처음 3,000개 파일로 제한됩니다. 필터가 반환한 처음 3,000개 파일에서 일치하지 않는 변경된 파일이 있으면 워크플로가 실행되지 않습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#git-diff-comparisons)을 참고하세요.

## 워크플로 실행 문제 해결하기

워크플로 실행에는 워크플로가 트리거되고 워크플로 실행이 만들어진 후에 나타나는 모든 문제가 포함됩니다.

### 작업 조건 디버그하기

작업을 예기치 않게 건너뛰었거나 건너뛸 것으로 예상한 작업이 실행된 경우, 표현식 평가를 보고 이유를 파악할 수 있습니다.

1. 워크플로 실행에서 작업을 클릭합니다.
1. 작업의 메뉴에서 로그 아카이브를 다운로드합니다.
1. `JOB-NAME/system.txt` 파일을 엽니다.
1. `Evaluating`, `Expanded`, `Result` 줄을 찾습니다.

`Expanded` 줄은 `if` 조건에 대입된 실제 런타임 값을 보여 주므로 표현식이 `true` 또는 `false`로 평가된 이유를 명확히 알 수 있습니다.

자세한 내용은 [작업 조건 표현식 로그 보기](monitor-workflows/view-job-condition-logs.md)를 참고하세요.

### 워크플로 취소하기

[UI](../reference/workflows-and-actions/workflow-cancellation.md)나 [API](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#cancel-a-workflow-run)를 통한 표준 취소가 예상대로 처리되지 않으면 실행 중인 워크플로 작업에 취소되지 않게 하는 조건문이 구성되어 있을 수 있습니다.

이러한 경우 API를 활용해 실행을 강제로 취소할 수 있습니다. 자세한 내용은 [워크플로 실행용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28#force-cancel-a-workflow-run)를 참고하세요.

일반적인 원인은 취소 시에도 `true`를 반환하는 `always()` [상태 확인 함수](../reference/workflows-and-actions/expressions.md#status-check-functions)를 사용하는 것입니다. 대안은 `cancelled()` 함수의 반대인 `${{ !cancelled() }}`를 사용하는 것입니다.

자세한 내용은 [조건을 사용해 작업 실행 제어하기](write-workflows/choose-when-workflows-run/control-jobs-with-conditions.md)와 [워크플로 실행 취소하기](manage-workflow-runs/cancel-a-workflow-run.md)를 참고하세요.

취소를 시도한 후에도 실행이 대기 중이거나 진행 중인 상태로 남아 있으면, `always()` 때문에 계속되는 것이 아니라 비정상 상태에 멈춰 있는 것일 수 있습니다. 작업이 만들어지지 않거나, UI에 "Failed to cancel workflow"가 표시되거나, `cancel` 또는 `force-cancel` REST API 엔드포인트가 HTTP `500` 또는 `409`를 반환하는 것이 그 징후입니다.

강제 취소를 포함한 셀프서비스 취소로는 멈췄거나 동기화되지 않은 워크플로 실행이나 검사 도구 모음을 정리하지 못할 수 있습니다. 리포지토리에서 동시성을 사용하는 경우 멈춘 실행이 같은 동시성 그룹의 이후 실행을 계속 차단할 수 있습니다. 이 상황에서는 [GitHub 지원 포털](https://support.github.com)을 통해 문의해 실행을 정리하는 데 도움을 받으세요.

## 러너 문제 해결하기

### 러너 레이블 정의하기

GitHub 호스팅 러너는 [`actions/runner-images`](https://github.com/actions/runner-images?tab=readme-ov-file#available-images) 리포지토리를 통해 유지 관리되는 [사전 설정 레이블](../reference/runners/github-hosted-runners.md#standard-github-hosted-runners-for-public-repositories)을 활용합니다.

대형 러너와 자체 호스팅 러너에는 고유한 레이블 이름을 사용하는 것이 좋습니다. 레이블이 기존 사전 설정 레이블 중 하나와 일치하면 러너 할당 문제가 발생할 수 있으며, 일치하는 러너 옵션 중 어느 것에서 작업이 실행될지 보장되지 않습니다.

### 자체 호스팅 러너

자체 호스팅 러너를 사용하는 경우 활동을 확인하고 일반적인 문제를 진단할 수 있습니다.

자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](manage-runners/self-hosted-runners/monitor-and-troubleshoot.md)을 참고하세요.

### 보안 스캐너가 플래그를 지정한 러너 IP 주소

GitHub 호스팅 러너는 공유 인프라에서 동적으로 할당된 IP 주소를 사용합니다. 이러한 IP 주소는 Meta API를 통해 게시됩니다(예: `actions` 및 `actions_macos` 키). 자세한 내용은 [메타데이터용 REST API 엔드포인트](https://docs.github.com/en/rest/meta/meta#get-github-meta-information)를 참고하세요.

타사 위협 인텔리전스 서비스, IP 평판 스캐너 또는 방화벽 공급업체가 이러한 IP 주소를 "악성" 또는 "의심스러움"으로 플래그를 지정할 수 있습니다. 기반 인프라가 공유되므로 같은 인프라를 사용하는 다른 사용자의 활동이 이러한 주소에 할당된 평판 점수에 영향을 줄 수 있습니다.

GitHub는 타사 IP 평판 목록을 제어하지 않으며 그 정확성이나 업데이트 빈도에 대해 언급할 수 없습니다. IP 주소가 GitHub 호스팅 러너에 속하는지 확인하려면 Meta API가 반환하는 IP 범위를 확인하세요.

IP 주소에 대한 보안 우려 사항은 해당 주소를 소유한 인프라 공급자에게 보고하세요. Microsoft 소유 IP 주소의 경우 [Microsoft Security Response Center(MSRC)](https://msrc.microsoft.com/report/)에 우려 사항을 보고하세요.

### Azure SDK 인증 실패

Azure SDK `DefaultAzureCredential`을 사용하는 애플리케이션은 앞선 `azure/login` 단계가 성공하더라도 다중 클라우드 컴퓨팅 풀의 러너에서 인증에 실패할 수 있습니다.

AWS EC2와 Azure는 인스턴스 메타데이터 서비스를 같은 주소인 `169.254.169.254`에 노출합니다. 일부 Azure Identity SDK는 EC2 메타데이터 응답을 Azure 관리 ID 인증 실패로 해석합니다. 그러면 `azure/login`이 설정한 Azure CLI 세션을 시도하기 전에 자격 증명 체인이 중지됩니다.

오류에는 다음이 포함될 수 있습니다.

```text
DefaultAzureCredential: failed to acquire a token.
ManagedIdentityCredential authentication failed.
GET http://169.254.169.254/metadata/identity/oauth2/token
RESPONSE 401: 401 Unauthorized
```

애플리케이션이 `azure/login`으로 설정된 Azure CLI 세션을 사용해야 한다면 `AzureCLICredential`을 명시적으로 선택하세요. Azure Identity `azidentity` 모듈 버전 1.11.0 이상을 사용하는 Go 애플리케이션의 경우, 로그인에 성공한 후 애플리케이션 단계에서 `AZURE_TOKEN_CREDENTIALS`를 설정하세요.

```yaml
- name: Run application
  env:
    AZURE_TOKEN_CREDENTIALS: AzureCLICredential
  run: ./application
```

`./application`을 애플리케이션을 실행하는 명령으로 바꾸세요.

또는 다음 방법 중 하나를 사용하세요.

- 애플리케이션에서 `AzureCLICredential`을 직접 생성합니다.
- 관리 ID보다 먼저 평가되는 환경 또는 워크로드 ID 자격 증명을 완전히 구성합니다.

`azure/login` 단계가 성공했다고 해서 그 자체로 SDK의 워크로드 ID 자격 증명이 구성되지는 않습니다.

`DefaultAzureCredential`을 제한하는 기능의 지원 여부는 언어와 패키지 버전에 따라 다릅니다. Go 구성과 자격 증명 순서는 [Go용 Azure Identity 라이브러리의 자격 증명 체인](https://learn.microsoft.com/en-us/azure/developer/go/sdk/authentication/credential-chains)을 참고하세요. 다른 언어의 경우 애플리케이션의 Azure Identity SDK 버전에 대한 문서를 참고하세요.

## 네트워킹 문제 해결 제안

다음과 관련된 네트워크 문제에 대한 지원은 제한적입니다.

- 사용자의 네트워크
- 외부 네트워크
- 타사 시스템
- 일반적인 인터넷 연결

GitHub의 실시간 플랫폼 상태를 보려면 [GitHub Status](https://githubstatus.com/)를 확인하세요.

그 밖의 네트워크 관련 문제는 조직의 네트워크 설정을 검토하고 액세스하는 타사 서비스의 상태를 확인하세요. 문제가 지속되면 네트워크 관리자에게 추가 지원을 요청하는 것을 고려하세요.

문제가 무엇인지 확실하지 않으면 GitHub 지원팀에 문의하세요. 지원팀에 문의하는 방법에 대한 자세한 내용은 [GitHub 지원팀에 문의하기](https://docs.github.com/en/support/contacting-github-support)를 참고하세요.

### DNS

DNS(Domain Name System) 구성, 확인 또는 리졸버 문제로 인해 문제가 발생할 수 있습니다. 사용 가능한 로그와 공급업체 문서를 검토하거나 관리자에게 추가 지원을 문의하는 것이 좋습니다.

### 방화벽

활동이 방화벽에 의해 차단될 수 있습니다. 이 경우 사용 가능한 로그와 공급업체 문서를 검토하거나 관리자에게 추가 지원을 문의할 수 있습니다.

### 프록시

통신에 프록시를 사용하면 활동이 실패할 수 있습니다. 사용 가능한 로그와 공급업체 문서를 검토하거나 관리자에게 추가 지원을 문의하는 것이 좋습니다.

프록시를 활용하도록 러너 애플리케이션을 구성하는 방법에 대한 정보는 [러너에서 프록시 서버 사용하기](manage-runners/use-proxy-servers.md)를 참고하세요.

### 서브넷

사용 중인 서브넷에 문제가 있거나 가상 클라우드 공급자나 Docker 네트워크 내부처럼 기존 네트워크와 겹치는 문제가 발생할 수 있습니다. 이러한 경우 네트워크 토폴로지와 사용 중인 서브넷을 검토하는 것이 좋습니다.

### 인증서

자체 서명 또는 사용자 지정 인증서 체인과 인증서 저장소로 인해 문제가 발생할 수 있습니다. 사용 중인 인증서가 만료되지 않았고 현재 신뢰되는지 확인할 수 있습니다. 인증서는 `curl`이나 비슷한 도구로 검사할 수 있습니다. 사용 가능한 로그와 공급업체 문서를 검토하거나 관리자에게 추가 지원을 문의할 수도 있습니다.

### IP 목록

IP 허용 또는 거부 목록이 예상되는 통신을 방해할 수 있습니다. 문제가 있으면 사용 가능한 로그와 공급업체 문서를 검토하거나 관리자에게 추가 지원을 문의해야 합니다.

GitHub 호스팅 러너가 사용하는 것과 같은 GitHub의 IP 주소에 대한 정보는 [GitHub IP 주소 소개](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-githubs-ip-addresses)를 참고하세요.

다중 클라우드 컴퓨팅을 사용하는 러너의 경우, Azure 또는 Microsoft 소유 IP 범위만 허용하는 정책이 Microsoft Entra 조건부 액세스를 통한 것을 포함해 연결이나 인증을 차단할 수 있습니다. 네트워크 정책을 게시된 모든 러너 IP 범위와 동기화된 상태로 유지하세요. [IP 주소](../reference/runners/github-hosted-runners.md#ip-addresses)를 참고하세요.

GitHub 호스팅 대형 러너에는 고정 IP 주소를 사용할 수 있습니다. 자세한 내용은 [대형 러너 관리하기](manage-runners/larger-runners/manage-larger-runners.md)를 참고하세요.

### 운영 체제 및 소프트웨어 애플리케이션

방화벽이나 프록시 외에도 추가 소프트웨어 패키지 설치처럼 GitHub 호스팅 러너에 수행한 사용자 지정이 통신 중단을 일으킬 수 있습니다. 사용 가능한 사용자 지정 옵션에 대한 정보는 [GitHub 호스팅 러너 사용자 지정하기](manage-runners/github-hosted-runners/customize-runners.md)를 참고하세요.

- 자체 호스팅 러너의 경우 필요한 엔드포인트에 대한 자세한 내용은 [자체 호스팅 러너 레퍼런스](../reference/runners/self-hosted-runners.md)를 참고하세요.

- WireGuard 구성에 대한 도움말은 [WireGuard로 네트워크 오버레이 만들기](manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-wireguard.md)를 참고하세요.

- OpenID Connect(OIDC) 구성에 대한 자세한 내용은 [OIDC로 API 게이트웨이 사용하기](manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-oidc.md)를 참고하세요.

### GitHub 호스팅 러너의 Azure 프라이빗 네트워킹

구성된 Azure Virtual Networks(VNET) 설정 내에서 GitHub 호스팅 러너를 사용하면 문제가 발생할 수 있습니다.

문제 해결에 대한 조언은 GitHub Enterprise Cloud 문서의 [조직의 GitHub 호스팅 러너용 Azure 프라이빗 네트워크 구성 문제 해결하기](https://docs.github.com/en/organizations/managing-organization-settings/troubleshooting-azure-private-network-configurations-for-github-hosted-runners-in-your-organization) 또는 [엔터프라이즈의 GitHub 호스팅 러너용 Azure 프라이빗 네트워크 구성 문제 해결하기](https://docs.github.com/en/enterprise-cloud@latest/admin/configuring-settings/configuring-private-networking-for-hosted-compute-products/troubleshooting-azure-private-network-configurations-for-github-hosted-runners-in-your-enterprise)를 참고하세요.
