<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v8-3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v8.3의 새로운 기능

Grafana 8.3은 Grafana Labs에 매우 뜻깊은 릴리스입니다. 이번 릴리스에는 새로운 캔들스틱 패널, 새로운 시각화 제안 엔진, 그리고 엔터프라이즈 사용자를 위한 기록된 쿼리가 포함되어 있습니다.

오픈 소스 사용자에게는 이전에 통합 경보(unified alerting)로 불리던 Grafana Alerting이 새로운 Grafana 설치에서 처음으로 기본 활성화되는 릴리스이기도 합니다. 8.3의 Grafana Alerting은 모든 경보를 한 화면에서 볼 수 있는 유연한 단일 창입니다. 이번 릴리스에는 알림 채널(notifier), 수신 지점, 경보 규칙에 대한 확장된 프로비저닝 지원과 함께, Enterprise 고객을 위한 감사 및 역할 기반 접근 제어가 포함되어 있습니다.

이 문서에 릴리스의 새로운 기능을 요약했지만, 발표 블로그 게시물도 살펴보면 좋습니다. 모든 세부 사항을 보려면 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## Grafana OSS

### 커뮤니티 기여

Grafana 8.3에는 태그에서 변수를 보간하는 기능([#42318](https://github.com/grafana/grafana/pull/42318)), 플라이아웃 하위 메뉴 지원([#41647](https://github.com/grafana/grafana/pull/41647)), AWS CloudWatch 데이터 소스에 AWS RoboMaker 및 AWS Global Accelerator 메트릭 추가([#41450](https://github.com/grafana/grafana/pull/41450), [#41236](https://github.com/grafana/grafana/pull/41236))를 비롯하여 뉴스 패널([#41193](https://github.com/grafana/grafana/pull/41193))과 플러그인 카탈로그([#40917](https://github.com/grafana/grafana/pull/40917)) 업데이트 등 많은 커뮤니티 기여가 포함되어 있습니다. Grafana Labs 팀은 시간을 내어 Grafana 개발에 기여하고 참여해 주신 모든 분께 깊이 감사드립니다.

### 접근성

Grafana의 접근성을 개선하는 작업을 계속 진행해 왔습니다. Grafana 8.3에서는 키보드 탐색을 개선하여 메인 메뉴를 업데이트했습니다. 또한 Tab 키로 요소 사이를 이동할 때(탭 정지)의 Grafana 동작을 개선했으며, Grafana의 뷰어 역할을 화면 낭독기 같은 보조 기술과 호환되도록 하는 작업을 마쳤습니다. 여기에서 접근성 성명을 읽을 수 있으며, 접근성 문제가 있으면 커뮤니티 Slack이나 커뮤니티 포럼을 통해 문의할 수 있습니다.

### 대시보드와 시각화

#### 패널 제안

이제 Grafana가 패널의 쿼리 하나 또는 여러 개에서 나온 현재 데이터를 기반으로 시각화 유형을 제안합니다. 이를 통해 데이터를 해석할 수 있는 방법을 더 쉽게 볼 수 있으며, 특정 목표를 염두에 두고 패널과 대시보드를 만들 때 유용한 출발점이 될 수 있습니다.

[그림: 패널 제안](https://grafana.com/static/img/docs/panels/panel_suggestions_8_3.png)

#### 캔들스틱 패널(베타)

Grafana 8.3에는 그 이상의 기능을 갖춘 새로운 캔들스틱 패널이 포함되어 있습니다. 캔들스틱과 시가, 고가, 저가, 종가 동작 외에도, 사용자 지정 가능한 상승/하락 색상, 데이터의 기간 내 또는 기간 간 움직임에 따라 결정되는 막대 색상, 색상이 일치하는 거래량 히스토그램, 그리고 더 유연한 대시보드 디자인을 위해 거래량 히스토그램을 분리하거나 별도로 만드는 기능이 포함되어 있습니다. 캔들스틱 패널은 시계열 패널을 기반으로 하므로, 같은 구성 옵션과 스타일로 추가 데이터도 지원합니다.

[그림: 캔들스틱 패널](https://grafana.com/static/img/docs/candlestick-panel/candlestick-panel-8-3.png)

#### Geomap 업데이트

여러 데이터 레이어를 지원하도록 Geomap 패널을 업데이트했습니다. 이제 패널에 여러 마커, 히트맵, GeoJSON 레이어를 구성할 수 있습니다. 레이어를 개별적으로 구성하고, 이름을 지정하고, 순서를 바꾸어 풍부한 다차원 시각화를 만들 수 있습니다. 이러한 새로운 구성 옵션을 설정하고 구성하는 방법에 대한 자세한 내용은 문서를 참고하세요.

[그림: Geomap 패널 업데이트](https://grafana.com/static/img/docs/geomap-panel/geomap_8_3.png)

### Grafana Alerting

Grafana Alerting은 이제 모든 새로운 오픈 소스 Grafana 8.3 설치의 기본 경보 환경입니다. 8.3의 Grafana Alerting에는 수신 지점과 알림 라우팅을 테스트하는 기능이 포함되어 있습니다. Grafana 8.3에는 Grafana Alerting 워크플로 안에서 외부 Prometheus 스타일 Alertmanager를 구성하고 사용하는 기능도 추가되었습니다.

[그림: Grafana Alerting](https://grafana.com/static/img/docs/alerting/alerting_8_0.png)

### AWS CloudWatch Metrics Insights 지원

이제 Grafana와 Amazon Managed Grafana가 AWS Metrics Insights를 지원합니다. AWS Metrics Insights는 수백만 개의 운영 메트릭에서 추세와 패턴을 실시간으로 식별할 수 있게 해 주는 빠르고 유연한 SQL 기반 쿼리 엔진입니다.

AWS CloudWatch 플러그인에서 Metrics Insights를 사용할 수 있습니다. 이 새로운 기능은 Metric Query 유형을 선택하기만 하면 사용할 수 있습니다. Metric Query 유형에는 Builder 모드와 Code 편집기 모드라는 두 가지 모드가 있습니다.

아래 예제는 새로운 Metrics Insight 기능을 사용하여 평균 CPU 사용률이 가장 높은 상위 5개 인스턴스를 최댓값 기준 내림차순으로 보는 방법을 보여 줍니다. 코드 편집기에는 쿼리를 작성하는 내내 제안을 제공하는 자동 완성 지원이 내장되어 있습니다.

[그림: Grafana Alerting](https://grafana.com/static/img/docs/cloudwatch/cloudwatch-code-editor-autocomplete-8.3.0.gif)

## Grafana Enterprise

### 기록된 쿼리

기록된 쿼리는 “특정 시점” 데이터를 시계열로 바꿉니다.

기록된 쿼리를 사용하면 시계열이 아닌 특정 쿼리의 결과를 Enterprise 백엔드로 내보내 시간에 따라 데이터를 저장하고, 고객이 자체 시계열을 구성할 수 있습니다.

이 새로운 기능은 플러그인을 사용하는 Enterprise 고객에게 특히 유용합니다. ServiceNow와 Jira 같은 많은 새로운 플러그인이 시계열을 반환하지 않아 고객이 시간에 따른 과거 데이터를 그래프로 그릴 수 없었기 때문입니다. 기록된 쿼리를 사용하면 이제 가능합니다! 자세한 내용은

### 새로운 역할 선택기로 사용자에게 역할 기반 권한 직접 할당하기(베타)

때로는 Viewer, Editor, Admin 역할이 특정 사용자가 Grafana에서 해야 하는 일에 맞지 않습니다. 이제 사용자에게 역할 기반 역할을 직접 할당하여 보고서를 만들고, Explore 모드를 사용하고, 데이터 소스를 만들고, Grafana에서 다른 특정 작업을 수행하게 할 수 있습니다. 역할 선택기는 Grafana Admin 사용자 관리 페이지에서 접근할 수 있습니다.

[그림: Grafana Enterprise 역할 선택기](https://grafana.com/static/img/docs/enterprise/enterprise_role_picker_8_3.png)

### 조직과 라이선스에 역할 기반 접근 제어 사용하기(베타)

사용자가 수행할 수 있는 작업을 지정하는 데 도움이 되도록 역할 기반 접근 제어에 새로운 권한을 추가했습니다. 이제 사용자, 데이터 소스, 보고서 및 기타 리소스 외에도 Grafana의 조직과 라이선스 기능을 관리하는 권한을 할당할 수 있습니다. 역할 기반 접근 제어는 아직 베타이며, Grafana의 모든 엔드포인트를 다룰 때까지 새로운 권한을 계속 추가할 예정입니다. 역할 기반 접근 제어로 허용할 수 있는 작업의 전체 목록은 [레퍼런스](../administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

### 키 관리 서비스에서 암호화 키 가져오기

Grafana의 데이터베이스에는 데이터 소스를 쿼리하고, 경보 알림을 보내고, Grafana 안에서 다른 기능을 수행하는 데 사용하는 자격 증명 같은 시크릿이 들어 있습니다. 이러한 시크릿은 키를 사용하여 암호화되며, 키는 보통 Grafana의 구성 파일에 저장됩니다. 이제 Amazon KMS, Azure Key Vault 또는 Hashicorp Vault에서 암호화 키를 가져올 수 있습니다. 이를 통해 Grafana 암호화 키를 중앙에서 관리하고 키가 유출될 가능성을 줄일 수 있습니다.

이를 지원하기 위해 봉투 암호화를 사용하도록 Grafana Enterprise를 업그레이드했습니다. 봉투 암호화는 암호화 과정에 간접 계층을 추가하여 KMS 통합을 보완합니다. 모든 시크릿을 하나의 키로 암호화하는 대신, Grafana는 데이터 암호화 키(DEK)라고 하는 키 집합을 사용하여 시크릿을 암호화합니다. 이 데이터 암호화 키 자체는 하나의 키 암호화 키(KEK)로 암호화됩니다. 봉투 암호화를 사용하면 KEK를 KMS에 저장하면서도 Grafana 데이터베이스에 저장된 DEK를 사용하여 데이터를 빠르게 암호화하고 복호화할 수 있습니다.

### 권한과 관계없이 모든 사용자에게 같은 비용 지불하기

라이선스가 일정 수의 Viewer와 Editor 또는 Admin만 허용하기 때문에 사용자 권한을 관리하느라 지치셨나요? 저희도 그랬습니다. Grafana Enterprise에서 모든 사용자의 비용이 같고 같은 라이선스 버킷에 속하는 통합 사용자 요금제에 대한 지원을 추가했습니다. 이는 특정 라이선스 옵션이며 계약에서 업데이트해야 합니다. 자세히 알아보려면 [라이선스 문서](../administration/enterprise-licensing/index.md)를 참고하세요. 통합 사용자 요금제로 전환하려면 Grafana Labs 계정 팀에 문의하세요.

[그림: Grafana Enterprise 사용자 요금제](https://grafana.com/static/img/docs/enterprise/enterprise_users_8_3.png)

### 리소스 캐싱으로 대시보드를 더 빠르게 작성하기

쿼리 편집기가 더 빨라졌습니다. [쿼리 캐싱](../administration/data-source-management/index.md)은 데이터 소스에 수행되는 반복적인 쿼리 수를 줄여 쿼리 성능을 높이고 때로는 비용도 줄여 줍니다. 리소스 캐싱은 같은 일을 하지만 AppDynamics 편집기의 애플리케이션 목록, Datadog의 메트릭 목록, 템플릿 변수 드롭다운의 값 목록을 가져오는 것과 같은 리소스 호출이 대상입니다. 이를 통해 Grafana에서 쿼리를 작성하는 모든 사용자가 더 빠른 환경을 누릴 수 있습니다.

### 경보를 비롯한 더 많은 서비스의 감사 로그 검토하기

[감사 로그](../setup-grafana/configure-security/audit-grafana.md)는 사용자가 Grafana에서 수행하는 작업의 기록으로, 보안 사고가 발생했을 때 조사하거나 Grafana 사용 현황을 더 잘 이해하는 데 활용할 수 있습니다. 플러그인, 데이터 소스, 라이브러리 요소, Grafana의 새로운 경보 서비스에 수행되는 새로운 작업에 대한 감사 로그를 추가했습니다. 이를 통해 사용자가 Grafana Enterprise의 어느 곳에서든 변경하면 그 기록이 남습니다. 자세한 내용은 [감사 문서](../setup-grafana/configure-security/audit-grafana.md)를 참고하세요.
