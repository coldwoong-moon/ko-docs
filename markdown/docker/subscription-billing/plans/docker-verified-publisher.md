<!-- 원문: https://docs.docker.com/subscription-billing/plans/docker-verified-publisher/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Verified Publisher 요금제

!!! tip "Tip"

    DVP 요금제를 구독하려면 먼저 신청이 승인되어야 합니다. [DVP Starter 또는 Growth 신청하기](#apply-for-dvp-starter-or-growth)를 참고하세요.

[Docker Verified Publisher(DVP)](../../docker-hub/repos/manage/trusted-content/dvp-program.md)는 Docker Hub에서 콘텐츠를 배포하는 상업적 게시자를 위한 프로그램입니다. DVP Starter와 DVP Growth는 확인된 게시자 지위에 게시자 분석과 보고를 더한 유료 조직 요금제입니다.

- DVP Starter에는 확인된 게시자 배지, 검색 순위 우선 노출, [Docker Scout](../../scout/index.md) 취약점 스캔, 주간 및 월간 요약 보고서가 포함됩니다.
- DVP Growth에는 DVP Starter의 모든 항목과 함께 추세, 도메인 수준 보고서, 벤치마크 보고서가 포함되며, 소비 도메인 25개가 기본 제공됩니다.

요금제 비교는 [DVP 랜딩 페이지](https://hub.docker.com/publisher-program)를 참고하세요.

## 사용법

DVP 요금제는 조직이 보유할 수 있으며, DVP 사용 권한은 조직 네임스페이스별로 적용됩니다. 네임스페이스를 여러 개 운영한다면 각각 별도로 DVP를 신청해야 합니다. Docker Personal 또는 Docker Pro 계정만 있다면 신청할 때 조직을 생성할 수 있습니다.

소비 도메인은 이미지를 풀하는 고유한 회사 도메인입니다. DVP Growth에서는 결제 포털에서 소비 도메인을 25개 단위로 추가할 수 있습니다. 단계는 [소비 도메인 추가하기](#add-consuming-domains)를 참고하세요.

확인된 게시자가 이용할 수 있는 보고서에 관한 자세한 내용은 [인사이트와 분석](../../docker-hub/repos/manage/trusted-content/insights-analytics.md)을 참고하세요.

## DVP Starter 또는 Growth 신청하기

DVP Starter나 DVP Growth를 추가하려면 DVP 요금제를 신청해야 합니다. Docker가 신청을 승인하면 결제를 완료하여 구독합니다.

1. [DVP 랜딩 페이지](https://hub.docker.com/publisher-program)로 이동합니다. 이 페이지에는 DVP Starter와 DVP Growth에 관한 정보가 있습니다.
1. **Apply for DVP**를 선택합니다. 메시지가 표시되면 로그인합니다.
1. 기존 조직 네임스페이스를 선택하거나 필요하면 새로 생성합니다.
1. 게시할 콘텐츠를 입력하고 DVP Starter 또는 DVP Growth를 선택합니다.
1. **Submit application**으로 신청서를 제출하여 검토를 요청합니다.
1. 승인되면 Docker가 결제 링크를 이메일로 보냅니다. 링크를 연 다음 DVP Starter 또는 DVP Growth를 선택합니다.
1. 결제 정보를 확인하고 결제 단계로 진행하여 결제를 완료합니다.

!!! important "Important"

    Docker는 신청을 승인한 뒤 결제 링크를 이메일로 보냅니다. 요금은 결제를 완료할 때 청구됩니다.

## 소비 도메인 추가하기

DVP Growth 요금제에서는 결제 포털에서 소비 도메인을 추가할 수 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active plans**에서 **Docker Verified Publisher** 옆의 **Manage**를 선택합니다.
1. **Consuming Domains** 아래에서 **Add consuming domains**를 선택합니다.
1. 구독에 추가할 소비 도메인 수를 선택합니다.
1. 결제 정보를 확인하고 결제 단계로 진행하여 결제를 완료합니다.

## 결제 주기

DVP Starter와 DVP Growth는 매년 청구됩니다. 새로 신청하지 않고도 DVP Starter에서 DVP Growth로 업그레이드할 수 있습니다. 업그레이드는 즉시 적용됩니다. 다운그레이드는 연간 기간이 끝날 때 적용됩니다. 단계는 [업그레이드 또는 다운그레이드하기](#upgrade-or-downgrade)를 참고하세요.

DVP Growth에서 추가한 소비 도메인은 구매일부터 남은 결제 기간까지 일할 계산되며, 연간 구독이 끝나면 만료됩니다. 추가한 도메인 수는 언제든지 줄일 수 있습니다. 제거는 현재 결제 주기가 끝날 때 적용됩니다.

!!! important "Important"

    추가한 소비 도메인을 줄이거나 DVP 요금제를 종료해도 주기 중간에는 환불되지 않습니다.

## 업그레이드 또는 다운그레이드하기

결제 포털에서 DVP Starter와 DVP Growth 사이를 전환할 수 있습니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active plans**에서 **Docker Verified Publisher** 옆의 **Manage**를 선택합니다.
1. 원하는 변경을 선택합니다.

    - 업그레이드하려면 **Upgrade to Growth**를 선택한 다음 결제 정보를 확인하고 결제 단계로 진행하여 결제를 완료합니다. 업그레이드는 즉시 적용됩니다.
    - 다운그레이드하려면 **Downgrade to Starter**를 선택합니다. 다운그레이드는 연간 기간이 끝날 때로 예약되며, 그때까지 DVP Growth가 유지됩니다.

다운그레이드를 예약했다가 마음이 바뀌면 **Manage**를 선택한 다음 **Cancel scheduled downgrade**를 선택하여 갱신 후에도 DVP Growth를 유지합니다.

## 자동 갱신 비활성화하기

DVP 요금제를 종료하려면 자동 갱신을 비활성화합니다. 요금제는 결제 기간이 끝날 때까지 활성 상태로 유지되다가 만료됩니다. 자동 갱신을 비활성화하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active plans**에서 **Docker Verified Publisher** 옆의 **Manage**를 선택합니다.
1. **Disable auto-renewal**을 선택합니다.
1. 선택 사항입니다. 소비 도메인을 제거하려면 **Remove consuming domains**를 선택한 다음 제거할 수를 선택합니다.

자동 갱신을 비활성화했지만 요금제가 아직 활성 상태라면 **Manage**에 **Enable auto-renewal**이 포함됩니다.
