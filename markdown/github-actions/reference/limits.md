<!-- 원문: https://docs.github.com/en/actions/reference/limits | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions 제한

GitHub Actions에는 규모를 확장할 때 도달할 수 있는 제한이 있으며, 일부는 지원팀에 문의해 늘릴 수 있습니다.

사용량을 확장하면 GitHub Actions의 속도 제한을 받을 수 있습니다. 일부 제한은 [GitHub 지원 포털](https://support.github.com)을 통해 문의해 늘릴 수 있습니다.

달리 명시되지 않는 한 제한에 도달하면 워크플로/작업이 취소되는 것이 예상되는 동작입니다.

이러한 제한은 변경될 수 있습니다.

## 기존 시스템 제한

| 제한 범주 | 제한 | 임계값 | 설명 | GitHub 지원팀이 늘릴 수 있나요? |
| :---- | :---- | :---- | :---- | :---- |
| 워크플로 실행 제한 | 워크플로 실행 시간 | 35일/워크플로 실행 | 워크플로 실행이 이 제한에 도달하면 워크플로 실행이 취소됩니다. 이 기간에는 실행 시간과 대기 및 승인에 소요된 시간이 포함됩니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 워크플로 실행 제한 | 게이트 승인 시간 | 30일 | 워크플로는 최대 [30일 동안 환경 승인](workflows-and-actions/deployments-and-environments.md#wait-timer)을 기다릴 수 있습니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 워크플로 실행 제한 | 작업 매트릭스 | 256개 작업/워크플로 실행 | 작업 매트릭스는 워크플로 실행당 최대 256개의 작업을 생성할 수 있습니다. 이 제한은 GitHub 호스팅 러너와 자체 호스팅 러너 모두에 적용됩니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 워크플로 실행 제한 | 다시 실행 | 50회 다시 실행 | 워크플로 실행은 최대 50번까지 다시 실행할 수 있습니다. 이 제한에는 전체 다시 실행과 일부 작업의 다시 실행이 모두 포함됩니다. | ![예](../../../github-actions/img/octicon-check.svg){width="16"} 지원 티켓 |
| 워크플로 파일 | 워크플로 파일 크기 | 파일당 500KB | 500KB보다 큰 워크플로 파일은 실행을 시작하지 않습니다. [워크플로 파일 크기](#workflow-file-size)를 참고하세요. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 검사 | 검사 도구 모음당 검사 실행 | 50,000개 검사 실행/검사 도구 모음 | 검사 도구 모음에는 최대 50,000개의 검사 실행이 있을 수 있습니다. 이 제한은 Checks API를 통해 만든 검사 실행과 GitHub Actions 워크플로 실행이 만든 검사 실행에 적용됩니다. 검사 도구 모음이 이 제한에 도달하면 해당 검사 도구 모음에 추가 검사 실행을 만들 수 없습니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 워크플로 대기열 | 워크플로 트리거 이벤트 속도 제한 | 1500개 이벤트/10초/리포지토리 | 각 리포지토리는 워크플로 실행을 트리거하는 이벤트에 제한이 있습니다. | ![예](../../../github-actions/img/octicon-check.svg){width="16"} 지원 티켓 |
| 워크플로 대기열 | 대기열에 추가된 워크플로 실행 | 500개 워크플로 실행/10초 | 제한에 도달하면 웹훅 이벤트로 트리거되어야 했던 워크플로 실행이 차단되고 대기열에 추가되지 않습니다. 재사용 가능한 워크플로는 단일 엔터티로 간주됩니다. 예를 들어 재사용 가능한 워크플로 30개가 있는 실행은 이 경우 1개로 계산됩니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
|  |
| 워크플로 대기열 | 동시성 그룹 대기열 | 100개 워크플로 실행/동시성 그룹 | `concurrency` 섹션에서 `queue: max`를 사용하면 동시성 그룹당 최대 100개의 작업 또는 워크플로 실행을 대기열에 추가할 수 있습니다. 이 제한을 초과하는 실행은 거부됩니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
|  |
| 자체 호스팅 | 러너 등록 | 1500개 러너/5분/리포지토리/조직/엔터프라이즈 | 러너는 리포지토리/조직/엔터프라이즈별로 등록할 수 있습니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 자체 호스팅 | 러너 그룹당 러너 | 10,000개 러너 | 러너 그룹당 동시에 등록된 러너입니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 자체 호스팅 | 작업 실행 시간 | 5일 | 워크플로의 각 작업은 최대 5일의 실행 시간 동안 실행될 수 있습니다. 작업이 이 제한에 도달하면 작업이 종료되고 실패합니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 자체 호스팅 | 작업 대기열 시간 | 24시간 | 작업은 자동으로 취소되기 전까지 24시간 동안 대기열에 있을 수 있습니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 모든 GitHub 호스팅 러너 | 작업 동시성 | 다양함 | [GitHub 호스팅 러너의 작업 동시성 제한](#job-concurrency-limits-for-github-hosted-runners)을 참고하세요. | ![예](../../../github-actions/img/octicon-check.svg){width="16"} 지원 티켓 |
| 모든 GitHub 호스팅 러너 | 작업 실행 시간 | 6시간 | 워크플로의 각 작업은 최대 6시간의 실행 시간 동안 실행될 수 있습니다. 작업이 이 제한에 도달하면 작업이 종료되고 실패합니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
|  |
| 모든 GitHub 호스팅 러너 | 스토리지 제한 | 다양함 | 자세한 내용은 [모든 GitHub 호스팅 러너의 스토리지 제한](#storage-limits-for-all-github-hosted-runners)을 참고하세요. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
|  |
| 대형 러너 | 러너당 동시성 제한 | 러너 유형에 따라 다름 | 러너를 설정할 때 정해집니다. 일반적으로 Linux CPU 러너의 경우 최대 1,000개이지만 유형에 따라 다릅니다. [GitHub 호스팅 러너의 작업 동시성 제한](#job-concurrency-limits-for-github-hosted-runners)을 참고하세요. | ![예](../../../github-actions/img/octicon-check.svg){width="16"} 지원 티켓 |
| 대형 러너 | 고정 IP 제한 | IP 10개 | 엔터프라이즈 및 조직당 IP 10개입니다. | ![예](../../../github-actions/img/octicon-check.svg){width="16"} 지원 티켓 |
| 대형 러너 | vnet 삽입을 위한 프라이빗 IP 크기 조정 | 30% 버퍼 | 예상되는 최대 작업 동시성을 수용할 수 있는 버퍼가 필요합니다. [대형 러너의 vnet 삽입을 위한 프라이빗 IP 크기 조정](#private-ip-scaling-for-vnet-injection-on-larger-runners)을 참고하세요. | ![예](../../../github-actions/img/octicon-check.svg){width="16"} 구성 가능한 Azure 가상 네트워크 |
| 종속성 캐싱 | 분당 업로드 수 | 분당 200회 | 각 리포지토리는 분당 200회의 캐시 항목 업로드로 제한됩니다. 이 제한을 초과하면 속도 제한이 재설정될 때까지 이후의 캐시 업로드 시도가 실패합니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 종속성 캐싱 | 분당 다운로드 수 | 분당 1500회 | 각 리포지토리는 분당 1500회의 캐시 항목 다운로드로 제한됩니다. 이 제한을 초과하면 속도 제한이 재설정될 때까지 이후의 캐시 다운로드 시도가 실패합니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |
| 종속성 캐싱 | 분당 삭제 수 | 분당 400회 | 각 리포지토리는 분당 400회의 캐시 삭제 작업으로 제한됩니다. 이 제한을 초과하면 속도 제한이 재설정될 때까지 이후의 캐시 삭제 시도가 실패합니다. 키 또는 ID로 캐시를 삭제하는 각 요청은 이 제한에 포함됩니다. | ![아니요](../../../github-actions/img/octicon-x.svg){width="16"} |

### 워크플로 파일 크기

`.github/workflows` 디렉터리의 각 워크플로 파일이 실행을 트리거하려면 500KB 이하여야 합니다. 워크플로 파일의 크기를 줄이려면 공유 로직을 재사용 가능한 워크플로나 복합 액션으로 옮기세요. [워크플로 재사용하기](../how-tos/reuse-automations/reuse-workflows.md) 또는 [복합 액션 만들기](../tutorials/create-actions/create-a-composite-action.md)를 참고하세요.

### GitHub 호스팅 러너의 작업 동시성 제한

GitHub 지원팀은 GitHub Actions의 작업 동시성 제한을 늘릴 수 **있습니다**. 증가를 요청하려면 지원 티켓을 제출하세요.

| 러너 유형 | GitHub 플랜 | 총 동시 작업 수 | 최대 동시 macOS 작업 수 | 최대 동시 GPU 작업 수 |
|---|---|---|---|---|
| 표준 GitHub 호스팅 러너 | Free | 20 | 5 | 해당 없음 |
| 표준 GitHub 호스팅 러너 | Pro | 40 | 5 | 해당 없음 |
| 표준 GitHub 호스팅 러너 | Team | 60 | 5 | 해당 없음 |
| 표준 GitHub 호스팅 러너 | Enterprise | 500 | 50 | 해당 없음 |
| 대형 러너 | Team | 1000 | 5 | 100 |
| 대형 러너 | Enterprise | 1000 | 50 | 100 |

!!! note "Note"

    최대 동시 macOS 작업 수는 표준 GitHub 호스팅 러너와 GitHub 호스팅 대형 러너 간에 공유됩니다.

    수요가 많은 기간에는 macOS 러너에서 실행되는 작업이 시작되는 데 더 오래 걸릴 수 있습니다. GitHub는 macOS 사용량을 모니터링하고 시간이 지남에 따라 수요를 충족하도록 용량을 계획합니다.

### 모든 GitHub 호스팅 러너의 스토리지 제한

GitHub 지원팀은 GitHub Actions의 스토리지 제한을 늘릴 수 **없습니다**.

| 플랜 | 아티팩트 스토리지 | 포함된 컴퓨팅 사용량(월별) | 캐시 스토리지(리포지토리당) | 사용자 지정 이미지 스토리지 |
| ------- | ------- | --------- | ------- | ------- |
| GitHub Free | 500 MB | $12 USD | 10 GB | 해당 없음 |
| GitHub Pro | 1 GB | $18 USD | 10 GB | 해당 없음 |
| 조직용 GitHub Free | 500 MB | $12 USD | 10 GB | 해당 없음 |
| GitHub Team | 2 GB | $18 USD | 10 GB | 75 GB |
| GitHub Enterprise Cloud | 50 GB | $300 USD | 10 GB | 150 GB |

캐시 스토리지 제한과 이를 늘리는 방법에 대한 정보는 [사용 제한 및 제거 정책](workflows-and-actions/dependency-caching.md#usage-limits-and-eviction-policy)을 참고하세요.

### 대형 러너의 vnet 삽입을 위한 프라이빗 IP 크기 조정

vnet 삽입과 함께 대형 러너를 사용할 때는 적절한 서브넷 IP 주소 범위를 결정해야 하며, 예상되는 최대 작업 동시성에 버퍼를 추가하는 것이 좋습니다. 예를 들어 네트워크 구성의 러너가 최대 작업 동시성 300으로 설정된 경우, 최소 390개의 러너를 수용할 수 있는 서브넷 IP 주소 범위를 사용하세요. Azure는 모든 서브넷에서 IP 5개(처음 4개와 마지막 1개)를 예약하므로, 러너 요구 사항에 따라 실질적인 최소 서브넷 크기가 정해집니다. 매우 작은 서브넷(예: /29 이하)은 요구 사항에 충분한 사용 가능 주소를 제공하지 못할 수 있습니다.

## 흔히 도달하는 종속 서비스 제한

GitHub의 [REST API 속도 제한](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)은 GitHub Actions 사용자에게 적용되며, 흔히 도달하는 제한은 다음과 같습니다.

- **인증되지 않은 사용자** \- 공개 데이터만 가져오는 경우 인증되지 않은 요청을 할 수 있습니다. 인증되지 않은 요청은 요청을 한 사용자나 애플리케이션이 아니라 요청이 시작된 IP 주소와 연결됩니다.

    인증되지 않은 요청의 기본 속도 제한은 시간당 60개 요청입니다.

- **인증된 사용자** \- 개인용 액세스 토큰을 사용해 API 요청을 할 수 있습니다. 또한 GitHub App 또는 OAuth 앱에 권한을 부여하면 앱이 사용자를 대신해 API 요청을 할 수 있습니다.

    이러한 모든 요청은 시간당 5,000개 요청이라는 개인 속도 제한에 포함됩니다. GitHub Enterprise Cloud 조직이 소유한 GitHub App이 사용자를 대신해 하는 요청은 시간당 15,000개 요청이라는 더 높은 속도 제한을 갖습니다. 마찬가지로 GitHub Enterprise Cloud 조직이 소유하거나 승인한 OAuth 앱이 사용자를 대신해 하는 요청은 사용자가 해당 GitHub Enterprise Cloud 조직의 구성원인 경우 시간당 15,000개 요청이라는 더 높은 속도 제한을 갖습니다. 그러나 제한이 더 높은 앱이 한 요청은 제한이 더 낮은 인증 방법에서 사용할 수 있는 남은 한도를 줄입니다. 예를 들어 요청 제한이 15,000개인 앱이 사용자를 대신해 10,000개의 요청을 하면, 앱에는 5,000개의 요청이 남아 있더라도 개인용 액세스 토큰의 5,000개 요청 한도는 소진됩니다.

- **GitHub 앱 설치** \- 설치 액세스 토큰으로 인증하는 GitHub App은 시간당 5,000개 요청이라는 설치의 최소 속도 제한을 사용합니다. 설치가 GitHub Enterprise Cloud 조직에 있는 경우 설치의 속도 제한은 시간당 15,000개 요청입니다.

    GitHub Enterprise Cloud 조직에 있지 않은 설치의 경우 설치의 속도 제한은 사용자 수와 리포지토리 수에 따라 조정됩니다. 리포지토리가 20개를 초과하는 설치는 리포지토리마다 시간당 50개의 요청을 추가로 받습니다. 사용자가 20명을 초과하는 조직에 있는 설치는 사용자마다 시간당 50개의 요청을 추가로 받습니다. 속도 제한은 시간당 12,500개 요청을 초과해 늘어날 수 없습니다.

    GitHub App 사용자 액세스 토큰(설치 액세스 토큰과 반대)의 기본 속도 제한은 인증된 사용자의 기본 속도 제한에 따라 결정됩니다. 이 속도 제한은 다른 GitHub App 또는 OAuth 앱이 해당 사용자를 대신해 하는 요청 및 사용자가 개인용 액세스 토큰으로 하는 요청과 합산됩니다. 자세한 내용은 [REST API 속도 제한](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api#primary-rate-limit-for-authenticated-users)을 참고하세요.

- **OAuth 앱 \-** 이러한 요청의 속도 제한은 OAuth 앱당 시간당 5,000개 요청입니다. 앱을 GitHub Enterprise Cloud 조직이 소유한 경우 속도 제한은 시간당 15,000개 요청입니다.
- **GITHUB TOKEN** \- `GITHUB_TOKEN`의 속도 제한은 리포지토리당 시간당 1,000개 요청입니다. GitHub Enterprise Cloud 계정에 속한 리소스에 대한 요청의 경우 제한은 리포지토리당 시간당 15,000개 요청입니다.
- **보조 속도 제한** \- 기본 속도 제한 외에도 GitHub는 남용을 방지하고 모든 사용자가 API를 사용할 수 있도록 보조 속도 제한을 적용하며, 이는 GHEC에서 구성할 수 없습니다. 자세한 내용은 [REST API 속도 제한](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api?apiVersion=2022-11-28#about-secondary-rate-limits)을 참고하세요.

### GitHub Actions에 대한 Docker Hub의 속도 제한

- **공개 이미지를 가져오는 GitHub 호스팅 러너:** Docker Hub의 속도 제한이 적용되지 않습니다.
- **비공개 이미지를 가져오는 GitHub 호스팅 러너:** Docker Hub에서 비공개 이미지를 가져오는 데는 속도 제한이 적용됩니다.
- **공개 또는 비공개 이미지를 가져오는 자체 호스팅 러너:** Docker Hub에서 이미지를 가져오는 데는 항상 속도 제한이 적용됩니다.
