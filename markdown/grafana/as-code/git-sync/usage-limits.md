<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/usage-limits/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용량 및 성능 제한

!!! note

    Git Sync 기능은 계속 발전하고 있습니다. 지원이 필요하거나 문제를 발견하면 [Grafana에 문의](https://grafana.com/help/)하여 이 기능을 개선하는 데 도움을 주세요.

## 성능 고려 사항

Git Sync를 활성화하면 데이터베이스 부하가 증가할 수 있으며, 특히 Grafana 인스턴스에 폴더와 중첩 폴더가 많은 경우 그렇습니다. 비프로덕션 환경에서 성능에 미치는 영향이 있는지 평가하세요.

## 사용량 등급 및 제한

다음과 같은 Git Sync 등급별 제한이 적용됩니다.

| 등급 | **Cloud - Free** | **Cloud - 기타** | **온프레미스 OSS** | **온프레미스 Enterprise** |
| ----------------------------------------- | ---------------- | ----------------- | --------------- | ---------------------- |
| 저장소 수 | 1 | 10 | 10(기본값) | 10(기본값) |
| 저장소당 동기화되는 리소스 수 | 20 | 1,000 | 제한 없음 | 제한 없음 |

!!! note

    Grafana Cloud에서는 설정으로 등급 제한을 변경할 수 없습니다. 더 높은 연결 제한이 필요하면 지원팀에 문의하거나, 팀 또는 마이크로서비스마다 하나의 연결을 사용하는 대신 [용량을 기준으로 샤딩](#shard-by-capacity-not-by-team)하세요.

    자체 관리형 Grafana(OSS 또는 Enterprise)에서 표의 저장소 수 **10**은 엄격한 상한이 아니라 **기본값**입니다. Grafana 설정 파일의 `[provisioning] max_repositories`로 값을 높이거나 제한을 제거할 수 있습니다. 온프레미스의 저장소당 리소스는 기본적으로 무제한(`max_resources_per_repository = 0`)이며, 원하는 경우 상한을 설정할 수 있습니다.

    자세한 내용은 [사용량 제한 수정하기](#modify-your-usage-limits)를 참고하세요.

### 권장 제한

Grafana Cloud에서 저장소 연결 제한은 스택별 제한입니다. 자체 관리형 Grafana에서 실제 제한은 `max_repositories`에 설정한 값(기본값 `10`)입니다.

**현재로서는 저장소 연결당 1,000개를 초과하는 리소스를 동기화하지 마세요.** 이는 임의의 상한이 아닙니다. 연결당 리소스가 대략 1,000개를 넘으면 동기화 워크플로가 Grafana 자체에 눈에 띄는 부하를 주며, 이로 인해 동기화가 느려지고 데이터베이스 부하가 증가할 수 있습니다.

이 두 제한은 모두 초기 수치입니다. Git Sync가 성숙해짐에 따라 이러한 제한은 몇 배에서 몇십 배로 높아질 예정입니다. 목표는 Git Sync가 스택당 약 100개의 저장소 연결을, 장기적으로는 대략 1,000개까지 지원하고, 연결당 동기화할 수 있는 리소스 수도 비슷하게 늘리는 것입니다.

이러한 제한이 Git Sync 사용에 영향을 주고 있다면 [문의](../../developer-resources/contribute/index.md#communicate-with-grafana)하여 상황을 설명해 주세요. 아이디어나 제안을 공유해도 좋습니다.

사용량 및 스토리지 제한에 대한 자세한 내용은 [대시보드 및 폴더 제한](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/manage-invoices/understand-your-invoice/usage-limits/#other-usage-limits)을 참고하세요.

### 사용량 제한 수정하기

사용량 제한을 변경하기 전에 구체적인 사용 사례를 검토하세요. 저장소 구조를 신중하게 설계하고 지원할 수 있는 저장소 수와 리소스 수를 결정하세요. 예를 들어 저장소당 리소스를 1,000개 넘게 설정하면 시스템 성능에 영향을 줄 수 있습니다.

많은 경우 [저장소당 리소스 1,000개를 넘어 확장하기](#scale-beyond-1000-resources-per-repository)에 설명된 것처럼 단일 저장소를 여러 연결로 나누는 것이 제한을 높이는 것보다 나은 선택입니다.

#### Grafana Cloud

Grafana Cloud에서는 제한이 등급별로 적용되며 설정으로 편집할 수 없습니다. 10개 연결 제한은 요청 시 약간 늘릴 수 있지만, 등급 제한을 변경하지 않고 더 많은 리소스를 동기화하려면 단일 저장소를 여러 연결로 나누는 방법을 권장합니다.

제한 증가는 자동으로 승인되지 않습니다. 증가를 요청하면 지원팀은 현재 제한이 충분하지 않은 이유를 이해하기 위해 사용 사례를 설명해 달라고 요청하고, 증가가 필요한지와 스택 성능에 안전한지를 평가합니다.

#### Grafana OSS/Enterprise

온프레미스 Grafana(OSS 또는 Enterprise)에서 표의 저장소 **10**개라는 값은 엄격한 상한이 아니라 기본값일 뿐입니다. 저장소당 리소스는 기본적으로 무제한으로 유지됩니다. 연결당 리소스 1,000개라는 수치는 온프레미스의 기본 상한이 아니라 성능 권장 사항입니다.

온프레미스 사용자는 아래에 설명된 대로 설정을 통해 제한을 직접 변경할 수 있습니다.

제한을 사용자 지정하려면 다음 설정 중 하나를 사용하세요.

- `max_repositories`를 사용하여 동기화할 수 있는 저장소 수를 설정합니다. 기본값은 `10`입니다. 저장소를 무제한으로 사용하려면 `0`으로 설정합니다. 자세한 내용은 Grafana 설정 섹션의 [`max_repositories`](../../setup-grafana/configure-grafana/index.md#max_repositories)를 참고하세요.
- `max_resources_per_repository`를 사용하여 저장소당 동기화할 리소스 수를 설정합니다. 기본값은 `0`(무제한)입니다. 자세한 내용은 Grafana 설정 섹션의 [`max_resources_per_repository`](../../setup-grafana/configure-grafana/index.md#max_resources_per_repository)를 참고하세요.

### 저장소당 리소스 1,000개를 넘어 확장하기

단일 저장소에 1,000개를 초과하는 리소스가 있더라도 저장소당 제한을 높일 필요는 없습니다. 대신 같은 저장소를 여러 번 연결하고 각 연결이 저장소의 서로 다른 폴더(경로)를 가리키게 하세요. 각 연결은 자체 리소스 하위 집합을 동기화하며 1,000개 리소스 권장 사항에 독립적으로 포함됩니다.

스택은 최대 10개의 저장소 연결을 허용하므로, 각 연결을 권장 범위 안에 유지하면서 단일 저장소에서 최대 약 10,000개의 리소스를 동기화할 수 있습니다.

단일 저장소를 여러 연결로 나눌 때는 각 연결에 [폴더 없는 동기화](key-concepts.md#sync-targets)를 사용하세요. 폴더 동기화(기본값)를 사용하면 모든 연결이 저장소 이름을 딴 자체 래퍼 폴더를 생성하므로, 저장소를 나누면 폴더 계층 구조가 바뀌고 리소스가 한 단계 더 깊이 중첩됩니다. 폴더 없는 동기화는 각 연결의 리소스를 최상위 수준에 배치하므로 저장소를 나눠도 Grafana에서 대시보드와 폴더가 구성되는 방식에 영향을 주지 않습니다.

그보다 더 많이 필요한 경우 Cloud 스택의 10개 연결 제한을 요청에 따라 약간 늘릴 수 있습니다. 지원팀에 문의하여 사용 사례를 논의하세요.

Grafana Cloud에서 이렇게 많은 리소스를 동기화하면 스택의 최대 대시보드 수를 초과할 수도 있습니다. 이 경우 해당 제한도 늘려야 합니다. 대시보드 제한을 검토하고 조정하려면 [대시보드 및 폴더 제한](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/manage-invoices/understand-your-invoice/usage-limits/#other-usage-limits)을 참고하세요.

#### 팀이 아닌 용량을 기준으로 샤딩하기

팀이나 테넌트가 많으면 각 팀이 자체 연결에 매핑되도록 팀마다 하나의 연결을 생성하고 싶어질 수 있습니다. 하지만 이 방식은 피하세요. 연결을 빠르게 소비하고, 팀이 늘어나면 확장되지 않으며, Grafana Cloud에서는 단일 스택에 이 방식에 필요한 수백 개의 연결을 부여할 수 없습니다.

대신 용량을 기준으로 샤딩하세요. 하나의 저장소를 생성하고, 각각 최대 약 1,000개의 리소스가 들어가는 소수의 샤드 폴더로 팀을 그룹화하고, 각 샤드 폴더를 별도로 연결합니다. 예를 들어 190개 팀과 900개 리소스가 있는 고객은 현재 단일 샤드에 여유 있게 들어갑니다.

```
your-org/grafana-manifests/
├── shard-1/        ← ~900 resources today, connected now
│   ├── team-a/
│   ├── team-b/
│   └── ...
├── shard-2/        ← empty for now, add a connection when shard-1 approaches 1,000
├── shard-3/        ← add later as you keep growing
└── shard-4/        ← ...up to 10 shards / connections per stack
```

리소스 수가 늘어나면 `shard-2`, `shard-3` 및 이후 샤드를 추가하고 각각 연결하세요. 부하의 균형을 맞추기 위해 언제든지 샤드 간에 팀을 옮길 수 있으므로, 실제로 필요한 연결에 대해서만 비용을 지불하고 저장소를 재구성하지 않고도 10개 연결 제한까지 확장할 수 있습니다.

구성상 샤딩이 실용적이지 않으면 연결당 리소스 제한을 예를 들어 1,000에서 1,200~1,500 범위로 적당히 높여 보세요. 이는 약간의 여유를 확보하기 위한 작은 조정이지 자릿수가 바뀌는 증가가 아닙니다. 그래도 Grafana에 미치는 성능 영향 때문에 연결당 리소스 1,500개를 넘기지 마세요. 훨씬 더 큰 규모에서는 여전히 샤딩을 권장합니다.

## 호환되는 Git 제공업체

Git Sync는 Pure Git 저장소 유형을 통해 모든 Git 제공업체에서 사용할 수 있으며, GitHub, GitLab, Bitbucket에는 전용 향상된 통합을 제공합니다.

| **제공업체** | **사용 가능한 에디션** | **인증** |
| ------------------------------------ | ---------------------- | ----------------------------------------------- |
| Pure Git | Cloud, OSS, Enterprise | 개인 액세스 토큰 또는 OAuth 앱 |
| GitHub | Cloud, OSS, Enterprise | 개인 액세스 토큰, GitHub App 또는 OAuth 앱 |
| GitHub Enterprise(Server 및 Cloud) | Cloud, Enterprise | 개인 액세스 토큰, GitHub App 또는 OAuth 앱 |
| GitLab | Cloud, Enterprise | 개인 액세스 토큰 또는 OAuth 앱 |
| Bitbucket | Cloud, Enterprise | 범위가 있는 API 토큰 또는 OAuth 앱 |

Pure Git, GitLab, Bitbucket은 Grafana v12.4.x 이상에서만 지원됩니다. 설정하려면 [Git 제공업체 활성화하기](git-sync-setup/set-up-before.md#enable-git-providers)를 참고하세요. 자체 관리형 Grafana에서 OAuth 앱을 사용할 수 있게 하려면 [OAuth 연결 유형 활성화하기](git-sync-setup/set-up-before.md#enable-oauth-connection-types)를 참고하세요.

Git에 대해 더 알아보려면 공식 Git 문서에 있는 [Pro Git 책](https://git-scm.com/book/en/v2)의 [시작하기 - 버전 관리란?](https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control)을 참고하세요.

### Pure Git 저장소 유형

Pure Git 저장소 유형은 제공업체별 로직 없이 [Smart HTTP 프로토콜 v2](https://git-scm.com/docs/protocol-v2)(HTTPS를 통한 Git)를 사용합니다. Pure Git은 핵심 Git Sync 워크플로를 제공합니다. 즉, 저장소가 단일 정보 출처이고, UI에서 대시보드를 편집할 수 있으며, Grafana가 동기화된 상태를 유지합니다.

!!! note

    Pure Git은 **Smart HTTP 프로토콜 v2**만 지원합니다. 이전 프로토콜 버전(v1, v0)과 SSH 전송은 지원되지 않습니다.

    Git 서버가 HTTPS를 통한 프로토콜 v2를 지원하는지 확인하세요. Azure DevOps 같은 일부 제공업체는 v1만 사용하므로 Git Sync와 호환되지 않습니다.

그러나 Pure Git에는 웹훅 기반 즉시 동기화, 자동화된 PR 댓글, 소스 파일로의 딥 링크처럼 제공업체 API가 필요한 기능이 포함되지 않습니다.

### 향상된 통합: GitHub, GitHub Enterprise, GitLab, Bitbucket

Git 제공업체가 GitHub, GitHub Enterprise(Server 및 Cloud), GitLab 또는 Bitbucket이면 향상된 통합을 사용하세요. 향상된 통합은 사용 중인 플랫폼을 이해하므로 대시보드 미리 보기가 있는 자동화된 풀 리퀘스트 댓글, 웹훅 기반 즉시 동기화, Grafana에서 제공업체 UI의 소스 파일로 직접 이동하는 기능 등 네이티브처럼 느껴지는 워크플로를 사용할 수 있습니다.

GitHub 향상된 통합은 현재 기능이 가장 완전한 경험을 제공합니다. Grafana OSS, Enterprise, Cloud에서 사용할 수 있으며, 더 풍부한 풀 리퀘스트 워크플로, Grafana와 GitHub 간의 더 깊은 연결, 검토 프로세스와의 더 긴밀한 통합을 제공합니다.

GitLab 및 Bitbucket 통합은 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다. 현재는 덜 발전된 상태이지만 풀 리퀘스트 워크플로, 연결, 동기화 동작이 계속 개선될 예정입니다.

## 여러 조직에서 Git Sync 사용하기

자체 관리형 Grafana 인스턴스는 여러 조직을 지원합니다. Grafana OSS/Enterprise를 사용하는 경우 각 조직에서 Git Sync를 독립적으로 설정할 수 있으며, 한 조직에서 동기화하는 내용은 다른 조직에 영향을 주지 않습니다. 별도의 조직에서 하나의 Grafana 인스턴스를 공유하는 팀은 각각 Git에서 자체 프로비저닝을 관리할 수 있습니다.

이 기능은 Grafana 13.0.4부터 사용할 수 있지만 Grafana 13.1.1부터 지원됩니다.

### 자체 관리형 Grafana에서 여러 조직 설정하기

코드 또는 Terraform으로 Git Sync를 설정하면서 여러 조직을 설정하려면 `org_id`를 이 리소스가 속한 Grafana 조직 ID로 설정하세요. 설정하면 이 리소스에 대해서만 프로바이더의 `org_id`를 재정의합니다. 이 값을 수정하면 새 조직에서 리소스를 다시 생성해야 합니다.

이 옵션은 Grafana Cloud에서 지원되지 않습니다. Grafana Cloud에서는 대신 `stack_id`로 스택을 설정해야 합니다.

## 리소스 지원 및 호환성

**Git Sync는 대시보드와 폴더만 지원합니다**. 알림, 데이터 소스, 패널 및 기타 리소스는 아직 지원되지 않습니다.

Grafana Cloud 사용자는 [Grafana 로드맵 포털](https://grafana.ideas.aha.io/ideas)에서 향후 개선 사항을 확인할 수 있습니다.

### 리소스 호환성

Grafana OSS 또는 Grafana Enterprise에서 Git Sync를 사용하는 경우 지원되는 일부 리소스의 데이터 형식이 호환되지 않을 수 있습니다. 이 경우 동기화가 차단됩니다. 호환성 문제는 향후 제공될 마이그레이션 도구로 해결될 예정입니다.

리소스는 다음 중 하나일 수 있습니다.

| 리소스의 상태 | **호환됨** | **호환되지 않음** |
| ---------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **지원됨** | 리소스를 Git Sync로 관리할 수 있습니다. | 리소스가 지원되지만 호환성 문제가 있습니다. Git Sync로 관리할 수 **없습니다**. |
| **지원되지 않음** | 리소스가 지원되지 **않으며** Git Sync로 관리할 수 **없습니다**. | 해당 없음. |

### 중첩 폴더

Git Sync는 저장소 안에서 최대 4개의 중첩 폴더를 지원합니다.

## 알려진 제한 사항

### Git Sync로 마이그레이션

**전체 인스턴스 동기화는 실험적 기능입니다.**

리소스를 Git Sync로 마이그레이션하는 동안에도 리소스를 생성, 편집, 삭제할 수 있지만 변경 사항이 내보내지지 않을 수 있습니다. 이 과정에 걸리는 시간은 관련된 리소스의 수에 따라 다릅니다.

### 기존 리소스 사용하기

기존 리소스를 프로비저닝된 Git Sync 리소스로 추가하려면 대시보드 가져오기 도구를 사용하거나, UI에서 저장하거나, JSON 파일로 저장하여 동기화된 저장소에 커밋하거나, `gcx`를 사용할 수 있습니다. 자세한 내용은 [Grafana에서 프로비저닝되지 않은 리소스 내보내기](add-resources/index.md)를 참고하세요. 기존 대시보드를 마이그레이션하면 폴더 구조가 프로비저닝된 저장소에 복제됩니다.

!!! caution

    같은 UID를 가진 관리되지 않는 리소스가 Grafana에 존재하는 동안에는 Git Sync가 리소스의 소유권을 가질 수 없으므로, 프로비저닝된 리소스로 전환하려면 원본 리소스를 수동으로 제거해야 할 수 있습니다. 리소스 삭제에는 운영상 주의할 점이 따르므로 자세한 내용은 [Grafana에서 기존 리소스를 삭제하는 방법](add-resources/dashboards-migrate.md#step-2-delete-the-original-dashboards)을 참고하세요.

### 리소스 복원하기

현재 UI에서는 리소스를 복원할 수 없습니다. 대신 PR을 올려 GitHub 저장소에서 직접 대시보드를 복원할 수 있으며, 그러면 Grafana에서 업데이트됩니다.
