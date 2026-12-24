<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v8-5/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v8.5의 새로운 기능

Grafana의 사용성, 성능, 보안에 중점을 둔 다양한 개선 사항을 담은 Grafana v8.5를 발표하게 되어 기쁩니다.

이 문서에는 릴리스의 새로운 기능을 요약했지만, 발표 블로그 게시물도 관심 있게 보실 수 있습니다. 모든 세부 사항을 확인하려면 전체 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 살펴보세요.

## OSS

### Alerting - Grafana 관리형 경보 규칙의 그룹 이름

네임스페이스에 그룹이 없으면 많은 수의 Grafana 관리형 경보 규칙을 다루기가 까다로웠습니다. 또한 [Prometheus Alert Generator Compliance Specification](https://github.com/prometheus/compliance/blob/main/alert_generator/specification.md)과도 일치하지 않아 Grafana 관리형 경보와 Prometheus 관리형 경보를 함께 다루는 것이 혼란스러웠습니다. 이번 릴리스에서는 “List” 탭에서 평면화된 Grafana 관리형 경보를 계속 볼 수 있고, 새로운 “Grouped” 탭을 사용하여 그룹으로 작업할 수도 있습니다.

유용한 그룹 이름을 선택하고 그룹 간에 경보 규칙을 이동할 수 있습니다.

[그림: 규칙 그룹](https://grafana.com/static/img/docs/alerting/unified/rule-grouping-8-5.png)

그룹의 규칙은 함께 평가되므로 전체 그룹의 간격도 설정할 수 있습니다.

[그림: 규칙 그룹 세부 정보](https://grafana.com/static/img/docs/alerting/unified/rule-grouping-details-8-5.png)

### 분석

이제 [플러그인 버전 업데이트 확인을 별도로 활성화하는 새로운 설정 옵션](../setup-grafana/configure-grafana/index.md#check_for_plugin_updates)을 사용하여 Grafana 버전 업데이트 확인과 Grafana 플러그인 버전 업데이트 확인을 따로 활성화할 수 있습니다. [이전의 버전 업데이트 확인 설정](../setup-grafana/configure-grafana/index.md#check_for_updates)은 이제 Grafana 버전 업데이트 확인만 제어합니다.

활성화하면 10분마다 확인이 실행됩니다. 새 버전을 사용할 수 있으면 UI를 통해 알려 줍니다. 이 확인은 Grafana 소프트웨어의 자동 업데이트를 유발하지 않으며 민감한 정보를 전송하지도 않습니다.

플러그인 업데이트 사용 가능:

[그림: Grafana 업데이트 사용 가능](https://grafana.com/static/img/docs/analytics/github-plugin-update-available-8-5.png)

Grafana 업데이트 사용 가능:

[그림: Grafana 업데이트 사용 가능](https://grafana.com/static/img/docs/analytics/github-plugin-version-8-5.png)

### 대시보드 패널

이제 뉴스 패널이 RSS 피드에 더해 Atom 피드를 지원하므로 Grafana에서 더 다양한 데이터와 정보를 표시할 수 있습니다.

#### 막대 게이지 패널의 스크롤

이제 막대 게이지 패널이 스크롤을 지원하므로 레이블의 가독성을 유지하면서 큰 데이터셋을 표시할 수 있습니다. 차트 방향에 따라 막대의 최소 너비나 높이를 설정하여 콘텐츠가 컨테이너를 넘쳐 스크롤되게 할 수 있습니다.

[그림: 세로 뷰](https://grafana.com/static/img/docs/bar-gauge-panel/vertical-view-8-5.png)

[그림: 가로 뷰](https://grafana.com/static/img/docs/bar-gauge-panel/horizontal-8-5.png)

### 변환

#### 템플릿 변수 치환

변환에서 템플릿 변수를 치환하는 지원을 추가했습니다. 이를 통해 사용자가 계산과 `$__interval` 및 `$__interval_ms`를 입력할 때 대시보드가 변환과 더 대화형으로 작동할 수 있습니다.

#### Grouping to matrix

Grafana 테이블 플러그인을 사용하여 데이터를 행렬 형식으로 구조화하는 데 도움이 되는 새로운 변환을 사용할 수 있습니다.

### 확장되는 탐색 모음(베타)

‘newNavigation’ 기능 토글을 켜면 사용할 수 있습니다.
탐색 모음을 확장하여 Grafana의 기능과 설치된 통합을 더 잘 파악할 수 있습니다.
이 기능은 현재 베타 버전이며 피드백을 주시면 감사하겠습니다. Grafana 팀과의 통화를 신청하세요. 30분밖에 걸리지 않으며, 시간을 내주신 데 대한 감사의 표시로 40달러(USD) 상당의 기프트 카드를 드립니다.
미국, 영국, 캐나다, 호주, 프랑스, 독일, 남아프리카 공화국: [여기](https://www.userinterviews.com/projects/Hz3DyNNwWA/apply)에서 신청하세요.
그 밖의 모든 지역: [여기](https://www.userinterviews.com/projects/Hz3DyNNwWA/apply)에서 신청하세요.

[그림: 새 탐색 패널](https://grafana.com/static/img/docs/navigation/new-navigation-8-5.png)

### 오류 알림의 알림 목록(베타)

‘persistNotifications’ 기능 토글을 켜면 사용할 수 있습니다.
Grafana의 문제 디버깅을 지원하기 위해 이제 대시보드를 볼 때 나타나는 오류 알림에 트레이스 ID가 포함되며, 이러한 알림은 Profile / Notifications에서 확인할 수 있습니다.

[그림: 새 탐색 패널](https://grafana.com/static/img/docs/navigation/nav-profile-notification-8-5.png)

### 서비스 계정(베타)

서비스 계정은 Grafana 내 머신 접근의 큰 발전입니다. 서비스 계정마다 만료 날짜가 서로 독립적인 API 토큰을 여러 개 만들 수 있으며, 서비스 계정을 삭제하지 않고 일시적으로 비활성화할 수 있습니다. 이러한 이점 덕분에 서비스 계정은 Terraform과 기타 앱이 Grafana에 인증하는 더 유연한 방법이 됩니다. 서비스 계정은 [Grafana Enterprise](../introduction/grafana-enterprise.md)의 [세분화된 접근 제어](../administration/roles-and-permissions/access-control/index.md)와도 함께 작동합니다. 서비스 계정에 특정 역할을 부여해 수행할 수 있는 기능을 제한하면 보안을 강화할 수 있습니다. 서비스 계정은 베타로 제공됩니다. `service-accounts` [기능 토글](../administration/service-accounts/index.md)을 활성화하여 사용해 볼 수 있으며, Grafana Cloud를 사용하는 경우 [지원팀에 문의](https://grafana.com/orgs/raintank/tickets#)하여 조기 접근을 요청할 수 있습니다. 서비스 계정에 대한 자세한 내용은 [문서](../administration/service-accounts/index.md)를 참고하세요.

[그림: 서비스 계정 설정하기](https://grafana.com/static/img/docs/service-accounts/configure-8-5.png)

### 관측 가능성

#### Splunk용 Trace to Logs

Trace to Logs를 사용하면 클릭 한 번으로 트레이스나 스팬과 관련된 로그를 볼 수 있습니다. 이제 트레이싱 데이터 소스에서 Splunk 로그로 연결할 수 있습니다. 트레이싱 데이터 소스에서 Splunk 데이터 소스와 쿼리에 포함할 태그 같은 관련 쿼리 옵션을 선택하여 Trace to Logs를 설정하세요.

### 실험적인 Explore에서 대시보드로의 워크플로

사용자가 Explore 안에서 직접 패널을 만들 수 있습니다.

Explore의 모든 쿼리가 새 패널로 복사되며, 패널 유형은 쿼리의 응답에 따라 자동으로 선택됩니다.
쿼리가 여러 개이면 숨겨지지 않은 첫 번째 쿼리의 응답을 확인하여 시각화 유형을 결정합니다.

이 기능은 `explore2Dashboard` 기능 토글로 제어되며 기본적으로 활성화되어 있습니다.

## Grafana Enterprise

### 보안

#### Alerting에 도입된 세분화된 접근 제어(베타)

이 베타 기능을 활성화하는 방법을 포함한 자세한 내용은 아래의 Grafana Enterprise / 보안 섹션을 확인하세요. [Grafana Enterprise](../introduction/grafana-enterprise.md)에서 경보 규칙, 알림 정책, 수신 지점에 대한 [세분화된 접근 제어](../administration/roles-and-permissions/access-control/index.md)를 구현했습니다. `accesscontrol` [기능 토글](../administration/roles-and-permissions/access-control/index.md#enable-fine-grained-access-control)을 사용하여 세분화된 접근 제어를 켤 수 있으며, Grafana Cloud를 사용하는 경우 [지원팀에 문의](https://grafana.com/orgs/raintank/tickets#)하여 조기 접근을 요청할 수 있습니다. 세분화된 접근 제어에 대한 자세한 내용은 [문서](../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

[그림: 세분화된 접근 제어](https://grafana.com/static/img/docs/enterprise/fine-grained-access-control-8-5.png)

#### 대시보드, 폴더, 어노테이션에 대한 접근 제어(베타)

이제 세분화된 접근 제어를 사용하여 어떤 특정 사용자, 팀, 역할이 대시보드, 폴더, 어노테이션을 생성, 읽기, 업데이트, 삭제할 수 있는지 관리할 수 있습니다. 이들은 세분화된 접근 제어를 통합한 최신 서비스로, 사용자가 Grafana에서 가져야 할 접근 권한을 구체적으로 조정하는 데 도움이 됩니다. 세분화된 접근 제어는 현재 베타이지만 정식 출시가 머지않았으며, 9.0 릴리스에 계획되어 있습니다. `accesscontrol` [기능 토글](../administration/roles-and-permissions/access-control/index.md#enable-fine-grained-access-control)을 사용하여 세분화된 접근 제어를 켤 수 있으며, Grafana Cloud를 사용하는 경우 [지원팀에 문의](https://grafana.com/orgs/raintank/tickets#)하여 조기 접근을 요청할 수 있습니다. 세분화된 접근 제어에 대한 자세한 내용은 [문서](../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

[그림: 역할 접근 설정하기](https://grafana.com/static/img/docs/enterprise/configure-role-access-8-5.png)

#### 관리 ID를 사용하여 Azure Key Vault 설정하기

AWS KMS나 Azure Key Vault 같은 키 관리 서비스에서 데이터베이스 암호화 키를 가져와 Grafana 데이터베이스의 비밀 정보(데이터 소스 자격 증명 등)를 더 안전하게 보관하는 것은 이미 가능합니다. Grafana v8.5에서는 Azure 관리 ID(Managed Identity)를 사용하여 Azure Key Vault와 통합할 수 있습니다. 이는 Key Vault 통합을 간소화하고 Azure Data Explorer 같은 Grafana 데이터 소스와 일관되게 유지해 줍니다.

### 더 쉬워진 보고서 설정

보고서는 Grafana에 정기적으로 로그인하지 않는 사용자와 이메일로 Grafana 대시보드를 공유하는 훌륭한 방법입니다. 8.5에서는 보고서를 더 빠르고 쉽게 만들 수 있도록 보고서 작성 UI를 개편했습니다. 목록 뷰에서 보고서 세부 정보를 한눈에 보고, 설정 단계를 한 번에 하나씩 살펴보고, 나중을 위해 보고서를 저장할 수 있습니다. 또한 이제 Grafana는 보고서를 보낼 때마다 로그를 남기므로 상태를 확인하거나 전송 오류를 알아볼 수 있습니다. 보고 기능에 대한 자세한 내용은 [문서](../visualizations/dashboards/create-reports/index.md)를 참고하세요.

[그림: 새 보고서](https://grafana.com/static/img/docs/enterprise/report-new-report-8-5.png)
