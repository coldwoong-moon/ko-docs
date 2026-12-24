<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v11/whats-new-in-v11-2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v11.2의 새로운 기능

Grafana 11.2에 오신 것을 환영합니다! 이번 릴리스에서는 공개 프리뷰로 제공되는 Grafana Cloud Migration Assistant, 여러 새로운 변환, 경보 기록을 볼 수 있는 중앙 페이지 등 많은 부분을 개선했습니다. 또한 Zendesk, Catchpoint, Yugabyte의 데이터를 시각화하는 데 도움이 되는 여러 새로운 데이터 소스를 출시했습니다. 이러한 기능과 v11.2의 모든 새로운 기능을 자세히 알아보려면 계속 읽어 보세요.

[동영상](https://www.youtube.com/watch?v=s6IYpILVDSM)

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v11.2로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v11/upgrade-v11.2/index.md)를 확인하세요.

## Grafana Cloud Migration Assistant 공개 프리뷰 제공

_Grafana Open Source와 Enterprise에서 공개 프리뷰로 제공_

OSS 또는 Enterprise Grafana에서 Grafana Cloud로 마이그레이션하는 작업은 전통적으로 복잡했으며, Grafana HTTP API에 대한 기술 지식과 시간이 오래 걸리는 수동 과정이 필요했습니다. 새로운 Grafana Cloud Migration Assistant는 리소스 마이그레이션을 자동화하는 사용하기 쉬운 인터페이스를 제공하여 이를 바꿉니다. 코딩이 필요 없으며, 몇 가지 쉬운 단계만으로 안전하게 이전을 처리합니다.

이 직관적인 UI는 마이그레이션 상태를 실시간으로 알려 주어 마이그레이션 과정을 더 빠르고 효율적이며 오류가 적게 만듭니다. 처음에는 Cloud Migration Assistant가 대시보드, 폴더, 핵심 데이터 소스를 지원하며, 향후 업데이트에서 경보, 앱 플러그인, 패널 플러그인을 포함할 계획입니다.

옮길 준비가 되셨나요? [마이그레이션 안내](https://grafana.com/docs/grafana-cloud/account-management/migration-guide/)를 살펴보고 오늘 바로 Cloud Migration Assistant에 대해 자세히 알아본 뒤 Grafana Cloud로 손쉽게 전환해 보세요.

[동영상](https://www.youtube.com/watch?v=66W1UMHtX3U)

## 내비게이션 북마크

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

Grafana가 계속 커지면서 내비게이션에서 원하는 페이지를 찾기 어려울 수 있다는 피드백을 받았습니다. 그래서 내비게이션 맨 위에서 즐겨 찾는 모든 페이지에 쉽게 접근할 수 있도록 'Bookmarks'라는 새로운 섹션을 내비게이션에 추가했습니다.

이 기능은 현재 Grafana Cloud 전체에 순차적으로 배포되고 있습니다. 자체 관리형 Grafana에서 Bookmarks를 사용하려면 Grafana v11.2 이상에서 `pinNavItems` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 켜세요.

[그림: 빠르게 접근할 수 있도록 Grafana 내비게이션 바에 페이지를 북마크하기](https://grafana.com/media/docs/grafana/grafana-nav-bookmarks.png)

*빠르게 접근할 수 있도록 내비게이션 바에 페이지를 북마크합니다.*

## 대시보드와 시각화

### 변환 업데이트

_모든 Grafana 에디션에서 정식 출시_

변환에 여러 흥미로운 업데이트를 적용했습니다!

**이제 일부 변환에서 변수를 사용할 수 있습니다**

이제 **Limit**, **Sort by**, **Filter data by values**, **Grouping to matrix**([커뮤니티 기여](https://github.com/grafana/grafana/pull/88551) ⭐️), **Heatmap**, **Histogram** 변환에서 템플릿 변수를 지원합니다. 이를 통해 패널 데이터와 대시보드 변수를 기반으로 변환을 동적으로 구성할 수 있습니다.

**새로운 transpose 변환**

새로운 **Transpose** 변환을 발표하게 되어 기쁩니다. 이 변환을 사용하면 데이터 프레임을 피벗하여 행을 열로, 열을 행으로 바꿀 수 있습니다. 이 기능은 피벗 쿼리를 지원하지 않는 데이터 소스에 특히 유용하며, 더 유연하고 통찰력 있는 데이터 시각화를 가능하게 합니다.

자세한 내용은 [문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#transpose)를 참고하세요.

[그림: Transpose 변환의 동작 모습](https://grafana.com/media/docs/grafana/transformations/screenshot-grafana-11-2-transpose-transformation.png)

이 기능은 [커뮤니티 기여](https://github.com/grafana/grafana/pull/88963)로 만들어졌습니다 ❤️

**Group to nested tables 정식 출시**

**Group to nested tables** 변환이 이제 정식 출시되었음을 알리게 되어 기쁩니다! 지정한 필드로 테이블 데이터를 쉽게 그룹화하고 각 그룹에 계산을 수행할 수 있습니다. 이 변환을 사용하면 테이블 시각화의 깊이와 유용성을 높일 수 있습니다.

[자세한 내용은 문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#group-to-nested-tables)를 참고하세요.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-10-4-table-group-to-nested-table-transformation.mp4)

**Format string 정식 출시**

**Format string** 변환이 이제 정식 출시되었습니다! 이 변환을 사용하여 문자열 필드의 출력을 사용자 지정하세요. 문자열 데이터를 대문자, 소문자, 제목 스타일 등으로 서식 지정하는 것부터, 더 나은 시각화와 분석을 위해 문자열 데이터의 표시를 편리하게 표준화하고 맞춤 설정하는 방법을 제공합니다. [자세한 내용은 문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#format-string)를 참고하세요.

**Add field from calculation에 새로운 누적 계산과 윈도우 계산 제공**

**Add field from calculation** 변환이 이제 누적 계산과 윈도우 계산을 모두 지원합니다. 누적 함수는 현재 행과 그 앞의 모든 행을 대상으로 계산합니다. 현재 행까지(현재 행 포함) 데이터의 합계나 평균을 계산할 수 있습니다. 윈도우 함수를 사용하면 지정한 데이터 집합(윈도우)에 대해 평균, 표준 편차 또는 분산을 계산할 수 있습니다. 윈도우는 후행(trailing) 또는 중앙(centered) 방식일 수 있습니다. 후행 윈도우에서는 현재 행이 윈도우의 마지막 행이 됩니다. 중앙 윈도우에서는 윈도우의 중심이 현재 행에 놓입니다.

[자세한 내용은 문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#add-field-from-calculation)를 참고하세요.

### 캔버스 시각화 개선

_모든 Grafana 에디션에서 정식 출시_

#### 표준화된 툴팁

시각화 전반의 툴팁을 표준화하는 노력의 연장선에서, 데이터에 연결된 모든 요소에서 툴팁이 지원되도록 캔버스 시각화 툴팁을 업데이트했습니다. 이제 툴팁에는 요소 이름과 데이터 외에 타임스탬프도 표시됩니다. 데이터 링크가 구성된 경우에만 툴팁이 표시되던 이전 구현에서 한 걸음 더 나아간 것입니다.

#### 데이터 링크 개선

재정의를 사용하지 않고도 캔버스 요소에 데이터 링크를 추가할 수 있도록 캔버스 시각화를 업데이트했습니다. 이제 **Selected element** 구성에 **Data links** 섹션이 포함되어 있으며, 다른 시각화에서와 같은 단계로 요소에 데이터 링크를 추가할 수 있습니다.

캔버스 요소의 데이터 링크를 한 번 클릭으로 열리도록 구성할 수도 있습니다. 이 기능을 활성화하려면 **Selected element** 데이터 링크 옵션의 **One-click** 섹션에서 **Link**를 선택하세요. 요소에 데이터 링크가 여러 개 있으면 목록의 첫 번째 링크에 한 번 클릭 기능이 적용됩니다.

이 개선의 일부로, 데이터 링크를 끌어서 놓아 표시 순서를 제어하는 기능도 추가했습니다. 이 개선 사항은 모든 시각화에 추가되었습니다.

[동영상](https://www.youtube.com/watch?v=zOsM8VqwYpw)

향후 릴리스에서는 다른 Grafana 시각화의 데이터 링크에도 한 번 클릭 기능을 추가할 예정입니다.

[문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md#data-links)

### 상태 타임라인의 페이지 나누기 지원

_모든 Grafana 에디션에서 정식 출시_

상태 타임라인 시각화가 이제 페이지 나누기를 지원합니다. **Page size** 옵션을 사용하면 상태 타임라인 시각화를 페이지로 나누어 한 번에 표시되는 시리즈 수를 제한할 수 있습니다. 시리즈가 많을 때 유용합니다. 이전에는 상태 타임라인의 모든 시리즈를 패널의 한 창 안에 맞추었기 때문에 읽기 어려울 수 있었습니다.

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/screen-recording-grafana-11-2-state-timeline-pagination-dark.mp4)

결과를 페이지로 나누면 시각화가 각 페이지에 전체 시리즈의 일부를 표시합니다.

페이지 나누기는 동적 데이터 소스에 쿼리를 실행하는 경우 특히 유용합니다. 필드가 두 개뿐인(시간 + 값) 데이터 프레임이 많은 경우든, 필드가 많은(시간 + 여러 값) 프레임이 적은 경우든 관계없이 도움이 됩니다.

이 기능은 [커뮤니티 기여](https://github.com/grafana/grafana/pull/89586)로 만들어졌습니다 ❤️

[동영상](https://www.youtube.com/watch?v=mgkjWJvYoHk)

[문서](../../visualizations/panels-visualizations/visualizations/state-timeline/index.md#page-size-enable-pagination)

## Alerting

### 중앙 집중식 경보 기록 페이지

_모든 Grafana 에디션에서 정식 출시_

Grafana 관리형 경보 규칙이 생성한 모든 경보 이벤트의 기록을 하나의 중앙 페이지에서 볼 수 있습니다. 이를 통해 시간에 따른 경보의 패턴을 확인하고, 추세를 관찰하고, 예측하고, 너무 자주 발생하는 경보를 디버그할 수도 있습니다.

일정 기간 동안 경보 인스턴스의 상태가 바뀔 때마다 경보 이벤트가 표시됩니다. 사일런스나 음소거 시간이 설정되어 있는지와 관계없이 모든 경보 이벤트가 표시되므로, 알림을 받지 않는 경우에도 전체 데이터 기록을 볼 수 있습니다.

Grafana Enterprise와 OSS 사용자의 경우는 다음과 같습니다.

새로운 경보 기록 페이지를 사용해 보려면 `alertingCentralAlertHistory` 기능 토글을 활성화하고 [Loki 어노테이션을 구성](../../alerting/set-up/configure-alert-state-history/index.md)하세요.

[동영상](https://www.youtube.com/watch?v=0fNtby8ieEw)

[문서](../../alerting/monitor-status/view-alert-state.md)

## Explore

### Explore 콘텐츠 개요의 로그 필터링과 고정

_모든 Grafana 에디션에서 정식 출시_

이제 Grafana Explore의 콘텐츠 개요에서 로그를 필터링하고 고정할 수 있습니다.

**로그 필터링:** 이제 모든 로그 수준을 콘텐츠 개요에서 자동으로 사용할 수 있습니다. 로그 수준으로 필터링할 수 있으며, 현재 Elasticsearch와 Loki 데이터 소스에서 지원됩니다. 여러 필터를 선택하려면 Mac에서는 Command 키를, Windows에서는 Control 키를 누른 채 클릭하세요.

**로그 고정:** 새로운 고정 기능을 사용하면 로그를 콘텐츠 개요에 고정하여 조사 중에 쉽게 접근하고 빠르게 참조할 수 있습니다. 로그를 고정하려면 로그 패널에서 로그 위에 마우스를 올리고 로그 행 메뉴에서 **Pin to content outline** 아이콘을 클릭하세요. 고정된 로그를 클릭하면 로그 컨텍스트 모달이 열리고, 다른 로그와의 맥락 속에서 해당 로그가 강조 표시됩니다. 여기에서 로그를 분할 모드로 열어, 왼쪽 창의 시간 범위는 유지하면서 오른쪽 창에는 해당 로그에 맞는 시간 범위를 표시할 수도 있습니다.

### Loki의 정방향 검색

_모든 Grafana 에디션에서 정식 출시_

이제 Explore에서 Loki 로그 검색에 정방향 검색을 지원합니다. 이를 통해 시간 범위 안의 로그를 시간 순서대로 끊김 없이 살펴볼 수 있습니다(예: 로그를 사용하여 특정 사용자의 작업 추적하기).

[그림: Direction 옵션을 선택한 Explore 로그](https://grafana.com/static/img/logs/forward_search.png)

이 기능을 사용하려면 **Direction** 옵션에서 **Forward**를 선택하세요. 위 스크린샷에서 로그는 쿼리의 끝이 아니라 시작 시점부터 렌더링된다는 점에 유의하세요.

[문서](../../datasources/loki/query-editor/index.md)

## 데이터 소스

### Cloudwatch Metric Insights 교차 계정 관측 가능성 지원

_모든 Grafana 에디션에서 정식 출시_

AWS Cloudwatch 플러그인의 Metric Insights 쿼리 빌더에서 교차 계정 쿼리를 지원하게 되어 기쁩니다. 이를 통해 AWS Cloudwatch의 같은 리전에 있는 여러 계정을 모니터링하는 SQL 쿼리를 만들 수 있습니다.

이 기능은 소스 계정 하나 또는 전체를 선택할 수 있는 계정 드롭다운을 도입하고, 해당 계정을 대상으로 하는 쿼리를 만듭니다. 또한 **Group By** 드롭다운에서 **Account ID**를 선택하여 결과를 계정 ID별로 그룹화할 수 있습니다.

빌더의 옵션으로 처리할 수 없는 더 복잡한 쿼리의 경우 수동 Code 편집기로 전환하여 쿼리를 편집할 수 있습니다.

AWS Cloudwatch 플러그인의 교차 계정 쿼리를 설정하려면 [여기](../../datasources/aws-cloudwatch/query-editor/index.md#cross-account-observability)의 안내를 참고하세요.

### Grafana용 Zendesk 데이터 소스

_Grafana Enterprise와 Grafana Cloud에서 공개 프리뷰로 제공_

Grafana용 새로운 Zendesk 데이터 소스의 출시를 발표하게 되어 기쁩니다. 이 추가로 Grafana의 기능이 확장되어 Zendesk와 원활하게 통합할 수 있습니다.

데이터 소스에 대한 자세한 내용은 [Zendesk 데이터 소스 문서](https://grafana.com/docs/plugins/grafana-zendesk-datasource/latest/)에서 확인할 수 있습니다.

[그림: Zendesk 쿼리 편집기](https://grafana.com/media/docs/zendesk/zendesk_query_editor.png)

### Grafana용 Catchpoint Enterprise 데이터 소스

_Grafana Enterprise와 Grafana Cloud에서 공개 프리뷰로 제공_

**Catchpoint 데이터 소스 플러그인을 소개합니다.**

Catchpoint 데이터 소스 플러그인을 사용하면 Grafana 안에서 `Tests`, `RUM`, `SLO` 데이터를 쿼리하고 시각화할 수 있습니다.

[동영상](https://grafana.com/media/docs/plugins/Catchpoint.mp4)

### Grafana용 Yugabyte 데이터 소스

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

Grafana용 새로운 데이터 소스인 **Yugabyte**의 출시를 발표하게 되어 기쁩니다. 이 추가로 Grafana의 기능이 확장되어 YugabyteDB와 원활하게 통합할 수 있습니다.

데이터 소스에 대한 자세한 내용은 [Yugabyte 데이터 소스 문서](https://grafana.com/docs/plugins/grafana-yugabyte-datasource/latest/)에서 확인할 수 있습니다.

이 데이터 소스에는 알려진 제한 사항이 몇 가지 있습니다. 애드혹 필터와 TLS/네트워크 사용자 지정은 아직 지원되지 않습니다. 향후 업데이트에서 개선 사항과 추가 지원 기능을 제공할 계획입니다.

[그림: Yugabyte 쿼리 편집기](https://grafana.com/media/docs/yugabyte/yugabyte_explore_builder.png)

## 인증과 권한 부여

### OAuth 공급자의 조직별 사용자 역할 매핑하기

_Grafana Open Source와 Enterprise에서 정식 출시_

ID 공급자에게서 얻은 어트리뷰트 값에 따라 Grafana에서 사용자를 특정 역할로 특정 조직에 할당할 수 있습니다.

이는 커뮤니티에서 오랫동안 요청해 온 기능입니다. 커뮤니티와 협력하여 이 요청을 구현했으며, Grafana 11.2.0에 이 기능을 추가했습니다.

Generic OAuth와 Okta의 경우 사용자가 속한 조직이 담긴 클레임을 (`org_attribute_path` 설정을 사용하여) 구성할 수 있습니다. 다른 OAuth 공급자는 그룹 매핑에 사용하는 것과 같은 어트리뷰트를 조직 매핑에 사용합니다. Entra ID(이전의 Azure AD), GitLab, Google은 현재 사용자의 Groups를 사용하고, GitHub는 사용자의 Teams를 사용합니다.

인스턴스에 조직 매핑을 구성하려면 [Grafana 문서](../../setup-grafana/configure-access/configure-authentication/index.md)에서 사용 중인 OAuth 공급자의 문서를 확인하세요. 각 OAuth 공급자 페이지의 **Org roles mapping example** 절에서 조직 매핑을 구성하는 예제를 찾을 수 있습니다.

### Azure AD를 위한 더 나은 SAML 통합

_모든 Grafana 에디션에서 정식 출시_

SAML 프로토콜을 사용하여 Azure AD와 함께 Grafana를 설정할 때, Azure AD Graph API가 정보 자체가 아니라 후속 Graph API 호출을 반환하는 경우가 있습니다. SAML을 사용할 때 150개가 넘는 그룹에 속한 사용자가 여기에 해당합니다.

Grafana 11.2에서는 Azure AD에서 애플리케이션을 서비스 계정으로 설정하고 Graph API에서 정보를 가져오는 메커니즘을 제공합니다.

이 설정을 위해 Azure AD 등록 애플리케이션을 설정하는 방법은 [문서](../../setup-grafana/configure-access/configure-authentication/saml/index.md#configure-a-graph-api-application-in-azure-ad)를 참고하세요.

### LDAP 구성을 위한 API 지원

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

LDAP 설정 지원을 포함하도록 [SSO 설정 API](../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md)를 업데이트했습니다. 이 기능은 실험적이며 기능 플래그 `ssoSettingsLDAP` 뒤에 있습니다.

곧 UI와 Terraform에서 LDAP를 구성할 수 있게 됩니다.

### SAML 양식의 필수 필드 수 축소

_Grafana Enterprise와 Grafana Cloud Pro 및 Advanced에서 정식 출시_

SAML 양식에서 개인 키와 인증서 필드는 더 이상 필수가 아닙니다. 개인 키와 인증서를 제공하지 않고 SAML을 구성하려면 서명된 요청을 사용하지 않도록 선택해야 합니다.

[그림: SAML 구성 양식의 요청 서명](https://grafana.com/media/docs/grafana/screenshot-grafana-11-2-saml-sign-requests.png)

### SAML 인증서와 개인 키 생성하기

_Grafana Enterprise와 Grafana Cloud Pro에서 정식 출시_

UI 양식에서 바로 SAML용 새 인증서와 개인 키를 생성할 수 있습니다. SAML 양식의 **Sign requests** 탭에서 **Generate key and certificate** 버튼을 클릭한 다음, 생성되는 인증서에 포함할 정보를 입력하세요.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-11-2-generate-saml-certificate.mp4)

### Generic OAuth를 위한 OpenID Connect Discovery URL

_모든 Grafana 에디션에서 정식 출시_

Generic OAuth 양식에서 OpenID Connect Discovery URL을 사용할 수 있습니다. 이 URL에서 추출한 정보는 Auth URL, Token URL, API URL 필드를 채우는 데 사용됩니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-11-2-openid-discovery-url.mp4)
