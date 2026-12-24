<!-- 원문: https://docs.docker.com/subscription-billing/plans/docker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 요금제

Docker 요금제를 이용하면 무료 Docker Personal 요금제에서 더 높은 사용 한도, 상업용 라이선스, 확장된 기능을 제공하는 유료 요금제로 계정을 업그레이드할 수 있습니다.

- Docker Personal은 개인 개발자에게 무료입니다. Docker Pro에는 무제한 비공개 저장소, Docker Build Cloud, Docker Desktop의 상업적 사용이 추가됩니다.
- Docker Team과 Docker Business는 조직용 요금제입니다. Team에는 감사 로그와 역할 기반 접근 제어가 추가됩니다. Business에는 싱글 사인온(SSO), SCIM, Hardened Docker Desktop, Image Access Management가 추가됩니다.

Docker Pro로 업그레이드하려면 <a href="https://www.docker.com/pricing/" id="dkr_docs_pricing_docker_pro" class="link" rel="noopener">Docker 가격 페이지</a>로 이동하여 **Buy now**를 선택합니다. Docker Team이나 Docker Business로 업그레이드하려면 [요금제 관리하기](../manage/plans.md)를 참고하세요.

## 사용법

Docker Personal과 Docker Pro는 개인 계정에 적용됩니다. Docker Team과 Docker Business는 조직 계정에 적용됩니다. 전체 기능과 가격 비교는 <a href="https://www.docker.com/pricing/" id="dkr_docs_index_pricing_docker_plans" class="link" rel="noopener">Docker 가격 페이지</a>를 참고하세요.

!!! tip "Tip"

    Personal 요금제에서 Team 요금제로 업그레이드하면서 사용자 이름을 유지하려면 [사용자 계정을 조직으로 전환](../../accounts/organization/setup/convert-account.md)하세요.

## 결제 주기

Docker 요금제는 사용자당 월 정액으로 청구되며, 월간 또는 연간 결제를 선택할 수 있습니다. 요금제를 업그레이드하면 모든 기능과 사용 권한을 즉시 이용할 수 있습니다.

### 연간 결제로 전환하기

구독을 직접 관리하고 요금제가 매월 청구되는 경우 동작 메뉴에 **Switch to annual billing**이 포함됩니다. 검토 화면에는 연간 총액과 현재 월간 기간의 미사용분에 대한 **Prorated credit**이 표시됩니다. 오늘 결제할 금액은 **Prorated for this year**로 표시됩니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active subscriptions**에서 Docker 요금제 옆의 동작 메뉴를 선택합니다.
1. **Switch to annual billing**을 선택합니다.
1. 연간 총액과 일할 계산된 크레딧을 검토한 다음 결제를 완료합니다.

### 조직 시트

Docker Team과 Docker Business에서는 시트마다 유료 요금제가 구성원 한 명에게 추가로 적용됩니다. 사용하지 않는 시트만 제거할 수 있습니다. 더 많이 제거하려면 먼저 조직에서 [구성원을 제거](../../accounts/organization/manage/members.md#remove-member-from-organization)하세요.

시트를 추가하거나 제거하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인한 다음 조직 계정을 선택합니다.
1. **Billing**으로 이동하여 Overview 페이지를 연 다음 **Active subscriptions**로 이동합니다.
1. Docker Team 또는 Docker Business 타일에서 동작 메뉴를 선택한 다음 **Add seats** 또는 **Remove seats**를 선택합니다.
1. 시트 수를 선택하고 새 총액을 검토합니다.
1. 시트를 추가하는 경우 결제 정보를 확인하고 결제 단계로 진행하여 결제를 완료합니다.

Docker Home에서 시트를 관리하는 방법은 [시트 관리하기](../../accounts/organization/manage/manage-seats.md)를 참고하세요.

### Docker Offload 라이선스

[Docker Offload](../../offload/index.md) 라이선스는 Docker Team과 Docker Business 요금제에서 이용할 수 있습니다. 계정에 라이선스가 할당되면 조직 소유자가 Docker Home에서 [라이선스를 관리](../../accounts/organization/manage/manage-licenses.md)할 수 있습니다.

Docker Offload 라이선스를 추가하려면 <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_plans_docker_offload" class="link" rel="noopener">영업팀에 문의</a>해야 합니다.

### Docker Build Cloud 시간(분)

각 요금제에는 매월 기본으로 제공되는 [Docker Build Cloud](../../build-cloud/index.md) 빌드 시간(분)이 포함됩니다. 기본 제공 시간은 연간 또는 월간 주기로 초기화되며 누적되지 않습니다. 추가로 구매한 시간은 결제 기간이 끝나면 만료됩니다.

시간을 추가로 구매하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에서 조직을 선택합니다.
1. **Build Cloud**를 선택한 다음 **Build minutes**를 선택합니다.
1. **Minute breakdown** 표에서 **Add minutes**를 선택합니다.
1. 추가할 시간(분)을 선택합니다.
1. 결제 정보를 확인하고 결제 단계로 진행하여 결제를 완료합니다.

추가한 시간은 Build minutes 페이지에 즉시 표시됩니다.

### Testcontainers Cloud 시간(분)

각 요금제에는 매월 기본으로 제공되는 Testcontainers Cloud 런타임 시간(분)이 포함됩니다. 기본 제공 시간은 매월 초기화되며 누적되지 않습니다.

Testcontainers Cloud 런타임 시간은 두 가지 방법으로 추가할 수 있습니다.

- <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_plans_docker_testcontainers" class="link" rel="noopener">영업팀에 문의</a>하여 런타임 시간을 100분당 3달러에 선구매합니다. 선구매한 시간은 결제 기간이 끝나면 만료됩니다.
- 온디맨드 런타임 시간을 100분당 4달러에 사용합니다. 요금은 매월 주기가 끝날 때 청구됩니다.

## Docker 요금제 취소하기

!!! note "Note"

    영업 지원 Docker Business 요금제를 사용한다면 계정 관리자에게 연락하여 취소하세요.

갱신일 전에는 언제든지 취소할 수 있지만 요금제를 일시 중지하거나 연기할 수는 없습니다. 요금제의 미사용분은 환불되지 않지만, 현재 결제 주기가 끝날 때까지 유료 기능을 계속 이용할 수 있습니다. 기한까지 청구서가 결제되지 않으면 기한일부터 15일의 유예 기간이 시작됩니다.

!!! note "Note"

    결제 기간은 UTC로 계산됩니다. UTC−7 또는 UTC−8인 미국 태평양 시간처럼 UTC보다 늦은 시간대에 있다면, 현지 시간으로 늦은 시각에 취소하거나 변경한 내용이 다음 결제일에 해당할 수 있습니다.

유료 요금제를 취소하면 공동 작업자와 조직 구성원에게 다음과 같은 영향이 있을 수 있습니다.

- Docker Pro의 비공개 저장소 공동 작업자가 제거되고 추가 비공개 저장소가 잠깁니다.
- 비밀번호 없이 SCIM으로 프로비저닝된 Docker Team 또는 Docker Business 구성원은 로그인할 수 없게 됩니다. 조직에서 싱글 사인온을 사용한다면 SSO 연결과 확인된 도메인을 제거하세요.
- 유료 개인 및 조직 요금제의 경우 새 요금제 한도에 맞게 비공개 저장소를 전환해야 합니다.

유료 요금제를 취소하면 계정이 Docker Personal 또는 기본 조직 계정으로 돌아갑니다. 요금제를 취소하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active subscriptions**에서 Docker 요금제 옆의 동작 메뉴를 선택합니다.
1. **Cancel plan**을 선택하고 피드백 설문을 완료합니다.

취소한 요금제가 아직 현재 결제 주기 안에 있으면 동작 메뉴에 **Reactivate**가 포함됩니다.

## 다음 단계

- 요금제를 추가하거나 업그레이드하려면 [요금제 관리하기](../manage/plans.md)를 참고하세요.
- 조직의 시트를 관리하려면 [시트 관리하기](../../accounts/organization/manage/manage-seats.md)를 참고하세요.
- 요금제 전반의 사용량을 추적하려면 [사용량](../manage/index.md#usage)을 참고하세요.
