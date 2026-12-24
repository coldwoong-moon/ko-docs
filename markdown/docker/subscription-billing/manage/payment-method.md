<!-- 원문: https://docs.docker.com/subscription-billing/manage/payment-method/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 결제 수단 추가 또는 교체하기

Docker는 유료 개인 계정과 조직에 여러 결제 수단을 지원합니다. 이 페이지에서는 지원하는 결제 유형, [Docker Home](https://app.docker.com/)에서 결제를 관리하는 방법, 청구서 결제를 설정하는 방법을 설명합니다.

## 지원하는 결제 유형

결제 수단은 언제든지 추가하거나 교체할 수 있습니다. 모든 요금은 미국 달러(USD)로 청구됩니다. Docker가 지원하는 결제 수단은 다음과 같습니다.

| 범주      | 결제 유형                                                            |
| ------------- | ----------------------------------------------------------------------- |
| 카드         | Visa, MasterCard, American Express, Discover, JCB, Diners, UnionPay     |
| 지갑       | Stripe Link                                                             |
| 은행 계좌 | 확인된 미국 은행 계좌를 이용한 ACH(Automated Clearing House) 이체 |

일부 결제 수단은 기본값으로 설정하기 전에 추가 설정이 필요합니다. 예를 들면 다음과 같습니다.

- [은행 계좌](#verify-a-bank-account)를 결제 수단으로 선택하기 전에 확인합니다.
- 기존 Stripe Link 계정을 사용하거나 카드 정보를 입력하여 Stripe Link를 설정합니다.

## 결제 수단 관리하기

유료 개인 계정과 조직은 같은 절차로 결제 수단을 추가하거나 교체합니다.

### 결제 수단 추가하기

결제 포털에서 여러 결제 수단을 추가할 수 있습니다. 새 결제 수단을 추가하면 그 결제 수단이 기본값으로 설정됩니다.

1. [Docker Home](https://app.docker.com/)에 로그인합니다.
1. 개인 계정은 사용자 이름을, 조직은 조직 이름을 선택합니다.
1. **Billing**을 선택하여 결제 포털로 이동한 다음 **Payment method** 아래에서 **Change**를 선택합니다.
1. **Change payment method** 대화 상자에서 카드, 미국 은행 계좌, Stripe Link 결제 중 추가할 항목을 선택합니다.

    - 카드로 결제하려면 카드 정보를 입력합니다.
    - 미국 은행 계좌로 결제하려면 **Email**과 **Full name**을 확인합니다.

        - 거래 은행이 목록에 있으면 은행 이름을 선택합니다.
        - 거래 은행이 목록에 없으면 **Search for your bank**를 선택합니다.

    - Stripe Link로 결제하려면 기존 결제 수단을 선택한 다음 **Use this card**를 선택합니다.

1. 처음 설정하는 경우 결제 정보를 입력합니다.
1. **Save as default**를 선택하여 결제 수단 추가를 마칩니다.

### 기본 결제 수단 변경하기

계정에는 항상 기본 결제 수단이 있습니다. 특정 결제 수단을 더 이상 사용하지 않으려면 저장된 다른 결제 수단으로 전환하거나 새로 추가합니다.

1. **Billing**에서 **Payment method** 아래의 **Change**를 선택합니다.
1. **Change payment method** 대화 상자에서 저장된 결제 수단을 선택하거나 새 결제 수단을 입력합니다.
1. **Save as default**를 선택합니다.

이후 갱신 요금은 기본 결제 수단으로 청구됩니다.

## 청구서로 결제하기

!!! tip "Tip"

    청구서 결제는 조직에서 [연간 Docker Team 또는 Docker Business 요금제](https://www.docker.com/pricing?ref=Docs&refAction=DocsBillingPaymentMethod)를 구독할 때 이용할 수 있습니다.

청구서 결제를 이용하면 첫 구독 기간의 요금은 카드나 ACH 은행 이체로 지불합니다. 갱신할 때는 Docker가 기본 결제 수단으로 자동 청구하는 대신 직접 결제할 청구서를 이메일로 보냅니다.

이 옵션은 조직 구독을 결제하는 과정에서 선택합니다. 기존 구독을 업그레이드하거나 변경할 때는 이용할 수 없습니다.

1. [Docker Home](https://app.docker.com/)에서 연간 조직 구독을 시작합니다.
1. 결제 페이지에서 **Pay by invoice for future renewals**를 선택합니다.
1. 첫 기간의 요금을 카드나 미국 은행 계좌로 결제하여 완료합니다.

Docker가 영업팀을 통해 구독을 관리하는 경우, 갱신 요금의 수납 방식을 변경하려면 Docker 영업 담당자에게 문의하세요.

## 은행 계좌 확인하기

지원되는 은행이라면 즉시 확인으로 은행 계좌를 확인할 수 있습니다. 은행을 결제 수단으로 추가할 때 미국 은행 계좌에 로그인해야 합니다.

1. **Billing**에서 **Payment method** 아래의 **Change**를 선택합니다.
1. 결제 수단으로 **US bank account**를 선택합니다.
1. **Email**과 **Full name**을 확인합니다.
1. 은행을 검색한 다음 선택하여 로그인 절차를 시작합니다.
1. 이용 약관을 검토합니다. 이 계약에 따라 Docker는 연결된 은행 계좌에서 결제 금액을 인출할 수 있습니다.
1. **Agree and continue**를 선택합니다.
1. 연결하고 확인할 계좌를 선택한 다음 **Connect account**를 선택합니다.

계좌가 확인되면 성공 메시지가 나타납니다.

## 결제 실패

결제에 실패하면 **Pay now**를 선택하여 Stripe를 통해 결제를 다시 시도합니다.

결제에 실패하면 기한일을 포함해 15일의 유예 기간이 주어집니다. Docker는 다음 일정에 따라 세 번 결제를 시도합니다.

- 기한일로부터 3일 후
- 이전 시도로부터 5일 후
- 이전 시도로부터 7일 후

Docker는 결제 시도가 실패할 때마다 미결제 청구서를 첨부한 `Action Required - Credit Card Payment Failed` 이메일 알림도 보냅니다.

유예 기간이 지나도 청구서가 결제되지 않으면 구독이 무료 구독으로 다운그레이드되고 모든 유료 기능이 비활성화됩니다.
