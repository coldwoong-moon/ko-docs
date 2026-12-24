<!-- 원문: https://docs.docker.com/subscription-billing/plans/docker-sandboxes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes 요금제

Docker Sandboxes 요금제는 Docker Sandboxes를 실행하고 Docker AI Models를 사용하려는 개인 개발자를 위한 구독입니다.

- sbx&nbsp;flex는 월 요금이 없는 종량제 요금제입니다. 선불 잔액에 추론을 추가할 수 있습니다.
- sbx&nbsp;+는 샌드박스 하나와 매월 고정된 추론 제공량이 포함된 월간 구독입니다.

이 페이지에서는 Docker Sandboxes 웹 콘솔에서 Docker Sandboxes 요금제를 구독하고 관리하는 방법을 설명합니다. 같은 단계를 [Docker Home](../manage/plans.md)에서도 수행할 수 있습니다.

!!! tip "Tip"

    요금제 가격, 샌드박스 요율, 가입 크레딧은 <a href="https://www.docker.com/pricing/" id="dkr_docs_pricing_docker_sandboxes" class="link" rel="noopener">Docker 가격 페이지</a>를 참고하세요.

## Docker Sandboxes 요금제 추가하기

웹 콘솔에서 Docker Sandboxes 요금제를 추가하려면 다음과 같이 합니다.

1. 개인 계정으로 [웹 콘솔](https://sandboxes.docker.com/)에 로그인합니다.
1. 사이드바 왼쪽 아래에서 계정 이름을 선택한 다음 **Usage & billing**을 선택합니다.
1. **Plan** 카드에서 **Choose a plan**을 선택합니다.
1. **Choose your plan** 대화 상자에서 sbx&nbsp;flex 또는 sbx&nbsp;+를 선택합니다.
1. 등록된 결제 카드가 없으면 추가합니다. sbx&nbsp;+의 경우 구독 서비스 계약에 동의합니다.
1. **Pay** 버튼을 선택하여 구독합니다.

요금제를 설정하면 **Subscribed** 확인 메시지가 나타납니다. sbx&nbsp;+에는 구독하는 동안 무료로 사용할 수 있는 샌드박스 하나가 포함됩니다. 그 밖의 샌드박스에는 모두 종량제 가격이 청구됩니다.

## 사용법

Docker Sandboxes 사용에는 [공정 사용](#fair-use-policy) 정책이 적용됩니다.

Docker Sandboxes 요금제에서는 추론, 컴퓨팅 또는 둘 다에 요금이 청구됩니다. 청구 방식은 구독한 요금제에 따라 다음과 같이 결정됩니다.

- 컴퓨팅은 샌드박스 크기와 실행 시간에 따라 월간 청구서에 청구됩니다.
- 추론은 sbx&nbsp;+의 월간 선불 제공량이나 계정에 충전해 둔 자금에서 차감됩니다.

두 요금제 모두 자격을 갖춘 신규 고객에게 일회성 프로모션 컴퓨팅 크레딧을 제공합니다. 프로모션 크레딧은 샌드박스 컴퓨팅에만 적용되며 추론 잔액에는 적용되지 않습니다. 크레딧을 다 사용하거나 크레딧이 만료되면 샌드박스는 계속 실행되고, Docker는 결제 주기가 끝날 때 누적된 컴퓨팅 요금을 청구합니다.

### 샌드박스 컴퓨팅

두 요금제 모두 샌드박스 컴퓨팅을 종량제로 월간 청구서에 청구합니다. 종량제 요금은 샌드박스 크기와 실행 시간에 따라 결정됩니다.

### 추론

두 요금제 모두 추론을 자금으로 추가하여 선불 잔액에서 추론 비용을 지불할 수 있습니다. 추론이 자금에 추가되는 방식은 Docker Sandboxes 요금제 유형에 따라 다음과 같이 결정됩니다.

- sbx&nbsp;flex에는 월간 추론이 없습니다. 충전하여 추론을 추가합니다.
- sbx&nbsp;+에는 결제한 달마다 추론 제공량이 포함되며, 해당 월의 결제가 처리되면 사용할 수 있습니다. 충전하여 추론을 추가할 수도 있습니다.

선불 잔액이 소진되면 다음 월간 제공량을 받거나 추론을 더 충전할 때까지 Docker AI Models가 중지됩니다. 셀프서비스 추론에는 후불 초과 요금이 발생하지 않습니다.

!!! note "Note"

    에이전트는 코딩 작업 하나를 완료하는 동안 여러 번 요청할 수 있으므로, 비용은 모델과 그 요청 전체에서 사용한 토큰에 따라 달라집니다. 모델 요청은 선택한 모델의 토큰당 요율로 선불 잔액에서 차감됩니다.

## 결제 주기

각 요금제는 가입한 날 시작되며 매월 청구됩니다. Docker는 가장 먼저 만료되는 자금부터 사용합니다. 사용하지 않은 자금은 만료일에 소멸됩니다.

- 컴퓨팅 크레딧의 만료일은 **What makes up your compute balance**의 **Expires** 열에 표시됩니다.
- 추론의 만료일은 **Available inference balance** 아래에 **Use by** 날짜로 표시됩니다.

sbx&nbsp;+의 월간 추론은 결제일부터 31일 동안 유효하고, 추론 충전분은 결제일부터 365일 동안 유효합니다. 일회성 프로모션 컴퓨팅 크레딧은 두 요금제 모두 6개월 후 만료됩니다.

## 요금제 관리하기

구독한 다음에는 웹 콘솔에서 잔액을 확인하거나, 자금을 추가하거나, sbx&nbsp;+를 취소할 수 있습니다.

### 잔액과 청구 내역 확인하기

웹 콘솔에서 선불 잔액과 자금을 보려면 다음과 같이 합니다.

1. 개인 계정으로 [웹 콘솔](https://sandboxes.docker.com/)에 로그인합니다.
1. 사이드바 왼쪽 아래에서 계정 이름을 선택한 다음 **Usage & billing**을 선택합니다.
1. **Available inference balance**와 **Available compute balance**에서 남은 잔액을 확인합니다.

### 자금 추가하기

sbx flex와 sbx&nbsp;+에서 추론 잔액에 자금을 추가할 수 있습니다. 웹 콘솔에서 자금을 추가하려면 다음과 같이 합니다.

1. 개인 계정으로 [웹 콘솔](https://sandboxes.docker.com/)에 로그인합니다.
1. 사이드바 왼쪽 아래에서 계정 이름을 선택한 다음 **Usage & billing**을 선택합니다.
1. **Additional inference credits**에서 금액을 선택합니다.
1. 금액, 카드, 청구지 주소를 확인한 다음 구독 서비스 계약에 동의합니다.
1. **Pay**를 선택합니다.

결제하면 새 잔액이 충전 누계와 함께 **Available inference balance** 아래에 표시됩니다.

### sbx + 취소하기

sbx&nbsp;+를 취소하면 결제 기간이 끝날 때 sbx&nbsp;flex로 전환됩니다. 요금제와 여기에 포함된 추론은 결제 기간이 끝날 때까지 유지되며, 남은 잔액은 환불되지 않습니다.

웹 콘솔에서 sbx&nbsp;+를 취소하려면 다음과 같이 합니다.

1. 개인 계정으로 [웹 콘솔](https://sandboxes.docker.com/)에 로그인합니다.
1. 사이드바 왼쪽 아래에서 계정 이름을 선택한 다음 **Usage & billing**을 선택합니다.
1. **Current plan**에서 **Change or cancel**을 선택합니다.
1. **Change plan** 대화 상자에서 **Cancel plan**을 선택합니다.
1. **Cancel plan**을 선택하여 확정합니다.

## 공정 사용 정책

Docker 추론을 사용할 때 데이터 전송, 풀 빈도 또는 데이터 저장이 과도하면 속도가 제한되거나 추가 요금이 부과될 수 있다는 점에 유의해야 합니다. 공정한 리소스 사용을 보장하고 서비스 품질을 유지하기 위해, Docker는 데이터와 스토리지를 과도하게 소비하는 계정에 제한을 두거나 추가 요금을 적용할 권리를 보유합니다.

## 다음 단계

- [Docker Sandboxes 개요](../../sandboxes/index.md)를 읽고 코딩 에이전트가 접근할 수 있는 대상을 제어하는 방법을 알아보세요.
- 로컬이나 클라우드에서 [첫 샌드박스를 실행](../../sandboxes/get-started.md)해 보세요.
