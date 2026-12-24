<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/getting-started/first-dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 첫 번째 대시보드 만들기

이 주제에서는 Grafana를 시작하고 내장 `Grafana` 데이터 소스를 사용하여 첫 번째 대시보드를 만드는 방법을 안내합니다. Grafana에 대해 더 알아보려면 [Grafana 소개](../../../introduction/index.md)를 참고하세요.

!!! note

    Grafana는 더 쉽고 빠르게 시작할 수 있도록 [Grafana Cloud 무료 계정](https://grafana.com/signup/cloud/connect-account?pg=gsdocs)도 제공합니다. Grafana를 설치하여 직접 호스팅하거나 무료 Grafana Cloud 계정을 만들 수 있습니다.

#### Grafana 설치하기

Grafana는 여러 운영 체제에 설치할 수 있습니다. 최소 하드웨어 및 소프트웨어 요구 사항 목록과 Grafana 설치 방법은 [Grafana 설치하기](../../../setup-grafana/installation/index.md)를 참고하세요.

#### Grafana에 로그인하기

Grafana에 처음 로그인하려면 다음과 같이 합니다.

1. 웹 브라우저를 열고 http://localhost:3000/ 으로 이동합니다.

    다른 포트를 설정하지 않은 경우 Grafana가 수신 대기하는 기본 HTTP 포트는 `3000`입니다.

1. 로그인 페이지에서 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.
1. **Sign in**을 클릭합니다.

    성공하면 비밀번호를 변경하라는 메시지가 표시됩니다.

1. 메시지에서 **OK**를 클릭하고 비밀번호를 변경합니다.

!!! note

    기본 관리자 비밀번호를 변경할 것을 강력히 권장합니다.

#### 대시보드 만들기

쿼리하는 방법을 아는 데이터 소스를 이미 설정했다면 대신 [대시보드 만들기](../../../visualizations/dashboards/build-dashboards/create-dashboard/index.md)를 참고하세요.

내장 `-- Grafana --` 데이터 소스를 사용하여 첫 번째 대시보드를 만들려면 다음과 같이 합니다.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **Dashboards** 페이지에서 **New**를 클릭하고 드롭다운 메뉴에서 **New dashboard**를 선택합니다.
1. **Add new element** 아이콘을 클릭합니다.
1. 대시보드 가운데에서 **+ Add visualization**을 클릭합니다.

    [그림: 새 대시보드](https://grafana.com/media/docs/grafana/dashboards/screenshot-empty-dashboard-v13.4.png)

1. 패널에서 **Configure visualization**을 클릭합니다.

    인스턴스의 기본 데이터 소스가 미리 선택된 상태로 **Edit panel** 뷰가 열립니다.

1. **Queries** 탭에서 **Data source** 드롭다운 목록을 클릭하고 `-- Grafana --`를 입력한 다음 해당 데이터 소스를 선택합니다.

    그러면 [쿼리](../../../visualizations/panels-visualizations/query-transform-data/index.md#add-a-query)가 설정되고 Random Walk 대시보드가 생성됩니다.

1. 패널 편집 창에서 **Time series** 시각화를 선택합니다.
1. **Refresh**를 클릭하여 데이터 소스를 쿼리합니다.
1. 패널 편집을 마치면 **Save**를 클릭합니다.

    변경 사항이 적용된 대시보드를 먼저 보려면 **Back**을 클릭할 수도 있습니다. 그런 다음 준비가 되면 **Save**를 클릭합니다.

1. 대시보드를 설명하는 제목을 추가하거나 [생성형 AI 기능](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 제목을 만들게 한 다음 **Save**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

축하합니다. 첫 번째 대시보드를 만들었으며 결과가 표시되고 있습니다.

#### 다음 단계

만든 대시보드로 계속 실험해 보고, [Explore 워크플로](../../../visualizations/explore/index.md)나 다른 시각화 기능을 사용해 보세요. 지원되는 데이터 소스 목록과 [데이터 소스를 추가](../../../datasources/index.md#add-a-data-source)하는 방법은 [데이터 소스](../../../datasources/index.md)를 참고하세요. 다음 주제도 도움이 될 것입니다.

- [패널과 시각화](../../../visualizations/panels-visualizations/index.md)
- [대시보드](../../../visualizations/dashboards/index.md)
- [키보드 단축키](../../../visualizations/dashboards/use-dashboards/index.md#keyboard-shortcuts)
- [플러그인](https://grafana.com/grafana/plugins?orderBy=weight&direction=asc)

##### 관리자

다음 주제는 Grafana 서버 관리자에게 유용합니다.

- [Grafana 설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)
- [인증](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/)
- [사용자 권한과 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/)
- [프로비저닝](../../../administration/provisioning/index.md)
- [Grafana CLI](https://grafana.com/docs/grafana/latest/administration/cli/)

## 자주 묻는 질문

### Grafana 대시보드를 만들기 전에 무엇이 필요한가요?

대시보드를 만들기 전에 Grafana 인스턴스에 대한 접근 권한이 필요하고, 대부분의 경우 시각화하려는 데이터가 담긴 데이터 소스가 필요합니다.
이 시작 안내서를 따라 하고 있다면 자체 데이터를 연결하기 전에 내장 Grafana 데이터 소스를 사용하여 대시보드 생성 워크플로를 익힐 수 있습니다.

### 대시보드를 만들기 전에 데이터 소스를 설정해야 하나요?

꼭 그렇지는 않습니다.
이 시작 안내서를 따라 하고 있다면 외부 데이터 소스를 연결하지 않고 내장 Grafana 데이터 소스를 사용하여 첫 번째 대시보드를 만들 수 있습니다.
프로덕션 대시보드에서는 보통 Prometheus, Loki, MySQL 또는 지원되는 다른 통합과 같은 지원되는 데이터 소스를 연결합니다.

### 대시보드를 저장한 후 편집할 수 있나요?

네.
대시보드는 시간이 지나면서 업데이트하도록 설계되었습니다.
대시보드를 저장한 후 필요할 때마다 편집 모드로 다시 열어 패널을 추가하거나 제거하고, 쿼리를 변경하고, 시각화 유형을 전환하고, 패널 설정을 업데이트하고, 대시보드 이름을 바꿀 수 있습니다.
