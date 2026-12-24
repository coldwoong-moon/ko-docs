<!-- 원문: https://grafana.com/docs/grafana/latest/administration/migration-guide/cloud-migration-assistant/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Cloud Migration Assistant

Grafana Cloud Migration Assistant는 Grafana OSS/Enterprise 인스턴스의 리소스를 Grafana Cloud로 자동으로 마이그레이션합니다. 다음 기능을 제공합니다.

- 자체 관리형 인스턴스를 Grafana Cloud 인스턴스에 안전하게 연결합니다.
- 몇 가지 간단한 단계로 대시보드, 데이터 소스, 폴더 같은 리소스를 클라우드 인스턴스로 마이그레이션합니다.
- 리소스의 마이그레이션 상태를 실시간으로 확인합니다.

마이그레이션 도우미의 몇 가지 이점은 다음과 같습니다.

사용 편의성
: UI가 제공하는 단계를 따르면 Grafana API나 스크립트를 사용하지 않고도 모든 리소스를 Grafana Cloud로 쉽게 마이그레이션할 수 있습니다.

보안
: 리소스를 암호화하여 연결된 Grafana Cloud 인스턴스로 안전하게 마이그레이션합니다.

속도
: 몇 분 만에 모든 리소스를 마이그레이션하여 Grafana Cloud로의 전환을 가속합니다.

## 지원되는 리소스

마이그레이션 도우미는 다음 리소스를 지원합니다.

- 대시보드
- 폴더
- 데이터 소스
- 앱 플러그인
- 패널 플러그인
- 라이브러리 패널
- Grafana Alerting 리소스

## 시작하기 전에

Grafana 마이그레이션 도우미를 사용하려면 다음이 필요합니다.

- 자체 관리형 Grafana 인스턴스
- 리소스를 마이그레이션할 [Grafana Cloud 스택](https://grafana.com/docs/grafana-cloud/get-started/)
- Grafana Cloud 스택에 대한 [`Admin`](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/cloud-roles/) 접근 권한. 접근 수준을 확인하려면 `https://grafana.com/orgs/<YOUR-ORG-NAME>/members`로 이동하세요.
- 기존 자체 관리형 Grafana 인스턴스에 대한 [Grafana 서버 관리자](../roles-and-permissions/index.md#grafana-server-administrators) 접근 권한. 접근 수준을 확인하려면 `https://<GRAFANA-ONPREM-URL>/admin/users`로 이동하세요.
- 기존 자체 관리형 Grafana 인스턴스의 인터넷 접근
- [고가용성 설정](../../setup-grafana/set-up-for-high-availability.md)에서 Grafana를 실행하는 경우 [알려진 버그](https://github.com/grafana/grafana/issues/107264)를 피하기 위해 Grafana를 복제본 하나로 축소할 것을 권장합니다.
- 네트워크에서 외부 서비스에 접근하려면 허용 목록에 추가해야 하는 경우 다음 IP와 URL을 허용 목록에 추가하세요.
    - [호스팅된 Grafana](https://grafana.com/docs/grafana-cloud/security-and-account-management/allow-list/#hosted-grafana)
    - [호스팅된 경보](https://grafana.com/docs/grafana-cloud/security-and-account-management/allow-list/#hosted-alerts)
    - S3 서비스의 [AWS IP 주소 범위](https://docs.aws.amazon.com/en_us/vpc/latest/userguide/aws-ip-ranges.html)
    - `*.grafana.net`

## 마이그레이션 도우미에 접근하기

Grafana OSS에서는 서버 관리자만 마이그레이션 도우미에 접근할 수 있습니다.

Grafana Enterprise에서는 기본적으로 서버 관리자가 마이그레이션 도우미에 접근할 수 있습니다. 또한 Grafana 인스턴스의 다른 관리자가 리소스를 보고, 스냅샷을 빌드하고, Grafana Cloud에 업로드할 수 있게 하는 역할 기반 접근 제어(RBAC) 역할을 사용하여 다른 Admin에게 접근 권한을 부여할 수 있습니다.

### Grafana Enterprise에서 접근 권한 부여하기

!!! note

    다른 관리자에게 Grafana 마이그레이션 도우미에 대한 접근 권한을 부여하려면 먼저 [RBAC를 설정](../roles-and-permissions/access-control/configure-rbac/index.md)해야 합니다.

Grafana Enterprise에서 다른 Admin에게 마이그레이션 도우미에 대한 접근 권한을 부여하려면 다음과 같이 합니다.

1. Grafana에 서버 관리자로 로그인합니다.
1. Grafana 사이드바에서 **Home** > **Administration** > **Users and access** > **Users**로 이동합니다.
1. Admin을 클릭합니다.
1. **Organizations** 섹션에서 **Change role**을 클릭합니다.
1. 역할 선택기 메뉴의 **Migration Assistant** 아래에서 **Organization resource migrator**를 선택합니다.

    [그림: 역할 선택기의 Organization resource migrator 역할](https://grafana.com/media/docs/grafana-cloud/account-management/screenshot-grant-migration-assistant-access.png)

1. **Apply**를 클릭합니다.

## 마이그레이션 도우미 사용하기

마이그레이션 도우미를 사용하여 Grafana Cloud 인스턴스에서 마이그레이션 토큰을 생성하고, 해당 토큰으로 자체 관리형 Grafana 인스턴스를 Grafana Cloud 인스턴스에 연결하고, 자체 관리형 Grafana 인스턴스의 스냅샷을 빌드하고, 이러한 스냅샷을 Grafana Cloud에 업로드할 수 있습니다.

### 대상 클라우드 인스턴스에서 마이그레이션 토큰 생성하기

1. 리소스를 마이그레이션할 클라우드 인스턴스에서 **Home** > **Administration** > **General** > **Migrate to Grafana Cloud**로 이동합니다.
1. **Generate a migration token** 버튼을 클릭합니다.
1. 마이그레이션 토큰을 클립보드에 복사하여 사본을 만듭니다. 이 토큰은 Grafana Cloud 스택에서 자체 관리형 인스턴스를 인증하는 데 필요합니다.

### 자체 관리형 Grafana 인스턴스를 Grafana Cloud 스택에 연결하기

1. 자체 관리형 Grafana 인스턴스에서 **Home** > **Administration** > **General** > **Migrate to Grafana Cloud**로 이동합니다.

1. **Migrate this instance to Cloud** 버튼을 클릭합니다.

1. **Migration token** 필드에 토큰을 입력하고 **Connect to this Stack**을 클릭합니다.

### 스냅샷 빌드하기

클라우드 스택에 연결하면 마이그레이션 도우미의 빈 상태가 표시됩니다. 클라우드 스택에 업로드하려면 자체 관리형 Grafana 인스턴스의 스냅샷을 만들어야 합니다.

1. 클라우드 스택으로 마이그레이션할 각 리소스 옆의 체크박스를 선택합니다.

    !!! note

        일부 리소스는 다른 리소스에 의존하므로 단독으로 클라우드 스택에 업로드할 수 없습니다.

        | 원하는 리소스 | 필요한 리소스 |
        | :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
        | 대시보드 | <ul><li>라이브러리 요소</li> <li>데이터 소스</li> <li>플러그인</li> <li>폴더</li></ul> |
        | 라이브러리 요소 | 폴더 |
        | 데이터 소스 | 플러그인 |
        | 플러그인 | 없음 |
        | 폴더 | 없음 |
        | 모든 경보 규칙 그룹 | 다른 모든 리소스 |
        | 경보 규칙 | <ul><li>대시보드</li> <li>라이브러리 요소</li> <li>데이터 소스</li> <li>플러그인</li> <li>폴더</li> <li>알림 정책</li> <li>알림 템플릿</li> <li>연락 지점</li> <li>음소거 시간</li></ul> |
        | 알림 정책 | <ul><li>알림 템플릿</li> <li>연락 지점</li> <li>음소거 시간</li></ul> |
        | 알림 템플릿 | 없음 |
        | 연락 지점 | 알림 템플릿 |
        | 음소거 시간 | 없음 |

1. **Build snapshot**을 클릭합니다.

    [그림: 마이그레이션하도록 선택한 리소스 목록과 Build snapshot 버튼](https://grafana.com/media/docs/grafana/screenshot-grafana-12-select-resources.png)

### 클라우드에 리소스 업로드하기

스냅샷이 만들어지면 리소스의 Type과 함께 Status가 **Not yet uploaded**로 채워진 리소스 목록이 나타납니다.

1. **Upload snapshot**을 클릭하여 리소스를 Grafana Cloud 인스턴스에 복사합니다.

1. 도우미의 실시간 진행 상황 추적을 사용하여 마이그레이션을 모니터링합니다. 클라우드에 성공적으로 복사된 리소스는 상태가 'Uploaded to cloud'로 변경됩니다.

    마이그레이션 중과 마이그레이션 후에 리소스를 그룹화하고 정렬할 수 있습니다.

    - **Name**을 클릭하면 리소스가 알파벳순으로 정렬됩니다.
    - **Type**을 클릭하면 리소스 유형별로 그룹화되고 정렬됩니다.
    - **Status**를 클릭하면 업로드 상태(업로드 대기 중, 업로드 성공 또는 오류 발생)별로 그룹화되고 정렬됩니다.

    Snapshot 정보도 업데이트되어 총 리소스 수, 오류 수, 성공적으로 마이그레이션된 총 리소스 수를 사용자에게 알려 줍니다.

    [그림: Grafana Cloud에 업로드를 시도한 뒤 빌드된 스냅샷이 있는 업데이트된 리소스 목록](https://grafana.com/media/docs/grafana/screenshot-grafana-12-updated-snapshot-page.png)

1. 수동으로 해결해야 하는 문제가 있으면 오류 세부 정보를 검토합니다.

## 마이그레이션 도우미가 만드는 스냅샷

마이그레이션 도우미는 현재 Grafana에서 사용할 수 있는 모든 리소스 중 일부를 지원합니다. 자세한 내용은 [지원되는 리소스](#supported-resources)를 참고하세요.

스냅샷을 만들면 마이그레이션 도우미가 선택한 모든 리소스의 사본을 만들어 스냅샷에 저장합니다. 스냅샷은 빌드 시점의 리소스 상태를 반영하며, 마지막 단계에서 업로드할 수 있도록 인스턴스에 로컬로 저장됩니다.

스냅샷에 저장되는 리소스는 하나의 조직 안에 저장된 리소스로 엄격히 제한됩니다. Grafana 인스턴스에서 여러 조직을 사용하는 경우 이 점에 유의해야 합니다. 여러 조직을 마이그레이션하려면 자세한 내용과 안내를 [여러 조직 마이그레이션하기](#migrate-multiple-organizations)에서 참고하세요.

## 리소스 마이그레이션 세부 정보

마이그레이션 중에 리소스 UID가 보존되므로 로컬 리소스와 클라우드 리소스를 연관 지을 수 있습니다. 같은 마이그레이션을 여러 번 수행하면 이전에 마이그레이션된 Grafana Cloud 스택의 리소스가 업데이트됩니다. 도우미는 자체 관리형 리소스나 스냅샷에서 오지 않은 클라우드 리소스를 절대 수정하지 않습니다.

### 대시보드와 폴더

대시보드 이름과 UID가 데이터 소스에 대한 참조와 함께 보존됩니다. 폴더 계층 구조도 보존되므로 대시보드와 기타 리소스가 동일한 폴더 위치에 저장되어 있습니다.

### 데이터 소스

자격 증명을 포함한 데이터 소스가 Grafana Cloud 인스턴스로 안전하고 원활하게 마이그레이션되므로 모든 데이터 소스 자격 증명을 찾아 다시 입력할 필요가 없습니다.

### 플러그인

마이그레이션 도우미는 플러그인 카탈로그에 있는 모든 플러그인을 지원합니다. 플러그인이 서명되어 있거나 Grafana에 내장된 핵심 플러그인이면 마이그레이션할 수 있습니다. 보안상의 이유로 Grafana Cloud는 서명되지 않은 플러그인을 지원하지 않습니다. 서명되지 않은 비공개 플러그인을 사용하는 경우 카탈로그에서 대체 플러그인을 찾거나 자체 관리형 인스턴스에서 특정 기능의 사용을 중단하는 전략을 마련하세요.

마이그레이션된 플러그인은 Grafana Cloud 인스턴스에서 해당 플러그인의 최신 버전으로 설정되므로, 마이그레이션 도우미를 사용하기 전에 마이그레이션할 플러그인을 업그레이드하세요.

!!! caution

    Enterprise 플러그인을 마이그레이션하려면 Grafana Cloud 인스턴스가 어떤 유형의 요금제를 사용하는지, 해당 요금제에 Enterprise 플러그인 추가 기능이 필요한지 확인하세요.

### Grafana Alerting 리소스

마이그레이션 도우미는 대부분의 Grafana Alerting 리소스를 Grafana Cloud 인스턴스로 마이그레이션할 수 있습니다. 여기에는 다음이 포함됩니다.

- 경보 규칙
- 알림
- 연락 지점
- 음소거 시간
- 알림 정책 트리
- 알림 템플릿

이 정도면 최소한의 노력으로 Grafana Cloud에서 Alerting 설정을 가동하기에 충분합니다.

#### Grafana Alerting 리소스에 대한 마이그레이션 도우미의 제한 사항

마이그레이션 도우미는 무음(Silences)의 마이그레이션을 지원하지 않으므로 수동으로 설정해야 합니다. 경보 기록도 마이그레이션할 수 없습니다.

많은 수의 경보 규칙을 마이그레이션하려고 하면 다음 오류가 발생할 수 있습니다.

```
Maximum number of alert rule groups reached: Delete some alert rule groups or upgrade your plan and try again.
```

이를 방지하려면 경보 규칙을 마이그레이션할 때 [Grafana Cloud의 경보 규칙 제한](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/alerting-rules/create-grafana-managed-rule/#alert-rule-limits-in-grafana-cloud)을 참고하세요.

#### 중복 경보 알림 방지하기

Alerting 리소스를 Grafana Cloud 인스턴스로 성공적으로 마이그레이션하면 다음 두 곳에서 각각 알림이 발생할 수 있습니다.

1. OSS/Enterprise 인스턴스의 알림

1. Grafana Cloud 인스턴스에 새로 마이그레이션된 경보의 알림

이중 알림을 방지하기 위해 `custom.ini` 또는 `grafana.ini` 파일의 새로운 `alert_rules_state` 설정 옵션이 경보 규칙을 Grafana Cloud 인스턴스로 마이그레이션하는 방식을 제어합니다. 기본값은 `paused`로 설정되어 있어 중복 알림 없이 Grafana Cloud 인스턴스에서 Alerting 리소스를 검토하고 테스트할 수 있습니다.

`alert_rule_state`에 사용할 수 있는 옵션은 다음과 같습니다.

`paused`
: Cloud 인스턴스에서 모든 경보 규칙을 일시 중지 상태로 만듭니다. 이중 알림을 방지하는 데 유용합니다.

`unchanged`
: 경보 규칙이 원본 인스턴스에서의 원래 상태를 유지합니다.

Grafana Cloud 인스턴스의 경보 규칙과 알림을 사용할 준비가 되면 `alert_rules_state = unchanged`로 마이그레이션을 다시 실행하세요.

### 리소스 권한

마이그레이션 도우미는 아직 팀이나 RBAC 권한을 마이그레이션하지 않으므로 리소스는 기본 권한으로 마이그레이션됩니다. 마이그레이션한 뒤 필요에 따라 클라우드 스택에서 권한을 다시 설정하세요. 자세한 내용은 [Grafana Cloud 사용자 역할과 권한](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/cloud-roles/)을 참고하세요.

## 여러 조직 마이그레이션하기

Grafana 인스턴스에서 [조직](../organization-management/index.md#about-organizations) 기능을 사용하고 있고 Grafana Cloud로 마이그레이션하려는 경우 이 부분을 신중하게 계획해야 합니다.

Grafana Cloud는 조직 기능을 지원하지 않지만, 대신 폴더와 RBAC를 사용하여 리소스를 보호하고 권한을 부여할 수 있습니다. 권장되는 경로는 여러 조직을 단일 클라우드 스택으로 마이그레이션하는 것입니다. 이는 가장 간단한 옵션이며 최상의 사용자 경험을 제공합니다.

마이그레이션 도우미는 특정 조직 안의 리소스를 기반으로 스냅샷을 만들고 업로드합니다. 여러 조직이 있는 Grafana 인스턴스 전체를 한 번에 마이그레이션하는 옵션은 없습니다. 마이그레이션할 조직마다 마이그레이션 과정을 실행해야 합니다.

기본적으로 Grafana 서버 관리자가 마이그레이션 도우미에 접근할 수 있습니다. 서버 관리자는 조직을 전환하고 매번 마이그레이션 도우미를 실행하여 마이그레이션을 수행할 수 있습니다. Grafana 서버 관리자는 RBAC **Migration Assistant:Organization resource migrator** 역할을 사용하여 구성원인 조직 관리자에게 마이그레이션 도우미에 대한 접근 권한을 부여할 수도 있습니다. 그러면 해당 조직 관리자가 각자의 조직에 대한 마이그레이션 과정을 실행할 수 있습니다.

### Cloud 인스턴스의 접근 제어와 리소스 관리

애초에 조직을 설정하는 주된 이유는 리소스 격리입니다. Grafana Cloud에서 이를 달성하려면 리소스를 폴더로 구성하고 조직에 해당하는 팀과 권한을 설정할 수 있습니다.

팀과 권한 설정에 대한 자세한 내용은 [Grafana Teams 설정하기](../team-management/configure-grafana-teams.md)를 참고하세요.
