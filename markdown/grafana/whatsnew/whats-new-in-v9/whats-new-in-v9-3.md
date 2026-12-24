<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v9/whats-new-in-v9-3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v9.3의 새로운 기능

Grafana 9.3에 오신 것을 환영합니다! 탐색 기능 전면 개편, 네 가지 새로운 언어 지원, 새로운 패널과 변환, 요청이 많았던 여러 인증 개선, Alerting의 사용성 개선 등에 대해 알아보세요. 이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요.

## 새로운 탐색 기능

Grafana의 모든 에디션에서 **베타**로 사용 가능

Grafana의 새롭게 디자인된 탐색 기능을 사용하면 인시던트 대응 워크플로의 일부로 기능 사이를 빠르게 이동하여 시스템 상태를 완전히 파악할 수 있습니다.

Grafana가 데이터 시각화 도구에서 관측 가능성 솔루션으로 성장하면서 그 과정에서 많은 새로운 기능을 추가했습니다. 그 결과 시각적으로 일관되지 않거나 찾기 어려운 페이지가 생겼습니다. 이번 탐색 기능 업데이트는 Grafana에 새로운 모습과 느낌을 부여하고 페이지 레이아웃과 탐색 패턴을 더 일관되게 만듭니다.

탐색 메뉴를 개편하고 관련 도구를 함께 묶어 필요한 것을 더 쉽게 찾을 수 있게 했습니다. 이제 Grafana의 페이지는 이동 경로(breadcrumb)와 사이드바를 포함하는 새로운 레이아웃을 활용하므로 페이지 사이를 빠르게 이동할 수 있습니다. 또한 Grafana의 모든 페이지에 나타나는 헤더를 도입하여 어느 페이지에서나 대시보드 검색을 사용할 수 있게 했습니다.

Grafana의 새로운 탐색 기능을 사용해 보려면 `topnav` 기능 토글을 활성화하세요. Cloud Advanced 고객이라면 지원 팀에 티켓을 열어 주세요. 그러면 기능을 활성화해 드립니다.

**참고:** Grafana와 Grafana Cloud 문서는 아직 탐색 기능의 변경 사항을 반영하도록 업데이트되지 않았습니다. 이러한 변경 사항은 새로운 탐색 기능이 정식 출시될 때 반영됩니다.

[그림: Grafana의 새로운 탐색 기능](https://grafana.com/static/img/docs/navigation/navigation-9-3.png)

## 스페인어, 프랑스어, 독일어, 중국어 간체로 대시보드 보기

Grafana의 모든 에디션에서 정식 출시

Grafana에 스페인어, 프랑스어, 독일어, 중국어 간체의 네 가지 새로운 언어를 추가했습니다.

전 세계 수백만 명의 사용자가 Grafana를 사용하고 있습니다. 더 많은 사람이 Grafana를 사용할 수 있도록 주요 워크플로를 현지화하는 첫걸음을 내디뎠습니다. 이제 탐색, 대시보드 보기, 일부 설정에 대해 Grafana의 언어를 설정할 수 있습니다. 이는 뷰어가 Grafana에서 수행하는 주요 활동을 포함합니다.

[조직의 기본 언어](../../administration/organization-preferences/index.md) 설정과 [프로필 업데이트](../../administration/user-management/user-preferences/index.md)에 대한 자세한 내용은 문서를 참고하세요.

[그림: 스페인어, 프랑스어, 독일어, 중국어 간체로 사용할 수 있는 Grafana](https://grafana.com/static/img/docs/internationalization/internationalization-9-3.png)

## Geomap 패널

Grafana의 모든 에디션에서 정식 출시

Geomap에 사진 레이어라는 새로운 알파 레이어 유형을 추가했습니다. 이 레이어를 사용하면 각 데이터 포인트에 사진을 렌더링할 수 있습니다. 사진 레이어와 geomap 패널에 대해 자세히 알아보려면 [사진 레이어](../../visualizations/panels-visualizations/visualizations/geomap/index.md#photos-layer-alpha)를 참고하세요.

[그림: Geomap 패널 사진 레이어](https://grafana.com/static/img/docs/geomap-panel/geomap-photos-9-3-0.png)

## Canvas 패널

Grafana의 모든 에디션에서 **베타**로 사용 가능

Canvas는 Grafana의 강력함과 사용자 지정 요소의 유연성을 결합한 새로운 패널입니다. Canvas 시각화는 정적 및 동적 레이아웃 안에 요소를 명시적으로 배치할 수 있는, 확장 가능한 폼 기반 패널입니다. 이를 통해 표준 Grafana 패널로는 불가능한 방식으로 사용자 지정 시각화를 디자인하고 데이터를 겹쳐 표시하는 일을 모두 Grafana UI 안에서 할 수 있습니다. 인기 있는 UI 및 웹 디자인 도구를 사용해 본 적이 있다면 Canvas 패널 디자인이 매우 친숙하게 느껴질 것입니다.

Grafana v9.3에서는 Canvas 패널에 아이콘 값 매핑 지원을 추가했습니다. 이를 통해 데이터에 따라 표시할 아이콘을 동적으로 설정할 수 있습니다. Canvas 패널에 대해 자세히 알아보려면 [Canvas](../../visualizations/panels-visualizations/visualizations/canvas/index.md)를 참고하세요.

[동영상](https://grafana.com/static/img/docs/canvas-panel/canvas-icon-value-mapping-support-9-3-0.mp4)

## 공개 대시보드 개선

공개 대시보드를 다음과 같이 개선했습니다.

### 모든 공개 대시보드를 한곳에서 관리하기

Grafana Open Source, Enterprise, Cloud Advanced에서 **실험적** 기능으로 사용 가능

공개 대시보드를 사용하면 로그인하지 않아도 인터넷의 누구나 특정 대시보드를 볼 수 있게 할 수 있습니다. Grafana v9.3에서는 모든 공개 대시보드를 관리할 수 있는 새로운 화면을 도입했습니다. 이 화면에서 Grafana 인스턴스의 모든 공개 대시보드 목록을 보고, 기반 대시보드로 이동하고, 활성화되어 있는지 확인하고, 대시보드의 공개 버전으로 연결하거나, 공개 대시보드의 설정을 업데이트할 수 있습니다. 대시보드 자체에 대한 보기 권한이 있으면 공개 대시보드의 설정을 볼 수 있습니다. Admin 또는 Server Admin 역할이 있거나, Grafana Enterprise 또는 Cloud Advanced에서 RBAC를 사용하는 경우 "Public Dashboard writer" 역할이 있으면 설정을 편집할 수 있습니다.

이 새로운 화면을 확인하고 공개 대시보드를 설정하려면 **Dashboards > Public Dashboards**로 이동하세요.

### 공개 대시보드에 어노테이션을 표시하도록 선택하기

Grafana Open Source, Enterprise, Cloud Advanced에서 **실험적** 기능으로 사용 가능

이제 쿼리 어노테이션을 제외한 어노테이션이 공개 대시보드에서 지원됩니다. 어노테이션은 기본적으로 꺼져 있지만 공개 대시보드 설정에서 켤 수 있습니다.

공개 대시보드는 실험적 기능이므로 `publicDashboards` [기능 토글](../../setup-grafana/configure-grafana/index.md#feature_toggles)을 사용하여 Grafana에서 활성화해야 합니다. Cloud Advanced 고객이라면 공개 대시보드를 요청하는 지원 티켓을 여세요.

공개 대시보드에 대해 자세히 알아보려면 [공개 대시보드](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 참고하세요.

## 새로운 변환: Partition by values

Grafana의 모든 에디션에서 **실험적** 기능으로 사용 가능

이 새로운 변환은 여러 시리즈를 그래프로 표시할 때 서로 다른 WHERE 절로 같은 데이터 소스에 여러 쿼리를 보낼 필요를 없애는 데 도움이 됩니다.

다음 데이터가 있는 메트릭 SQL 테이블을 생각해 보세요.

| Time                | Region | Value |
| ------------------- | ------ | ----- |
| 2022-10-20 12:00:00 | US     | 1520  |
| 2022-10-20 12:00:00 | EU     | 2936  |
| 2022-10-20 01:00:00 | US     | 1327  |
| 2022-10-20 01:00:00 | EU     | 912   |

v9.3 이전에는 같은 TimeSeries 패널에 US의 추세선을 빨간색으로, EU의 추세선을 파란색으로 그리려면 다음과 같이 두 개의 쿼리로 나누어야 했을 것입니다.

```
   SELECT Time, Value FROM metrics WHERE Time > ‘2022-10-20’ AND Region=’US’
   SELECT Time, Value FROM metrics WHERE Time > ‘2022-10-20’ AND Region=’EU’
```

또한 이 방식을 사용하려면 메트릭 테이블에 어떤 지역이 있는지 미리 알아야 합니다.

partition by values 변환기를 사용하면 단일 쿼리를 실행하고 선택한 하나 이상의 열(필드)에 있는 고유한(enum) 값을 기준으로 결과를 분할할 수 있습니다. 이 경우에는 Region입니다.

```
   SELECT Time, Region, Value FROM metrics WHERE Time > ‘2022-10-20’
```

| Time                | Region | Value |
| ------------------- | ------ | ----- |
| 2022-10-20 12:00:00 | US     | 1520  |
| 2022-10-20 01:00:00 | US     | 1327  |

| Time                | Region | Value |
| ------------------- | ------ | ----- |
| 2022-10-20 12:00:00 | EU     | 2936  |
| 2022-10-20 01:00:00 | EU     | 912   |

## 보고: 데이터를 PDF에 더 잘 맞추도록 확대 및 축소하기

Grafana Enterprise, Cloud Pro, Cloud Advanced에서 정식 출시.

대시보드는 화면에 표시되고 보고서는 PDF이므로 원하는 대로 데이터를 렌더링하기가 어려울 수 있습니다. 때로는 보고서가 테이블의 열을 충분히 보여 주지 못하거나 제목이 너무 작게 표시됩니다. 이제 보고서의 배율을 조정하여 각 텍스트 필드와 패널이 더 커지도록 확대하거나, 더 많은 데이터를 표시하도록 축소할 수 있습니다.

확대/축소 기능은 보고 설정의 **Format Report** 섹션에 있습니다. 보고에 대해 자세히 알아보려면 [보고서 만들기 및 관리하기](../../visualizations/dashboards/create-reports/index.md)를 참고하세요.

[그림: 세 가지 다른 확대/축소 수준의 PDF 문서로 나타낸 보고서 확대/축소 기능](https://grafana.com/static/img/docs/enterprise/reports/report-zoom.png)

## 사용자와 접근

사용자와 접근 기능을 다음과 같이 개선했습니다.

### OAuth: 토큰 처리 개선

Grafana의 모든 에디션에서 정식 출시

Grafana의 보안을 개선하기 위한 노력의 일환으로, Grafana의 OAuth 2.0 호환성을 향상하는 오랫동안 기다려 온 기능을 도입합니다. 사용자가 OAuth 공급자를 사용하여 로그인하면 Grafana는 요청마다 사용자의 액세스 토큰이 만료되지 않았는지 확인합니다. 액세스 토큰이 만료되면 Grafana는 제공된 리프레시 토큰(있는 경우)을 사용하여 새 액세스 토큰을 얻습니다.

이 기능은 호환성을 깨는 변경을 도입하므로 `accessTokenExpirationCheck` 기능 토글 뒤에 있으며 기본적으로 비활성화되어 있습니다. 특정 OAuth 공급자에 대해 리프레시 토큰을 설정하지 않고 이 기능을 활성화하면 액세스 토큰이 만료된 후 사용자가 로그아웃되며 매번 다시 로그인해야 합니다.

리프레시 토큰을 얻도록 설정하는 방법에 대한 전체 문서는 [인증 설정 페이지](../../setup-grafana/configure-access/configure-authentication/index.md)의 사용 중인 OAuth ID 공급자 안내에서 찾을 수 있습니다.

### Grafana CLI에서 사용자 충돌 해결하기

이전 버전의 Grafana에서는 사용자 이름이 대소문자를 구분했습니다. 이로 인해 사용자가 두 가지 다른 방법(예: SAML과 OAuth)으로 로그인하면 `elastigirl@incredibles.com`과 `ElastiGirl@incredibles.com`처럼 두 개의 계정이 만들어질 수 있는 충돌이 발생했습니다. 이러한 상황에 있는 사용자는 환경설정과 권한을 잃어버렸다고 생각할 수 있습니다. Grafana 인스턴스에서 이런 일이 발생했다면 새로운 Grafana CLI 명령을 사용하여 Grafana 내 사용자 사이의 사용자 ID 충돌을 해결할 수 있습니다.

> 참고: Grafana Cloud를 사용하거나 MySQL을 데이터베이스로 사용하여 Grafana를 실행하는 경우 사용자 ID 충돌이 발생하지 않으므로 이 도구를 사용할 필요가 없습니다.

```bash
# lists all the conflicting users
$ grafana-cli user-manager conflicts list

# creates a conflict patch file to edit
$ grafana-cli user-manager conflicts generate-file

# reads edited conflict patch file for validation
$ grafana-cli user-manager conflicts validate-file <filepath>

# ingests the conflict users file. Can be executed once per file and will change the state of the database.
$ grafana-cli user-manager conflicts ingest-file <filepath>
```

### LDAP: 역할 매핑 개선

Grafana의 모든 에디션에서 정식 출시

LDAP 디렉터리를 사용하여 Grafana에 인증하지만 조직과 역할은 Grafana UI나 API를 통해 할당하려는 경우, 이제 LDAP 디렉터리와의 사용자 조직 역할 동기화를 건너뛸 수 있습니다.

LDAP 인증을 설정할 때 `skip_org_role_sync` [LDAP 인증 설정 옵션](../../setup-grafana/configure-access/configure-authentication/ldap/index.md#disable-org-role-synchronization)을 사용하면 LDAP 그룹과 조직 역할 사이의 동기화를 방지하고 사용자 역할을 수동으로 편집할 수 있습니다.

### Azure AD OAuth2: Graph API에서 항상 그룹을 가져오는 새로운 옵션

Grafana의 모든 에디션에서 정식 출시

Azure AD OAuth2 인증을 사용하고, Azure가 인증 토큰에 포함하지 않기를 원하는 `SecurityEnabled` 그룹을 사용하는 경우, 대신 Microsoft의 Graph API를 사용하도록 Grafana를 설정할 수 있습니다.

Azure AD 인증을 설정할 때 [`force_use_graph_api` 설정 옵션](../../setup-grafana/configure-access/configure-authentication/entraid/index.md#force-fetching-groups-from-microsoft-graph-api)을 사용하면 Grafana가 Graph API를 사용하여 그룹을 가져오도록 강제할 수 있습니다.

### RBAC: 토큰의 권한 나열하기

Grafana Enterprise와 Cloud Advanced에서 정식 출시

사용자 및 토큰 권한 부여와 관련된 권한 문제를 사용자가 진단하는 데 도움이 되는 새로운 엔드포인트를 추가했습니다.
[이 엔드포인트](../../developer-resources/api-reference/http-api/api-legacy/access_control.md#list-your-permissions)를 사용하면 토큰과 연결된 RBAC 권한의 전체 목록을 가져올 수 있습니다.

자세한 내용은 [서비스 계정 토큰의 권한 디버깅하기](../../administration/service-accounts/index.md#debug-the-permissions-of-a-service-account-token)를 참고하세요.

### Terraform을 사용하는 RBAC: 권한 프로비저닝 지원 확대

Grafana Enterprise와 Cloud Advanced에서 정식 출시

이제 모든 Grafana 사용자는 최신 릴리스의 [Terraform Grafana 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)(버전 1.31.1 이상)를 사용하여 [서비스 계정에 대한 사용자 및 팀 접근](../../administration/service-accounts/index.md#manage-users-and-teams-permissions-for-a-service-account-in-grafana)을 프로비저닝할 수 있습니다.

이를 통해 서비스 계정을 만들고 사용자가 접근하도록 허용하는 것부터 서비스 계정에 역할을 할당하고 서비스 계정 토큰을 생성하는 것까지, Terraform으로 서비스 계정을 완전히 관리할 수 있습니다.

이제 Grafana Enterprise와 Cloud Pro 및 Advanced 사용자는 Grafana의 `Viewer`, `Editor`, `Admin` 기본 역할에 대해 [데이터 소스 접근](../../administration/data-source-management/index.md#data-source-permissions)을 프로비저닝하고 `Edit` 권한을 할당할 수 있습니다.

또한 Grafana Enterprise와 Cloud Pro 및 Advanced 사용자에게 이 과정을 안내하기 위해 [RBAC 역할과 역할 할당 프로비저닝에 대한 문서](../../administration/roles-and-permissions/access-control/rbac-terraform-provisioning/index.md)를 추가했습니다.

마지막으로, 더 원활한 프로비저닝 환경을 보장하기 위해 접근 제어와 관련된 여러 버그를 수정했습니다.

## Alerting

이 새로운 경보 기능은 모두 Grafana의 모든 에디션에서 정식 출시되었습니다.

### Webex Teams 지원

이제 Cisco Webex Teams를 수신 지점으로 사용하여 Webex Teams 스페이스로 경보를 보낼 수 있습니다.

### 프로비저닝 API로 만든 경보 규칙 편집하기

Grafana UI에서 API로 프로비저닝된 경보 규칙을 편집하세요. 프로비저닝된 경보를 편집할 수 있게 하려면 API에서 경보 규칙을 만들거나 편집할 때 다음 요청에 `x-disable-provenance` 헤더를 추가합니다.

POST /api/v1/provisioning/alert-rules

PUT /api/v1/provisioning/alert-rules/{UID}

### 알림 템플릿에서 값 지원

알림 템플릿에 경보 값을 추가하여, 경보의 어노테이션, 레이블, 값을 원하는 형식으로 출력하는 단일 템플릿을 만들 수 있습니다.

### 알림 오류 보기

경보가 발송되지 못했을 때 수신 지점에 문제가 있는지와 오류의 원인을 확인하세요. Receivers API에는 타임스탬프, 시도의 지속 시간, 오류를 포함한 오류 정보가 들어 있습니다. UI에서 각 수신 지점의 오류를 볼 수도 있습니다.

[그림: 경보 알림 오류](https://grafana.com/static/img/docs/alerting/alert-view-notification-errors-whats-new-v9.3.png)

### 표현식 파이프라인 재설계

표현식 편집기와 미리보기를 단일 보기로 결합하도록 표현식 파이프라인 편집기를 재설계했습니다.

[그림: 표현식 파이프라인 재설계](https://grafana.com/static/img/docs/alerting/alert-expression-pipeline-whats-new-v9.3.png)
