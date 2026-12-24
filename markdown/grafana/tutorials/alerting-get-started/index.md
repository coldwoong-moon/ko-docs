<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/alerting-get-started/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 시작하기 - 첫 번째 경보를 만들고 받기

이 튜토리얼에서는 단 몇 분 만에 첫 번째 경보를 설정하는 과정을 안내합니다. 실시간 데이터로 경보가 동작하고 경보 알림이 전송되는 것을 확인할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=YVhKNbQNNss)

이 튜토리얼에서는 다음을 수행합니다.

- 수신 지점을 만듭니다.
- 경보 규칙을 설정합니다.
- 공개 웹훅에서 발생 및 해결 경보 알림을 받습니다.

!!! tip

    1부를 완료한 뒤에는 [다차원 경보와 라우팅 방법](https://grafana.com/tutorials/alerting-get-started-pt2/)에서 고급이지만 필수적인 경보 주제를 살펴보는 것을 잊지 마세요.

> 1부를 완료한 뒤에는 [다차원 경보와 라우팅 방법](https://grafana.com/tutorials/alerting-get-started-pt2/)에서 고급이지만 필수적인 경보 주제를 살펴보는 것을 잊지 마세요.

## 시작하기 전에

이 튜토리얼을 따라 하는 방법은 여러 가지입니다.

- **Grafana Cloud**
    - Grafana Cloud 사용자는 아무것도 설치할 필요가 없습니다. [무료 계정을 만드세요](https://grafana.com/auth/sign-up/create-user).

    [수신 지점 만들기](#create-a-contact-point)로 계속 진행하세요.

- **대화형 학습 환경**
    - 또는 [대화형 학습 환경에서 이 예제를 사용해 볼](https://killercoda.com/grafana-labs/course/grafana/alerting-get-started/) 수 있습니다. 모든 종속성이 이미 설치되어 완전히 설정된 환경입니다.

- **Grafana OSS**
    - Grafana 스택을 로컬에서 실행하려면 다음 애플리케이션이 설치되어 있는지 확인하세요.

    - [Docker Compose](https://docs.docker.com/get-docker/)(macOS 및 Windows용 Docker for Desktop에 포함됨)
    - [Git](https://git-scm.com/)

### Grafana 스택 설정하기(OSS 사용자)

Grafana 스택을 사용한 데이터 관찰을 시연하기 위해 다음 파일을 다운로드하여 실행합니다.

1. [튜토리얼 환경 저장소](https://www.github.com/grafana/tutorial-environment)를 복제합니다.

    ```
    git clone https://github.com/grafana/tutorial-environment.git
    ```

1. 저장소를 복제한 디렉터리로 이동합니다.

    ```
    cd tutorial-environment
    ```

1. Grafana 스택을 실행합니다.

    ```
    docker compose up -d
    ```

    ```bash
    docker-compose up -d
    ```

    `docker compose up -d`를 처음 실행하면 Docker가 튜토리얼에 필요한 모든 리소스를 다운로드합니다. 인터넷 연결에 따라 몇 분이 걸릴 수 있습니다.

    !!! note

        시스템에서 이미 Grafana, Loki 또는 Prometheus를 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려 하므로 오류가 표시될 수 있습니다. 이 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

    참고:

    시스템에서 이미 Grafana, Loki 또는 Prometheus를 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려 하므로 오류가 표시될 수 있습니다. 이 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

## 수신 지점 만들기

Grafana는 오픈 소스 관측 가능성 도구일 뿐 아니라 자체 내장 경보 서비스도 갖추고 있습니다. 즉, 데이터에 관심 있는 이벤트가 있을 때마다 알림을 받을 수 있으며 시각화에서 이러한 이벤트를 그래프로 볼 수도 있습니다.

이 단계에서는 새 수신 지점을 설정합니다. 이 수신 지점은 [웹훅 통합](../../alerting/configure-notifications/manage-contact-points/integrations/webhook-notifier.md)을 사용합니다. 이 통합이 동작하려면 웹훅 통합이 경보를 받을 엔드포인트도 필요합니다. [Webhook.site](https://webhook.site/)를 사용하면 테스트 엔드포인트를 빠르게 설정할 수 있습니다. 이렇게 하면 경보가 실제로 어딘가로 알림을 보내고 있는지 확인할 수 있습니다.

1. 브라우저에서 Grafana Cloud 계정에 **로그인**합니다.

    OSS 사용자: 로그인하려면 Grafana가 실행 중인 [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. 다른 탭에서 [Webhook.site](https://webhook.site/)로 이동합니다.
1. Your unique URL을 복사합니다.

이제 웹훅 엔드포인트가 첫 번째 요청을 기다리고 있습니다.

다음으로 웹훅 엔드포인트로 알림을 보내도록 Grafana의 경보 UI에서 수신 지점을 설정해 보겠습니다.

1. Grafana로 돌아갑니다. Grafana의 사이드바에서 **Alerting**(종) 아이콘 위에 마우스를 올린 다음 **Contact points**를 클릭합니다.
1. **+ New contact point**를 클릭합니다.
1. **Name**에 **Webhook**을 입력합니다.
1. **Integration**에서 **Webhook**을 선택합니다.
1. **URL**에 웹훅 엔드포인트의 주소를 붙여 넣습니다.
1. **Test**를 클릭한 다음 **Send test notification**을 클릭하여 웹훅 엔드포인트로 테스트 경보를 보냅니다.
1. *Webhook.site*로 다시 이동합니다. 이제 왼쪽에 `POST /` 항목이 있습니다. 클릭하여 Grafana가 보낸 정보를 확인합니다.

    [그림: Webhook.site의 POST 항목](https://grafana.com/media/docs/alerting/alerting-webhook-detail.png)

1. Grafana로 돌아가 **Save contact point**를 클릭합니다.

더미 웹훅 엔드포인트를 만들고 Grafana에서 새 경보 수신 지점을 만들었습니다. 이제 경보 규칙을 만들어 이 새 통합에 연결할 수 있습니다.

## 경보 만들기

다음으로 경보 규칙이 트리거되고 해결될 때마다 알림을 받도록 Grafana 경보 안에 [경보 규칙](../../alerting/alerting-rules/create-grafana-managed-rule.md)을 설정합니다.

1. Grafana에서 **Alerts & IRM > Alerting > Alert rules**로 이동합니다. **+ New alert rule**을 클릭합니다.

1. 경보 규칙의 이름을 입력합니다. 경보 알림에 표시되므로 짧고 설명적으로 지정하세요. 예를 들면 **database-metrics**입니다.

### 쿼리와 경보 조건 정의하기

이 절에서는 Grafana 관리형 경보 규칙 생성의 기본 옵션을 사용합니다. 기본 옵션을 사용하면 쿼리, 표현식(데이터를 조작하는 데 사용되며 UI의 `WHEN` 필드에 해당), 경보가 트리거되기 위해 충족해야 하는 조건(기본 모드에서는 임계값)을 정의할 수 있습니다.

Grafana에는 시뮬레이션된 시계열 데이터를 만드는 [테스트 데이터 소스](../../datasources/testdata/index.md)가 포함되어 있습니다. 이 데이터 소스는 이 튜토리얼의 데모 환경에 포함되어 있습니다. Grafana Cloud나 자체 로컬 Grafana 인스턴스에서 작업하는 경우 **Connections** 메뉴를 통해 데이터 소스를 추가할 수 있습니다.

1. 드롭다운 메뉴에서 **TestData** 데이터 소스를 선택합니다.

1. **Alert condition** 섹션에서 다음을 수행합니다.
    - *Scenario*는 **Random Walk**로 유지합니다.
    - 리듀서 함수(`WHEN`)의 값은 `Last`로, 임계값은 `IS ABOVE 0`으로 유지합니다. 이 값을 초과하면 경보 규칙이 트리거되어야 합니다.

1. **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

    임의의 시계열 데이터가 반환되어야 합니다. 경보 규칙 상태는 `Firing`이어야 합니다.

    [그림: 발생 중인 경보의 미리보기](https://grafana.com/media/docs/alerting/random-walk-firing-alert-rule.png)

### 폴더와 레이블 추가하기

1. **Folder**에서 **+ New folder**를 클릭하고 이름을 입력합니다. 예: `metric-alerts`. 이 폴더에는 경보 규칙이 들어갑니다.

### 평가 동작 설정하기

[경보 규칙 평가](../../alerting/fundamentals/alert-rule-evaluation/index.md)는 다음 설정에 따라 경보 규칙이 트리거되는 조건을 정의합니다.

- **Evaluation group**: 모든 경보 규칙은 평가 그룹에 할당됩니다. 경보 규칙을 기존 평가 그룹에 할당하거나 새로 만들 수 있습니다.
- **Evaluation interval**: 경보 규칙을 확인하는 빈도를 결정합니다. 예를 들어 평가는 10초, 30초, 1분, 10분 등마다 이루어질 수 있습니다.
- **Pending period**: 경보 규칙을 트리거하기 위해 조건이 충족되어야 하는 기간입니다.
- **Keep firing for**: 경보 조건이 더 이상 참이 아니게 된 뒤 경보가 Firing 상태로 유지되어야 하는 기간을 정의합니다. 이 시간 동안 경보는 *Recovering* 상태가 되어 추가 알림을 억제하지만 경보는 활성 상태로 유지합니다. 노이즈가 많거나 불안정한 메트릭 때문에 경보가 발생과 해결 사이를 빠르게 오가는 경보 플래핑을 방지하는 데 도움이 됩니다.

평가를 설정하려면 다음과 같이 합니다.

1. **Evaluation group and interval**에 이름을 입력합니다. 예: `1m-evaluation`.
1. **Evaluation interval**(경보를 평가하는 빈도)을 선택합니다.
    예를 들면 `1m`(1분)마다입니다.
1. **pending period**를 `0s`(0초)로 설정하여 조건이 충족되는 순간 경보 규칙이 발생하게 합니다.
1. **Keep firing for**를 `0s`로 설정하여 조건이 더 이상 참이 아니면 경보가 즉시 발생을 멈추게 합니다. 시스템이 다시 정상이 되는 즉시 경보가 해결되기를 원할 때 사용합니다.

### 알림 설정하기

경보 알림을 받을 수신 지점을 선택합니다.

1. **Contact point** 아래의 드롭다운 메뉴에서 **Webhook**을 선택합니다.
1. 오른쪽 상단의 **Save rule and exit**를 클릭합니다.

## 경보 트리거 및 해결하기

이제 경보 규칙이 설정되었으므로 경보가 트리거되고 해결될 때마다 수신 지점에서 경보 [알림](../../alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states.md#notifications)을 받아야 합니다.

### 경보 트리거하기

만든 경보 규칙은 항상 발생하도록 설정되었으므로 평가 간격이 끝나면 웹훅 엔드포인트에서 경보 알림을 받아야 합니다.

[그림: 발생 중인 경보 알림 세부 정보](https://grafana.com/media/docs/alerting/alerting-webhook-firing-alert.png)

경보 알림 세부 정보는 경보 규칙 상태가 Firing임을 보여 주며, 경보 규칙 조건의 임계값을 초과하여 규칙을 트리거한 값을 포함합니다. 알림에는 경보 규칙 세부 정보를 볼 수 있는 링크와 [사일런스](../../alerting/configure-notifications/create-silence.md)를 추가할 수 있는 다른 링크도 포함됩니다.

### 경보 해결하기

해결된 경보 알림이 어떻게 보이는지 확인하려면 현재 경보 규칙 임계값을 수정할 수 있습니다.

경보 규칙을 편집하려면 다음과 같이 합니다.

1. **Alerting** > **Alert rules로 이동합니다**.
1. metric-alerts 폴더를 클릭하여 앞에서 만든 경보를 표시합니다.
1. 화면 오른쪽의 **edit** 버튼을 클릭합니다.
1. Threshold 표현식을 1로 늘립니다.
1. **Save rule and exit**를 클릭합니다.

임계값을 늘리면 조건이 더 이상 충족되지 않으며, 평가 간격(약 1분)이 끝나면 상태가 **“Resolved”**인 경보 알림을 받아야 합니다.

## [Grafana 경보: 다차원 경보와 라우팅 방법](https://grafana.com/tutorials/alerting-get-started-pt2/)에서 더 알아보기

!!! tip

    [Grafana 경보: 다차원 경보와 라우팅 방법](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스를 사용하고 레이블별로 알림을 수신 지점에 라우팅하는 방법을 배웁니다

[Grafana 경보: 다차원 경보와 라우팅 방법](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스를 사용하고 레이블별로 알림을 수신 지점에 라우팅하는 방법을 배웁니다.
