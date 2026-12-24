<!-- 원문: https://docs.docker.com/subscription-billing/plans/dhi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DHI 요금제

[Docker Hardened Images(DHI)](../../dhi/index.md)는 Docker가 유지 관리하는 안전하고 최소화된 프로덕션용 컨테이너 이미지입니다.

- DHI Community는 무료이며 모든 개발자가 이용할 수 있습니다.
- DHI Select는 규정 준수에 대비된 이미지와 SLA가 보장되는 패치가 필요한 조직을 위한 유료 요금제입니다. 결제 포털에서 직접 구매할 수 있습니다.
- DHI Enterprise는 고급 보안과 사용자 지정이 필요한 조직을 위한 요금제입니다. 구독하려면 <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_plans_dhi_enterprise" class="link" rel="noopener">영업팀에 문의</a>하세요.

전체 요금제 비교는 [Docker 가격 페이지](https://www.docker.com/pricing/)를 참고하세요.

## 사용법

DHI Community를 이용하면 추가 비용이나 설정 없이 공개 레지스트리의 강화된 기본 이미지를 사용할 수 있습니다. 어느 조직이든 `dhi.io`에서 강화된 기본 이미지를 직접 풀할 수 있습니다.

DHI Community에서 DHI Select로 업그레이드하면 조직의 네임스페이스로 미러링되는 저장소를 정해진 수만큼 구매하게 됩니다. 사용 권한의 범위는 결제할 때 지정한 조직 계정으로 한정됩니다. 그 후 모든 조직 구성원이 미러링된 저장소에서 풀할 수 있습니다.

DHI Enterprise는 DHI Select에 무제한 사용자 지정, 선택적인 전체 카탈로그 접근 권한, Hardened System Packages 저장소, Extended Lifecycle Support 추가 기능을 더한 것입니다.

저장소를 설정하고 관리하는 자세한 방법은 [DHI Select 및 Enterprise 시작하기](../../dhi/how-to/select-enterprise.md)를 참고하세요.

!!! tip "Tip"

    EU 데이터 상주는 얼리 액세스 단계입니다. Docker는 조직의 DHI 구독을 EU 리전에 프로비저닝할 수 있습니다. 요청하려면 Docker 계정 담당자나 <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_plans_dhi_eu_region" class="link" rel="noopener">Docker 영업팀</a>에 문의하세요. 자세한 내용은 [Docker Hardened Images의 EU 데이터 상주](../../dhi/explore/eu-region.md)를 참고하세요.

## 결제 주기

DHI Select는 요금제 시작일부터 저장소별로 청구되는 연간 요금제입니다. 주기 중간에 추가한 저장소는 남은 결제 기간에 대해 일할 계산됩니다. 단계는 [저장소 추가하기](#add-repositories)를 참고하세요.

## 저장소 추가하기

추가한 저장소는 즉시 적용되며 남은 결제 기간에 대해 일할 계산됩니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active plans**에서 **Hardened Images** 옆의 **Manage**를 선택합니다.
1. **Add repositories**를 선택합니다.
1. 저장소 수를 선택하고 결제 정보를 확인한 다음 결제 단계로 진행하여 결제를 완료합니다.

## 자동 갱신 비활성화하기

요금제를 DHI Community로 되돌리려면 자동 갱신을 비활성화해야 합니다. 자동 갱신 비활성화는 현재 결제 주기가 끝날 때 적용되며, 그때까지 저장소 접근 권한은 유지됩니다. 자동 갱신을 비활성화하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active plans**에서 **Hardened Images** 옆의 **Manage**를 선택합니다.
1. **Disable auto-renewal**을 선택합니다.

자동 갱신을 비활성화했지만 요금제가 아직 활성 상태라면 **Manage**에 **Enable auto-renewal**이 포함됩니다.

## 저장소 제거하기

요금제에서 저장소를 제거할 수도 있습니다. 저장소 제거는 현재 결제 주기가 끝날 때 적용됩니다. 저장소는 언제든지 제거할 수 있지만, 주기 중간에 요금제를 중단하고 부분 환불을 받을 수는 없습니다. 주기가 끝날 때까지 저장소 접근 권한은 유지됩니다.

저장소를 제거하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 **Billing**으로 이동합니다.
1. **Active plans**에서 **Hardened Images** 옆의 **Manage**를 선택합니다.

    - 저장소 수를 조정하려면 **Remove repositories**를 선택합니다.
    - 갱신 후에도 현재 저장소 수를 유지하려면 **Cancel scheduled change**를 선택합니다.
    - 취소와 저장소 제거는 현재 연간 결제 주기가 끝날 때 적용됩니다.

DHI Enterprise를 구독 중이라면 영업 담당자에게 문의하여 DHI 요금제를 변경하세요.
