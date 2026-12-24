<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/grafana-fundamentals/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 기본 사항

## 소개

이 튜토리얼에서는 Grafana를 사용하여 애플리케이션의 모니터링 솔루션을 설정하는 방법과 다음을 배웁니다.

- 메트릭과 로그 탐색하기
- 대시보드 만들기
- 대시보드에 어노테이션 추가하기
- 경보 규칙 설정하기

또는 Grafana를 시작하는 데 도움이 되는 기본 개념을 설명하는 Grafana for Beginners 시리즈를 시청할 수도 있습니다.

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden">
<iframe src="https://www.youtube.com/embed/videoseries?si=ueLa_QEXz20IWnGt&amp;list=PLDGkOdUX1Ujo27m6qiTPPCpFHVfyKq9jT" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen>
</iframe>
</div>

### 사전 요구 사항

- [Docker](https://docs.docker.com/install/)
- [Docker Compose](https://docs.docker.com/compose/)(macOS 및 Windows용 Docker for Desktop에 포함됨)
- [Git](https://git-scm.com/)

!!! tip

    또는 대화형 학습 환경에서 이 예제를 사용해 볼 수 있습니다. [Grafana 기본 사항](https://killercoda.com/grafana-labs/course/grafana/grafana-fundamentals).

    모든 종속성이 이미 설치된 완전히 구성된 환경입니다.

    [그림: 대화형](https://grafana.com/media/docs/grafana/full-stack-ile.png)

    [Grafana Killercoda 저장소](https://github.com/grafana/killercoda)에서 피드백을 제공하고, 버그를 보고하고, 이슈를 제기하세요.

## 샘플 애플리케이션 설정하기

이 튜토리얼에서는 샘플 애플리케이션을 사용하여 Grafana의 일부 기능을 보여 줍니다. 이 튜토리얼의 실습을 완료하려면 로컬 컴퓨터에 파일을 다운로드해야 합니다.

이 단계에서는 샘플 애플리케이션과 [Loki](https://grafana.com/oss/loki/) 같은 지원 서비스를 설정합니다.

> **참고:** 널리 사용되는 시계열 데이터베이스(TSDB)인 [Prometheus](https://prometheus.io/)는 이 튜토리얼의 일부로 이미 데이터 소스로 설정되어 있습니다.

1. [github.com/grafana/tutorial-environment](https://github.com/grafana/tutorial-environment) 저장소를 복제합니다.

    ```bash
    git clone https://github.com/grafana/tutorial-environment.git
    ```

1. 이 저장소를 복제한 디렉터리로 이동합니다.

    ```bash
    cd tutorial-environment
    ```

1. Docker가 실행 중인지 확인합니다.

    ```bash
    docker ps
    ```

    오류가 없으면 실행 중인 것입니다. 오류가 발생하면 Docker를 시작한 다음 명령을 다시 실행하세요.

1. 샘플 애플리케이션을 시작합니다.

    ```bash
    docker-compose up -d
    ```

    `docker-compose up -d`를 처음 실행하면 Docker가 튜토리얼에 필요한 모든 리소스를 다운로드합니다. 인터넷 연결 상태에 따라 몇 분 정도 걸릴 수 있습니다.

    > **참고:** 시스템에서 이미 Grafana, Loki 또는 Prometheus가 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려고 하므로 오류가 표시될 수 있습니다. 서비스를 중지한 다음 명령을 다시 실행하세요.

1. 모든 서비스가 실행 중인지 확인합니다.

    ```bash
    docker-compose ps
    ```

    **State** 열에 모든 서비스가 `Up`으로 표시되어야 합니다.

1. [http://localhost:8081](http://localhost:8081)에서 샘플 애플리케이션으로 이동합니다.

### Grafana News

샘플 애플리케이션인 Grafana News에서는 링크를 게시하고 마음에 드는 링크에 투표할 수 있습니다.

링크를 추가하려면 다음과 같이 합니다.

1. **Title**에 **Example**을 입력합니다.
1. **URL**에 **https://example.com** 주소를 입력합니다.
1. **Submit**을 클릭하여 링크를 추가합니다.

    링크가 Grafana News 제목 아래의 목록에 나타납니다.

링크에 투표하려면 링크 이름 옆에 있는 삼각형 아이콘을 클릭합니다.

## Grafana 열기

Grafana는 시스템의 상태를 시각화하고 탐색할 수 있는 모니터링 및 관측 가능성을 위한 오픈 소스 플랫폼입니다.

1. 새 탭을 엽니다.
1. [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. [http://localhost:3000](http://localhost:3000)으로 이동합니다.

!!! note

    이 데모에는 로그인 페이지나 자격 증명이 필요하지 않습니다. 그러나 Grafana를 로컬에 설치하기로 선택했다면 로그인하고 자격 증명을 입력해야 합니다. 이 경우 기본 사용자 이름과 비밀번호는 `admin`입니다.

> 이 데모에는 로그인 페이지나 자격 증명이 필요하지 않습니다. 그러나 Grafana를 로컬에 설치하기로 선택했다면 로그인하고 자격 증명을 입력해야 합니다. 이 경우 기본 사용자 이름과 비밀번호는 `admin`입니다.

가장 먼저 보이는 것은 시작하는 데 도움이 되는 Home 대시보드입니다.

왼쪽 위 모서리에서 메뉴 아이콘을 볼 수 있습니다. 클릭하면 Grafana를 탐색하는 주 메뉴인 *사이드바*가 열립니다.

## 메트릭 탐색하기

Grafana Explore는 문제 해결과 데이터 탐색을 위한 워크플로입니다. 이 단계에서는 Explore를 사용하여 샘플 애플리케이션이 노출하는 메트릭을 이해하기 위한 애드혹 쿼리를 만듭니다. 구체적으로는 샘플 애플리케이션이 받은 요청을 탐색합니다.

> 애드혹 쿼리는 데이터를 탐색할 목적으로 대화형으로 만드는 쿼리입니다. 애드혹 쿼리 다음에는 보통 더 구체적인 다른 쿼리가 이어집니다.

1. 메뉴 아이콘을 클릭하고 사이드바에서 **Explore**를 클릭합니다. 왼쪽 위에 사용할 수 있는 데이터 소스 목록의 드롭다운 메뉴가 있습니다. Prometheus 데이터 소스가 이미 선택되어 있어야 합니다. 그렇지 않으면 Prometheus를 선택하세요.
1. 쿼리 패널의 오른쪽 위 모서리에 있는 **Builder/Code** 토글을 확인하여 코드 모드인지 확인합니다.
1. 쿼리 편집기의 *Enter a PromQL query…*라고 표시된 곳에 `tns_request_duration_seconds_count`를 입력한 다음 Shift + Enter를 누릅니다.
    그래프가 나타납니다.
1. 오른쪽 위 모서리에서 **Run Query** 버튼의 드롭다운 화살표를 클릭한 다음 **5s**를 선택합니다. Grafana가 쿼리를 실행하고 5초마다 그래프를 업데이트합니다.

    방금 첫 번째 *PromQL* 쿼리를 만들었습니다! [PromQL](https://prometheus.io/docs/prometheus/latest/querying/basics/)은 Prometheus에 저장된 시계열 데이터를 선택하고 집계할 수 있는 강력한 쿼리 언어입니다.

    `tns_request_duration_seconds_count`는 값이 증가하기만 하는 메트릭 유형인 *카운터*입니다. 카운터는 실제 값을 시각화하는 대신 값이 얼마나 빨리 증가하는지를 나타내는 *변화율*을 계산하는 데 사용할 수 있습니다.

1. 쿼리에 [`rate`](https://prometheus.io/docs/prometheus/latest/querying/functions/#rate) 함수를 추가하여 초당 요청 비율을 시각화합니다. 쿼리 편집기에 다음을 입력한 다음 Shift + Enter를 누릅니다.

    ```
    rate(tns_request_duration_seconds_count[5m])
    ```

    그래프 바로 아래에는 각 시계열이 색상이 있는 아이콘과 함께 나열된 영역이 있습니다. 이 영역을 *범례*라고 합니다.

    PromQL에서는 [`sum`](https://prometheus.io/docs/prometheus/latest/querying/operators/#aggregation-operators) 집계 연산자를 사용하여 레이블별로 시계열을 그룹화할 수 있습니다.

1. 쿼리에 `sum` 집계 연산자를 추가하여 라우트별로 시계열을 그룹화합니다.

    ```
    sum(rate(tns_request_duration_seconds_count[5m])) by(route)
    ```

1. [샘플 애플리케이션](http://localhost:8081)으로 돌아가 새 링크를 추가하거나, 투표하거나, 브라우저를 새로 고쳐 트래픽을 생성합니다.

1. Grafana로 돌아와 오른쪽 위 모서리에서 *시간 선택기*를 클릭하고 **Last 5 minutes**를 선택합니다. 최근 몇 분을 확대하면 새 데이터를 받는 시점을 더 쉽게 볼 수 있습니다.

사용 사례에 따라 다른 레이블로 그룹화할 수도 있습니다. 쿼리의 `by(route)` 부분을 `by(status_code)`로 변경하여 `status_code` 같은 다른 레이블로 그룹화해 보세요.

## 로깅 데이터 소스 추가하기

Grafana는 [Loki](https://grafana.com/oss/loki/) 같은 로그 데이터 소스를 지원합니다. 메트릭과 마찬가지로 먼저 데이터 소스를 Grafana에 추가해야 합니다.

1. 메뉴 아이콘을 클릭하고 사이드바에서 **Connections**를 클릭한 다음 **Data sources**를 클릭합니다.
1. **+ Add new data source**를 클릭합니다.
1. 데이터 소스 목록에서 **Loki**를 클릭합니다.
1. URL 상자에 `http://loki:3100`을 입력합니다
1. 페이지 아래쪽으로 스크롤하고 **Save & Test**를 클릭하여 변경 사항을 저장합니다.

"Data source successfully connected."라는 메시지가 표시되어야 합니다. 이제 Loki를 Grafana에서 데이터 소스로 사용할 수 있습니다.

## 로그 탐색하기

Grafana Explore에서는 메트릭에 대한 애드혹 쿼리를 만들 수 있을 뿐만 아니라 로그도 탐색할 수 있습니다.

1. 메뉴 아이콘을 클릭하고 사이드바에서 **Explore**를 클릭합니다.
1. 위쪽의 데이터 소스 목록에서 **Loki** 데이터 소스를 선택합니다.
1. 쿼리 패널의 오른쪽 위 모서리에 있는 **Builder/Code** 토글을 확인하여 코드 모드인지 확인합니다.
1. 쿼리 편집기에 다음을 입력한 다음 Shift + Enter를 누릅니다.

    ```
    {filename="/var/log/tns-app.log"}
    ```

1. Grafana가 샘플 애플리케이션의 로그 파일에 있는 모든 로그를 표시합니다. 그래프에서 각 막대의 높이는 해당 시간에 생성된 로그 수를 나타냅니다.

1. 그래프의 막대를 가로질러 클릭하고 드래그하여 시간을 기준으로 로그를 필터링합니다.

Loki에서는 레이블뿐만 아니라 특정 발생 항목을 기준으로도 로그를 필터링할 수 있습니다.

오류를 생성하고 Explore로 분석해 보겠습니다.

1. [샘플 애플리케이션](http://localhost:8081)에서 URL 없이 새 링크를 게시하여 브라우저에 `empty url`이라는 오류를 생성합니다.
1. Grafana로 돌아가 다음 쿼리를 입력하여 부분 문자열을 기준으로 로그 줄을 필터링합니다.

    ```
    {filename="/var/log/tns-app.log"} |= "error"
    ```

1. `level=error msg="empty url"`이라고 표시된 로그 줄을 클릭하여 오류에 대한 자세한 정보를 확인합니다.

    > **참고:** Live 모드에서는 로그를 클릭해도 오류에 대한 자세한 정보가 표시되지 않습니다. 대신 라이브 스트림을 중지하고 종료한 다음 해당 로그 줄을 클릭하세요.

로그는 무엇이 잘못되었는지 이해하는 데 도움이 됩니다. 이 튜토리얼의 뒷부분에서는 오류의 컨텍스트를 더 잘 이해하기 위해 로그를 Prometheus의 메트릭과 연관시키는 방법을 살펴봅니다.

## 대시보드 만들기

*대시보드*는 데이터를 한눈에 볼 수 있는 뷰를 제공하고 다양한 시각화를 통해 메트릭을 추적할 수 있게 해 줍니다.

대시보드는 *패널*로 구성되며, 각 패널은 대시보드로 전달하려는 이야기의 한 부분을 나타냅니다.

모든 패널은 *쿼리*와 *시각화*로 구성됩니다. 쿼리는 *어떤* 데이터를 표시할지 정의하고, 시각화는 데이터를 *어떻게* 표시할지 정의합니다.

1. 메뉴 아이콘을 클릭하고 사이드바에서 **Dashboards**를 클릭합니다.
1. **Dashboards** 페이지에서 오른쪽 위 모서리의 **New**를 클릭하고 드롭다운에서 **New Dashboard**를 선택합니다.
1. **+ Add visualization**을 클릭합니다.
1. 열리는 모달에서 방금 추가한 Prometheus 데이터 소스를 선택합니다.
1. 그래프 아래의 **Query** 탭에 앞에서 사용한 쿼리를 입력한 다음 Shift + Enter를 누릅니다.

    ```
    sum(rate(tns_request_duration_seconds_count[5m])) by(route)
    ```

1. 오른쪽 패널 편집기의 **Panel options**에서 패널 제목을 "Traffic"으로 변경합니다.
1. 오른쪽 위 모서리의 **Apply**를 클릭하여 패널을 저장하고 대시보드 뷰로 돌아갑니다.
1. 대시보드 위쪽의 **Save dashboard**(디스크) 아이콘을 클릭하여 대시보드를 저장합니다.
1. **Dashboard name** 필드에 이름을 입력한 다음 **Save**를 클릭합니다.

    이제 대시보드에 패널이 추가되어 있어야 합니다.

    [그림: Grafana 대시보드의 패널](https://grafana.com/media/tutorials/grafana-fundamentals-dashboard.png)

## 이벤트에 어노테이션 추가하기

문제가 생기면 장애가 발생한 컨텍스트를 이해하는 것이 도움이 되는 경우가 많습니다. 마지막 배포 시간, 시스템 변경, 데이터베이스 마이그레이션은 중단의 원인이 무엇일지에 대한 통찰을 제공할 수 있습니다. 어노테이션을 사용하면 이러한 이벤트를 그래프에 직접 나타낼 수 있습니다.

튜토리얼의 다음 부분에서는 어노테이션을 추가할 만한 몇 가지 일반적인 사용 사례를 시뮬레이션합니다.

1. 수동으로 어노테이션을 추가하려면 그래프 선의 아무 곳이나 클릭하여 데이터 도구 설명을 연 다음 **Add annotation**을 클릭합니다.
    `Ctrl` 또는 `Command`를 누른 채 그래프의 아무 곳이나 클릭하여 **Add annotation** 대화 상자를 열 수도 있습니다.
    참고: 먼저 대시보드를 저장해야 할 수 있습니다.
1. **Description**에 **Migrated user database**를 입력합니다.
1. **Save**를 클릭합니다.

    Grafana가 그래프에 어노테이션을 추가합니다. 어노테이션의 밑부분에 마우스를 올리면 텍스트를 읽을 수 있습니다.

Grafana에서는 *영역 어노테이션*으로 시간 간격에 어노테이션을 추가할 수도 있습니다.

영역 어노테이션을 추가합니다.

1. Ctrl(macOS에서는 Cmd)을 누른 상태에서 그래프를 가로질러 클릭하고 드래그하여 영역을 선택합니다.
1. **Description**에 **Performed load tests**를 입력합니다.
1. **Tags**에 **testing**을 입력합니다.
1. **Save**를 클릭합니다.

### 어노테이션을 사용하여 로그와 메트릭 연관시키기

이런 단일 이벤트에는 대시보드에 수동으로 어노테이션을 추가해도 괜찮습니다. 새 릴리스 배포처럼 정기적으로 발생하는 이벤트의 경우 Grafana는 데이터 소스에서 어노테이션을 쿼리하는 것을 지원합니다. 앞서 추가한 Loki 데이터 소스를 사용하여 어노테이션을 만들어 보겠습니다.

1. 대시보드 위쪽에서 **Dashboard settings**(톱니바퀴) 아이콘을 클릭합니다.
1. **Annotations**로 이동하여 **Add annotation query**를 클릭합니다.
1. **Name**에 **Errors**를 입력합니다.
1. **Data source**에서 **Loki**를 선택합니다.
1. **Query**에 다음 쿼리를 입력합니다.

    ```
    {filename="/var/log/tns-app.log"} |= "error"
    ```

1. **Apply**를 클릭합니다. Grafana가 새 어노테이션이 있는 Annotations 목록을 표시합니다.
1. 대시보드 이름을 클릭하여 대시보드로 돌아갑니다.
1. 이제 대시보드 위쪽에 새로 만든 어노테이션 쿼리의 결과를 표시하는 토글이 있습니다. 아직 활성화되지 않았다면 누르세요.
1. **Save dashboard**(디스크) 아이콘을 클릭하여 변경 사항을 저장합니다.
1. 변경 사항을 테스트하려면 [샘플 애플리케이션](http://localhost:8081)으로 돌아가 URL 없이 새 링크를 게시하여 브라우저에 `empty url`이라는 오류를 생성합니다.

이제 쿼리가 반환한 로그 줄이 그래프에 어노테이션으로 표시됩니다.

[그림: Loki의 로그 쿼리가 어노테이션으로 표시된 Grafana 대시보드의 패널](https://grafana.com/media/tutorials/annotations-grafana-dashboard.png)

*Loki의 로그 쿼리를 어노테이션으로 표시*

여러 데이터 소스의 데이터를 하나의 그래프에 결합할 수 있으므로 Prometheus와 Loki 모두의 정보를 연관시킬 수 있습니다.

어노테이션은 경보 규칙과 함께 사용해도 매우 효과적입니다. 다음의 마지막 섹션에서는 `grafana.news` 앱에 대한 경보 규칙을 설정한 다음 이를 트리거합니다. 이를 통해 새로운 경보 플랫폼을 간단히 소개합니다.

## Grafana 관리형 경보 규칙 만들기

경보 규칙을 사용하면 시스템에 문제가 발생한 직후에 문제를 식별할 수 있습니다. 시스템의 의도하지 않은 변경을 빠르게 식별하면 서비스 중단을 최소화할 수 있습니다.

Grafana의 새로운 경보 플랫폼은 Grafana 8에서 처음 선보였습니다. 1년 후 Grafana 9에서 기본 경보 방식이 되었습니다. 이 단계에서는 Grafana 관리형 경보 규칙을 만듭니다. 그런 다음 새 경보 규칙을 트리거하고 더미 엔드포인트로 테스트 메시지를 보냅니다.

가장 기본적인 경보 규칙은 두 부분으로 구성됩니다.

1. *수신 지점* - 수신 지점은 Grafana가 경보 인스턴스를 전달하는 방법을 정의합니다. *경보 규칙*의 조건이 충족되면 Grafana는 해당 경보 규칙에 설정된 수신 지점, 즉 채널에 알립니다.

    !!! note

        [경보 인스턴스](../../alerting/fundamentals/index.md#alert-instances)는 특정 라우트의 요청 비율이 갑자기 증가하는 경우처럼 경보 규칙에 정의된 조건과 일치하는 특정한 발생 항목입니다.

    > [경보 인스턴스](../../alerting/fundamentals/index.md#alert-instances)는 특정 라우트의 요청 비율이 갑자기 증가하는 경우처럼 경보 규칙에 정의된 조건과 일치하는 특정한 발생 항목입니다.

    널리 사용되는 채널은 다음과 같습니다.

    - [Email](../../alerting/configure-notifications/manage-contact-points/integrations/configure-email.md)
    - [Webhooks](../../alerting/configure-notifications/manage-contact-points/integrations/webhook-notifier.md)
    - [Telegram](../../alerting/configure-notifications/manage-contact-points/integrations/configure-telegram.md)
    - [Slack](../../alerting/configure-notifications/manage-contact-points/integrations/configure-slack.md)
    - [PagerDuty](../../alerting/configure-notifications/manage-contact-points/integrations/pager-duty.md)

1. *경보 규칙* - 경보 규칙은 Grafana가 정기적으로 평가하는 하나 이상의 *조건*을 정의합니다. 이러한 평가가 규칙의 기준을 충족하면 경보 규칙이 트리거됩니다.

먼저 webhook 수신 지점을 설정해 보겠습니다. 사용할 수 있는 엔드포인트가 준비되면 경보 규칙을 작성하고 알림을 트리거합니다.

### Grafana 관리형 경보 규칙의 수신 지점 만들기

이 단계에서는 새 수신 지점을 설정합니다. 이 수신 지점은 *webhooks* 채널을 사용합니다. 이를 작동시키려면 webhook 채널이 경보 알림을 받을 엔드포인트도 필요합니다. [Webhook.site](https://webhook.site/)를 사용하여 테스트 엔드포인트를 빠르게 설정할 수 있습니다. 이렇게 하면 경보 관리자가 실제로 어딘가로 알림을 보내고 있는지 확인할 수 있습니다.

1. [Webhook.site](https://webhook.site/)로 이동합니다.
1. Your unique URL을 복사합니다.

이제 웹훅 엔드포인트가 첫 번째 요청을 기다리고 있습니다.

다음으로 webhook 엔드포인트로 알림을 보내도록 Grafana의 Alerting UI에서 수신 지점을 설정해 보겠습니다.

1. Grafana로 돌아갑니다. Grafana의 사이드바에서 **Alerting**(종) 아이콘 위에 커서를 올린 다음 **Manage Contact points**를 클릭합니다.
1. **+ Add contact point**를 클릭합니다.
1. **Name**에 **Webhook**을 입력합니다.
1. **Integration**에서 **Webhook**을 선택합니다.
1. **URL**에 웹훅 엔드포인트의 주소를 붙여 넣습니다.

1. **Test**를 클릭한 다음 **Send test notification**을 클릭하여 webhook 엔드포인트로 테스트 경보 알림을 보냅니다.
1. 앞서 만든 webhook 엔드포인트로 다시 이동합니다. 이제 왼쪽에 `POST /` 항목이 있습니다. 이를 클릭하여 Grafana가 보낸 정보를 확인합니다.
1. Grafana로 돌아가 **Save contact point**를 클릭합니다.

이제 더미 webhook 엔드포인트를 만들고 Grafana에 새 Alerting 수신 지점을 만들었습니다. 이제 경보 규칙을 만들어 이 새 채널에 연결할 수 있습니다.

### Grafana에 경보 규칙 추가하기

이제 Grafana가 알리는 방법을 알고 있으므로 경보 규칙을 설정할 차례입니다.

1. Grafana의 사이드바에서 **Alerting**(종) 아이콘 위에 커서를 올린 다음 **Alert rules**를 클릭합니다.

    이 튜토리얼에서는 Grafana 관리형 경보 규칙 생성의 고급 옵션을 사용합니다. 고급 옵션을 사용하면 쿼리, 표현식(데이터를 조작하는 데 사용), 경보가 트리거되기 위해 충족해야 하는 조건(기본 조건은 임계값)을 정의할 수 있습니다.

1. **+ New alert rule**을 클릭합니다.
1. **Section 1**에서 규칙 이름을 `fundamentals-test`로 지정합니다.
1. **Section 2**에서 **Advanced options** 버튼을 켭니다.
1. **query A** 상자를 찾아 Prometheus 데이터 소스를 선택합니다.
1. 앞의 패널에서 사용한 것과 동일한 Prometheus 쿼리를 입력합니다.

    ```
    sum(rate(tns_request_duration_seconds_count[5m])) by(route)
    ```

1. 표현식 **B**와 **C**는 그대로 둡니다. 이러한 표현식(각각 Reduce와 Threshold)은 새 규칙을 만들 때 기본적으로 포함됩니다. 임계값으로 `0.2`를 입력합니다. 쿼리와 조건에 대한 자세한 내용은 [여기](../../alerting/fundamentals/alert-rules/queries-conditions.md#expression-queries)에서 읽을 수 있습니다.
1. 섹션 #2의 아래쪽으로 스크롤하고 **Preview** 버튼을 클릭합니다. 반환된 데이터가 표시되어야 합니다.
1. **Section 3**의 Folder에서 `New folder`를 클릭하고 폴더 이름을 입력하여 새 폴더를 만듭니다. 이 폴더에 경보 규칙이 들어 있습니다. 예: `fundamentals`. 그런 다음 `create`를 클릭합니다.
1. Evaluation group에서 위의 단계를 반복하여 새 그룹을 만듭니다. 이름도 `fundamentals`로 지정합니다.
1. Evaluation interval(경보 규칙이 평가되는 빈도)을 선택합니다. 예를 들어 `10s`(10초)마다입니다.
1. 대기 기간을 설정합니다. 이는 경보 인스턴스가 Firing 상태로 들어가고 알림이 전송될 때까지 조건이 충족되어야 하는 시간입니다. `0s`를 입력합니다. 이 튜토리얼의 목적에 맞게 평가 간격은 의도적으로 짧습니다. 이렇게 하면 테스트하기가 더 쉽습니다. 이 설정은 Grafana가 알림을 보내기 전에 경보 인스턴스가 지정된 시간 동안 발생할 때까지 기다리게 합니다.
1. **Section 4**에서 **Contact point**로 **Webhook**을 선택합니다.
1. 페이지 위쪽의 **Save rule and exit**를 클릭합니다.

### Grafana 관리형 경보 규칙 트리거하기

이제 경보 규칙과 수신 지점을 설정했습니다. 샘플 애플리케이션에 트래픽을 생성하여 Grafana 관리형 경보 규칙을 트리거할 수 있는지 확인해 보겠습니다.

1. [localhost:8081](http://localhost:8081)로 이동합니다.
1. 새 제목과 URL을 추가하거나, 투표 버튼을 반복해서 클릭하거나, 페이지를 새로 고쳐 트래픽 급증을 생성합니다.

`sum(rate(tns_request_duration_seconds_count[5m])) by(route)` 쿼리가 `0.2`보다 큰 값을 반환하면 Grafana가 경보 규칙을 트리거합니다. 앞서 만든 webhook 엔드포인트로 이동하여 세부 정보와 메타데이터가 포함된 전송된 Grafana 경보 알림을 찾으세요.

!!! note

    Grafana가 애플리케이션에서 메트릭을 가져올 때 자주 접근하는 `/metrics` 엔드포인트로 인해 경보 규칙이 트리거될 수 있습니다. 이런 경우 테스트를 위해 **Section 2**의 **Threshold** 값을 높일 수 있습니다.

> Grafana가 애플리케이션에서 메트릭을 가져올 때 자주 접근하는 `/metrics` 엔드포인트로 인해 경보 규칙이 트리거될 수 있습니다. 이런 경우 테스트를 위해 **Section 2**의 **Threshold** 값을 높일 수 있습니다.

### 대시보드에 Grafana 관리형 경보 규칙 표시하기

대부분의 경우 Grafana 경보 인스턴스를 대시보드에 어노테이션으로 표시하는 것도 유용합니다. 대시보드에 경보를 표시하는 방법은 아래 동영상 튜토리얼을 확인하세요.

[동영상](https://www.youtube.com/watch?v=ClLp-iSoaSY)

이를 설정하는 방법을 살펴보겠습니다.

1. Grafana의 사이드바에서 **Alerting**(종) 아이콘 위에 커서를 올린 다음 **Alert rules**를 클릭합니다.
1. `fundamentals > fundamentals` 폴더를 펼쳐 만든 경보 규칙을 봅니다.
1. **Edit** 아이콘을 클릭하고 **Section 5**까지 아래로 스크롤합니다.
1. **Link dashboard and panel** 버튼을 클릭하고 경보 인스턴스를 어노테이션으로 추가할 대시보드와 패널을 선택합니다.
1. **Confirm**과 **Save rule and exit**를 클릭하여 모든 변경 사항을 저장합니다.
1. Grafana의 사이드바에서 **Dashboards**를 클릭하고 만든 대시보드를 선택하여 대시보드로 이동합니다.
1. 변경 사항을 테스트하려면 [Grafana 관리형 경보 규칙 트리거하기](#trigger-a-grafana-managed-alert)에 나열된 단계를 따릅니다.

    이제 패널 이름 옆에 경보 규칙이 트리거되었음을 나타내는 깨진 빨간색 하트 아이콘이 표시되어야 합니다. 수직 빨간색 선으로 표현된 경보 인스턴스의 어노테이션도 표시됩니다.

    [그림: 경보와 어노테이션이 설정된 Grafana 대시보드의 패널](https://grafana.com/media/tutorials/grafana-alert-on-dashboard.png)

    *대시보드에 Grafana 관리형 경보 규칙 표시*

!!! tip

    [Grafana 경보 시작하기 - 2부](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스와 알림 라우팅을 살펴보며 기술을 발전시킬 수 있습니다.

> [Grafana 경보 시작하기 - 2부](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스와 알림 라우팅을 살펴보며 기술을 발전시킬 수 있습니다.

## 요약

이 튜토리얼에서는 Grafana의 기본 기능을 배웠습니다. 이를 위해 로컬 컴퓨터에서 여러 Docker 컨테이너를 실행했습니다. 이 로컬 튜토리얼 환경을 정리할 준비가 되면 다음 명령을 실행하세요.

```
docker-compose down -v
```

이 튜토리얼에서는 Grafana의 기본 기능을 배웠습니다.

### 더 알아보기

Grafana의 LGTM 스택에 대한 학습을 계속하려면 아래 링크를 확인하세요.

- [Prometheus](../../datasources/prometheus/index.md)
- [Loki](../../datasources/loki/index.md)
- [Explore](../../visualizations/explore/index.md)
- [경보 개요](../../alerting/index.md)
- [경보 규칙](../../alerting/alerting-rules/index.md)
- [수신 지점](../../alerting/fundamentals/notifications/contact-points.md)
