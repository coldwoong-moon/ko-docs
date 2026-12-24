<!-- 원문: https://docs.docker.com/subscription-billing/manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 결제 관리하기

Docker 요금제, 결제 수단, 청구서, 사용량, 비용, 크레딧, 결제 정보는 Docker Home의 **Billing**에서 관리합니다. 결제는 선택한 계정, 즉 개인 계정이나 조직에 적용됩니다.

조직의 경우 조직 소유자이거나, **View billing** 또는 **Manage billing** 권한이 있는 [사용자 지정 역할](https://docs.docker.com/security/roles-and-permissions/custom-roles/permissions-reference/#billing)을 가지고 있어야 합니다. 그렇지 않으면 Docker Home에 **No access to billing**이 표시됩니다.

## 개요

**Overview**는 Billing의 홈입니다. 기본 결제 수단, 활성 요금제별 타일, 다음 청구일이 포함된 구독 총액이 표시됩니다. 이 페이지에는 다음 항목도 표시됩니다.

* 월간 요금제가 있는 경우 **Monthly subscriptions**
* 연간 요금제가 있는 경우 **Annual subscriptions**
* [결제 실패](payment-method.md#failed-payments) 또는 [확인 대기 중인 은행 계좌](payment-method.md#verify-a-bank-account)에 대한 알림

!!! tip "Tip"

    Docker 영업팀이 구독을 관리하는 경우 사이드바에 **Overview**만 표시됩니다. 갱신하거나 변경하거나 청구서를 요청하려면 Docker 영업 담당자에게 문의하세요.

## 청구서

**Invoices**에는 모든 청구서의 날짜, 번호, 설명, 상태, 금액이 나열됩니다. Docker 계정에 확인된 이메일 주소가 있으면 청구서를 열거나 PDF로 내려받을 수 있습니다.

## 사용법

**Usage**는 결제 기간별 사용량 기반 요금을 차트로 보여 줍니다. 기간, 제품, 측정 항목별로 필터링하고 CSV로 내보낼 수 있습니다.

Docker Build Cloud 시간(분), Testcontainers Cloud 시간(분), Docker Sandboxes 컴퓨팅처럼 사용량을 보고하는 요금제가 여기에 표시됩니다. 사용량 기반 요금제가 없으면 페이지에 **No usage-based products**가 표시됩니다. 어떤 요금제가 사용량을 측정하는지는 [요금제](../plans/index.md#choose-a-plan)를 참고하세요.

## 비용

**Costs**는 한 결제 기간의 요금을 해당 제품별로 묶어 보여 줍니다. 페이지에서 이 열의 이름은 **Resource**입니다. 결제 기간을 전환하고 CSV로 내보낼 수 있습니다. Costs에는 다음 항목도 표시됩니다.

* 기간 상태
* 세금을 제외한 금액
* 현재 기간의 **Cost to date**
* 마감된 기간의 소계
* 계정에 크레딧이 있는 경우 크레딧

청구서에는 세금과 크레딧이 추가로 반영되므로 총액이 다를 수 있습니다.

## 크레딧

**Credits**는 제품의 크레딧 잔액을 보여 줍니다. 잔액을 열면 각 지급 내역과 남은 금액을 볼 수 있습니다. Docker는 결제 기간이 끝날 때 이 잔액을 비용에 적용합니다.

## 설정

**Settings**에는 기본 결제 수단, 청구지 주소, 세금 ID, 결제 이메일이 표시됩니다. 이 페이지에서 결제 수단, 주소, 결제 이메일을 업데이트할 수 있습니다.

## 다음 단계

- [요금제 관리하기](plans.md): 새 요금제를 추가하거나, 활성 요금제를 업그레이드하거나, 자동 갱신을 취소합니다.
- [결제 수단 추가 또는 업데이트하기](payment-method.md): 개인 계정이나 조직의 결제 수단을 추가하거나 업데이트합니다.
- [결제 정보 업데이트하기](details.md): 개인 계정이나 조직의 결제 정보를 업데이트합니다.
- [청구서](history.md): 결제 내역을 보고 지난 청구서를 내려받습니다.
- [3D Secure 인증](3d-secure.md): 3DS의 작동 방식과 인증 문제를 해결하는 방법을 알아봅니다.
- [세금](tax-certificate.md): 미국 면세 증명서를 제출하거나 VAT 번호를 추가합니다.
