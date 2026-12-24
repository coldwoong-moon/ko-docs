<!-- 원문: https://docs.docker.com/accounts/organization/setup/orgs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 조직 만들기

**구독:** Team, Business<br>
**대상:** 관리자

조직을 만들어 하나의 네임스페이스와 하나의 구독 아래에 구성원과 팀을 묶으세요. Docker ID는 개인 계정으로 유지됩니다. 기존 Docker ID를 네임스페이스로 사용하려면 [Docker 계정을 조직으로 전환](convert-account.md)을 참고하세요.

## 사전 요구 사항

조직을 만들려면 먼저 [Docker ID](../../index.md)가 필요합니다.

!!! tip "Tip"

    요금제를 선택하기 전에 [Docker 구독 및 기능](https://www.docker.com/pricing?ref=Docs&refAction=DocsAdminOrgs)을 검토하세요.

## 조직 만들기

새 조직을 만들 때는 Docker 요금제를 선택하고, 조직 세부 정보를 입력하고, 결제 세부 정보를 확인해야 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직 목록 아래쪽에서 **Create new organization**을 선택합니다.
1. **Plan**에서 구독, 결제 주기, 시트 수를 선택합니다. **Continue to profile**을 선택합니다.
1. **Organization**에서 새 조직의 세부 정보를 입력합니다.

    - 이미 하나 이상의 조직에 속해 있으면 이 단계가 **Choose an organization**으로 열리며, 구독이 기존 조직에 적용됩니다.
    - 대신 새 조직을 만들려면 **Create an organization**을 선택합니다. 선택기가 **Organization namespace** 및 **Organization name** 필드로 바뀝니다.
    - 각 필드의 의미는 [이름과 네임스페이스의 차이](index.md#names-versus-namespaces)를 참고하세요.

1. **Continue to billing**을 선택합니다.
1. **Billing**에서 결제 정보를 입력하고 **Continue to payment**를 선택합니다.
1. **Payment**에서 지불 세부 정보를 입력하고 **Purchase**를 선택합니다.

이제 새 조직을 볼 수 있습니다.

## 조직 보기

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. 조직을 선택합니다.

Docker Home에 조직을 구성하는 데 사용하는 옵션이 나열됩니다.

## 조직 병합하기

!!! warning "Warning"

    결제 주기가 끝날 때 조직을 병합하세요. 한 조직을 병합하고 다른 조직을 다운그레이드하면 다운그레이드한 조직의 시트를 잃게 됩니다. Docker는 다운그레이드에 대해 환불을 제공하지 않습니다.

하나로 병합하려는 조직이 여러 개 있으면 다음을 수행하세요.

1. 보조 조직의 시트 수에 따라 유지하려는 주 조직의 [추가 시트를 구매](../manage/manage-seats.md)합니다.
1. 사용자를 주 조직에 추가하고 보조 조직에서 제거합니다.
1. 저장소를 포함한 데이터를 옮깁니다.
1. 사용자와 데이터가 주 조직으로 옮겨지면 보조 계정을 무료 구독으로 [다운그레이드](../../../subscription-billing/plans/docker.md#cancel-a-docker-plan)합니다. Docker는 결제 주기 중간의 다운그레이드에 대해 환불을 제공하지 않습니다.

조직에 구매 주문서로 결제하는 Docker Business 구독이 있으면 지원팀이나 Docker의 담당 계정 관리자에게 문의하세요.

## 다음 단계

- [조직 온보딩](onboard.md)
- [조직 구성원 관리](../manage/members.md)
