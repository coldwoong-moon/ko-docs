<!-- 원문: https://docs.docker.com/security/provisioning/domain-management/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도메인 추가 및 관리

**구독:** Business<br>
**대상:** 관리자

도메인 관리를 사용하면 조직의 도메인을 추가하고 확인한 다음 자동 프로비저닝을 활성화해, 확인된 도메인과 일치하는 이메일 주소로 로그인하는 사용자를 자동으로 추가할 수 있습니다. 이 방식은 사용자 관리를 단순화하고, 일관된 보안 설정을 보장하며, 관리되지 않는 사용자가 가시성이나 통제 없이 Docker에 접근할 위험을 줄입니다.

이 페이지에서는 도메인을 추가하고 삭제하는 단계, 자동 프로비저닝을 구성하는 단계, 미포착 사용자를 감사하는 단계를 제공합니다.

## 도메인 추가 및 확인하기

도메인을 추가하려면 소유권을 확인해야 합니다. 확인 과정에서는 DNS 레코드를 사용해 도메인을 제어하고 있음을 증명합니다.

### 도메인 추가하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다. 조직이 회사에 속해 있으면 회사를 선택하고 회사 수준에서 조직의 도메인을 구성합니다.
1. **Identity & auth**를 선택한 다음 **Domain management**를 선택합니다.
1. **Add a domain**을 선택합니다.
1. 도메인을 입력하고 **Add domain**을 선택합니다.
1. 팝업 창에서 도메인을 확인하는 데 사용할 **TXT Record Value**를 복사합니다.

### 도메인 확인하기

도메인 확인은 도메인 네임 시스템(DNS) 호스트에 TXT 레코드를 추가해 도메인 소유를 확인하는 절차입니다. DNS 변경 사항이 전파되기까지 최대 72시간이 걸릴 수 있습니다. 도메인 확인은 레코드를 자동으로 검사하고, 변경 사항이 인식되면 소유권을 확인합니다.

!!! tip "Tip"

    레코드 이름 필드는 TXT 레코드가 도메인의 어디(루트 또는 하위 도메인)에 추가되는지를 결정합니다. `example.com` 같은 루트 도메인에는 공급자에 따라 `@`를 사용하거나 레코드 이름을 비워 두세요. docker, `docker-verification`, `www` 또는 도메인 이름 같은 값은 잘못된 위치를 가리킬 수 있으므로 입력하지 마세요. 레코드 이름 요구 사항은 DNS 공급자의 문서에서 확인하세요.

사용하는 DNS 공급자의 단계를 따라 **TXT Record Value**를 추가하세요. 공급자가 목록에 없으면 "Other providers"의 단계를 사용하세요.

=== "AWS Route 53"

    1. [Amazon Route 53 콘솔을 사용하여 레코드 생성](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-creating.html)에 따라 TXT 레코드를 AWS에 추가합니다.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. **Identity & auth**, **Domain management**를 차례로 선택해 **Domain management** 페이지로 돌아간 다음 도메인 이름 옆의 **Verify**를 선택합니다.

=== "Google Cloud DNS"

    1. [TXT 레코드로 도메인 확인](https://cloud.google.com/identity/docs/verify-domain-txt)에 따라 TXT 레코드를 Google Cloud DNS에 추가합니다.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. **Identity & auth**, **Domain management**를 차례로 선택해 **Domain management** 페이지로 돌아간 다음 도메인 이름 옆의 **Verify**를 선택합니다.

=== "GoDaddy"

    1. [TXT 레코드 추가](https://www.godaddy.com/help/add-a-txt-record-19232)에 따라 TXT 레코드를 GoDaddy에 추가합니다.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. **Identity & auth**, **Domain management**를 차례로 선택해 **Domain management** 페이지로 돌아간 다음 도메인 이름 옆의 **Verify**를 선택합니다.

=== "Other providers"

    1. 도메인 호스트에 로그인합니다.
    1. Docker에서 제공한 **TXT Record Value**를 사용해 DNS 설정에 TXT 레코드를 추가합니다.
    1. TXT 레코드가 확인될 때까지 최대 72시간 기다립니다.
    1. **Identity & auth**, **Domain management**를 차례로 선택해 **Domain management** 페이지로 돌아간 다음 도메인 이름 옆의 **Verify**를 선택합니다.

## 도메인에서 미포착 사용자 감사하기

도메인 감사는 미포착 사용자(uncaptured user)를 식별합니다. 미포착 사용자는 확인된 도메인과 연결된 이메일 주소로 인증했지만 Docker 조직의 구성원이 아닌 Docker 사용자입니다.

### 제한 사항

도메인 감사로는 다음 사용자를 식별할 수 없습니다.

- 인증하지 않고 Docker Desktop에 접근하는 사용자
- 확인된 도메인과 연결된 이메일 주소가 없는 계정으로 인증하는 사용자

식별할 수 없는 사용자가 Docker Desktop에 접근하지 못하게 하려면 [로그인을 강제](../../desktop/enterprise/enforce-sign-in/index.md)하세요.

### 도메인 감사 실행하기

1. [Docker Home](https://app.docker.com)에 로그인하고 회사를 선택합니다.
1. **Identity & auth**를 선택한 다음 **Domain management**를 선택합니다.
1. **Domain audit**에서 **Export Users**를 선택해 미포착 사용자의 CSV 파일을 내보냅니다.

CSV 파일에는 다음 열이 있습니다.

- Name: Docker 사용자의 표시 이름
- Username: 사용자의 Docker ID
- Email: 사용자의 이메일 주소

### 미포착 사용자 초대하기

내보낸 CSV 파일을 사용해 미포착 사용자를 조직에 일괄 초대할 수 있습니다. 사용자 일괄 초대에 대한 자세한 내용은 [조직 구성원 관리](../../accounts/organization/manage/members.md)를 참고하세요.

## 자동 프로비저닝

[자동 프로비저닝](auto-provisioning.md)은 이메일 주소가 확인된 도메인과 일치하는 기존 Docker 사용자를 조직에 추가합니다. SSO 연결에 속한 도메인에서는 Just-in-Time(JIT) 프로비저닝이 자동 프로비저닝보다 우선합니다.

JIT, SCIM, 자동 프로비저닝을 비교하려면 [사용자 프로비저닝 개요](index.md)를 참고하세요.

## 도메인 삭제하기

도메인을 삭제하면 TXT 레코드 값이 제거되고 연결된 자동 프로비저닝이 비활성화됩니다.

!!! warning "Warning"

    도메인을 삭제하면 해당 도메인의 자동 프로비저닝이 비활성화되고 도메인 확인이 제거됩니다. 이 작업은 되돌릴 수 없습니다.

도메인을 삭제하는 방법은 다음과 같습니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다. 조직이 회사에 속해 있으면 회사를 선택하고 회사 수준에서 조직의 도메인을 구성합니다.
1. **Identity & auth**를 선택한 다음 **Domain management**를 선택합니다.
1. 삭제할 도메인의 **Actions** 메뉴를 선택한 다음 **Delete domain**을 선택합니다.
1. 확인하려면 팝업 창에서 **Delete domain**을 선택합니다.
