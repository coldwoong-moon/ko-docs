<!-- 원문: https://docs.docker.com/faqs/subscription-billing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구독 및 결제 FAQ

Docker 구독에 대한 자세한 내용은 [구독 및 결제](../subscription-billing/index.md)를 참고하세요.

## 구독

### 구독을 한 사용자나 조직 계정에서 다른 계정으로 이전할 수 있나요?

구독은 계정이나 조직 간에 이전할 수 없습니다.

### Docker 구독을 일시 중지하거나 연기할 수 있나요?

구독을 일시 중지하거나 연기할 수는 없지만 다운그레이드할 수는 있습니다. 구독 청구서를 납부 기한까지 결제하지 않으면 납부 기한부터 15일의 유예 기간이 주어집니다.

### Docker는 교육 기관용 가격을 제공하나요?

교육 기관용 가격은 [Docker 영업팀](https://www.docker.com/company/contact)에 문의하세요.

### Docker 콘텐츠에 어떻게 기여할 수 있나요?

Docker는 두 가지 콘텐츠 기여 프로그램을 제공합니다.

- 오픈 소스 프로젝트를 위한 [Docker-Sponsored Open Source Program(DSOS)](../docker-hub/repos/manage/trusted-content/dsos-program.md)
- 상용 게시자를 위한 [Docker Verified Publisher(DVP)](../docker-hub/repos/manage/trusted-content/dvp-program.md)

[Developer Preview Program](https://www.docker.com/community/get-involved/developer-preview/)에 참여하거나 얼리 액세스 프로그램에 신청해 연구에 참여하고 새로운 기능을 사용해 볼 수도 있습니다.

### Docker Pro로 업그레이드하려면 어떻게 하나요?

Docker Pro로 업그레이드하려면 <a href="https://www.docker.com/pricing?ref=Docs&refAction=DocsSubscriptionFaqPro" id="dkr_docs_pricing_faq_pro" class="link" rel="noopener">Docker 가격 페이지</a>로 이동해 **Buy now**를 선택하세요.

## 결제

### 구독 결제가 실패하면 어떻게 되나요?

구독 결제가 실패하면 납부 기한을 포함해 15일의 유예 기간이 있습니다. Docker는 다음 일정에 따라 세 번 결제를 시도합니다.

- 기한일로부터 3일 후
- 이전 시도로부터 5일 후
- 이전 시도로부터 7일 후

또한 Docker는 결제 시도가 실패할 때마다 미결제 청구서를 첨부한 `Action Required - Credit Card Payment Failed` 이메일 알림을 보냅니다.

유예 기간이 지난 뒤에도 청구서가 결제되지 않으면 구독이 무료 구독으로 다운그레이드되고 모든 유료 기능이 비활성화됩니다.

### 실패한 결제를 수동으로 다시 시도할 수 있나요?

예. 결제가 실패하면 **Pay now**를 선택해 Stripe를 통해 결제를 다시 시도하세요.

다시 시도하기 전에 기본 결제 수단이 최신 상태인지 확인하세요. 지침은 [결제 수단 관리](../subscription-billing/manage/payment-method.md#manage-payment-method)를 참고하세요.

### 업그레이드나 추가 시트에 청구서 결제를 사용할 수 있나요?

아니요. 청구서 결제는 연간 구독 갱신에만 사용할 수 있으며 업그레이드나 추가 시트 구매에는 사용할 수 없습니다. 이러한 변경에는 카드 결제나 미국 은행 계좌를 사용해야 합니다.

지원되는 결제 수단 목록은 [결제 수단 추가 또는 업데이트](../subscription-billing/manage/payment-method.md)를 참고하세요.

!!! tip "Tip"

    업그레이드가 필요한가요? <a href="https://www.docker.com/pricing?ref=Docs&refAction=DocsSubscriptionFaq" id="pricing-link" class="link" rel="noopener">Docker Team과 Docker Business를 비교</a>해 팀의 요구 사항에 가장 잘 맞는 요금제를 선택하세요.

## 세금

### Docker는 판매세와 VAT를 징수하나요?

Docker는 다음 고객에게서 판매세 또는 VAT를 징수합니다.

- 미국 고객의 경우 2024년 7월 1일부터 판매세를 징수하기 시작했습니다.
- 유럽 고객의 경우 2025년 3월 1일부터 VAT를 징수하기 시작했습니다.
- 영국 고객의 경우 2025년 5월 1일부터 VAT를 징수하기 시작했습니다.
- 스위스에 기반을 둔 고객의 경우 2026년 12월 1일부터 VAT를 징수하기 시작했습니다.

세금이 올바르게 산정되도록 [결제 정보](../subscription-billing/manage/details.md)를 최신 상태로 유지하세요. VAT 번호를 추가하거나 미국 면세 증명서를 제출하는 방법은 [세금](../subscription-billing/manage/tax-certificate.md)을 참고하세요.
