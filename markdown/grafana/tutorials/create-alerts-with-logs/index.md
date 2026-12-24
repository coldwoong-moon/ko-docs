<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/create-alerts-with-logs/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 로그 데이터로 경보 규칙을 만드는 방법

Loki는 로그를 저장하고 각 로그 스트림의 레이블만 인덱싱합니다. Grafana 경보와 함께 Loki를 사용하는 것은 환경에서 무슨 일이 일어나고 있는지 추적하는 강력한 방법입니다. 로그 줄의 내용을 기반으로 메트릭 경보 규칙을 만들어 팀에 알릴 수 있습니다. 더 좋은 점은 로그 메시지의 레이블 데이터를 경보 알림에 직접 추가할 수 있다는 것입니다.

이 튜토리얼에서는 다음을 수행합니다.

- 샘플 로그를 생성하고 Grafana Alloy로 수집합니다.
- Loki 쿼리(LogQL)를 기반으로 경보 규칙을 만듭니다.
- 경보 알림을 보낼 웹훅 수신 지점을 만듭니다.

!!! tip

    [Grafana 경보 시작하기 - 2부](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스와 알림 라우팅을 살펴보며 기술을 발전시킬 수 있습니다.

> [Grafana 경보 시작하기 - 2부](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스와 알림 라우팅을 살펴보며 기술을 발전시킬 수 있습니다.

## 시작하기 전에

이 튜토리얼을 따라 하는 방법은 여러 가지입니다.

- **Grafana OSS**

    Grafana 스택을 로컬에서 실행하려면 다음 애플리케이션이 설치되어 있는지 확인하세요.

    - [Docker Compose](https://docs.docker.com/get-docker/)(macOS 및 Windows용 Docker for Desktop에 포함됨)

- **대화형 학습 환경**
    - 또는 [대화형 학습 환경에서 이 예제를 사용해 볼](https://killercoda.com/grafana-labs/course/grafana/alerting-loki-logs) 수 있습니다. 모든 종속성이 이미 설치되어 완전히 설정된 환경입니다.

## Grafana 스택 설정하기

Grafana 스택을 사용한 데이터 관찰을 시연하기 위해 다음 파일을 다운로드하여 실행합니다.

1. 이 튜토리얼용 폴더를 만든 다음 이 튜토리얼의 Docker Compose 파일, Alloy 설정, Grafana 데이터 소스 프로비저닝 파일을 다운로드하여 저장합니다. Alloy가 샘플 로그를 읽어 오는 `logs` 폴더도 만듭니다.

    ```bash
    mkdir alerts-with-logs && cd alerts-with-logs
    wget https://raw.githubusercontent.com/grafana/tutorial-environment/master/loki-logs/docker-compose.yaml
    wget https://raw.githubusercontent.com/grafana/tutorial-environment/master/loki-logs/config.alloy
    mkdir -p provisioning/datasources logs
    wget -P provisioning/datasources https://raw.githubusercontent.com/grafana/tutorial-environment/master/loki-logs/provisioning/datasources/datasources.yaml
    ```

2. Grafana 스택을 실행합니다.

    ```bash
    docker compose up -d
    ```

`docker compose up -d`를 처음 실행하면 Docker가 튜토리얼에 필요한 모든 리소스를 다운로드합니다. 인터넷 연결 상태에 따라 몇 분 정도 걸릴 수 있습니다.

!!! note

    시스템에서 이미 Grafana, Loki 또는 Prometheus가 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려고 하므로 오류가 표시될 수 있습니다. 이런 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

> 시스템에서 이미 Grafana, Loki 또는 Prometheus를 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려 하므로 오류가 표시될 수 있습니다. 이 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

## 샘플 로그 생성하기

로그를 기반으로 경보 규칙을 만드는 방법을 시연하기 위해 Grafana에서 일반적인 모니터링 데이터를 시뮬레이션하는 현실적인 로그 항목을 생성하는 스크립트를 사용합니다. 이 스크립트를 실행하면 로그가 계속 출력되며, 각 로그에는 타임스탬프, HTTP 메서드(GET 또는 POST), 상태 코드(성공은 200, 실패는 500), 밀리초 단위의 요청 기간이 포함됩니다.

1. 로그를 생성하는 Python 파일을 다운로드하여 저장합니다.

    ```bash
    wget https://raw.githubusercontent.com/grafana/tutorial-environment/master/app/loki/web-server-logs-simulator.py
    ```

1. 로그를 생성하는 Python 스크립트를 실행합니다.

    ```bash
    python3 ./web-server-logs-simulator.py | tee -a logs/web_requests.log
    ```

### 스크립트 문제 해결

Explore에 샘플 로그가 표시되지 않으면 다음을 확인하세요.

- 출력 파일이 있나요? `logs/web_requests.log`를 확인하여 로그가 있는지 봅니다.
- 파일이 비어 있으면 위 단계에 따라 파일을 만들었는지 확인합니다.
- 파일이 있으면 alloy 컨테이너가 실행 중인지 확인합니다.
- Grafana Explore에서 시간 범위가 최근 5분으로만 설정되어 있는지 확인합니다.

## 수신 지점 만들기

Grafana는 오픈 소스 관측 가능성 도구일 뿐 아니라 자체 내장 경보 서비스도 갖추고 있습니다. 즉, 데이터에 관심 있는 이벤트가 있을 때마다 알림을 받을 수 있으며 시각화에서 이러한 이벤트를 그래프로 볼 수도 있습니다.

이 단계에서는 새 수신 지점을 설정합니다. 이 수신 지점은 [웹훅 통합](../../alerting/configure-notifications/manage-contact-points/integrations/webhook-notifier.md)을 사용합니다. 이 수신 지점은 *webhooks* 통합을 사용합니다. 이 통합이 동작하려면 웹훅 통합이 경보를 받을 엔드포인트도 필요합니다. [Webhook.site](https://webhook.site/)를 사용하면 테스트 엔드포인트를 빠르게 설정할 수 있습니다. 이렇게 하면 경보가 실제로 어딘가로 알림을 보내고 있는지 확인할 수 있습니다.

1. 브라우저에서 Grafana Cloud 계정에 **로그인**합니다.

    OSS 사용자: 로그인하려면 Grafana가 실행 중이어야 하는 [http://localhost:3000](http://localhost:3000)으로 이동합니다.

1. 다른 탭에서 [Webhook.site](https://webhook.site/)로 이동합니다.
1. Your unique URL을 복사합니다.

1. Grafana가 실행 중이어야 하는 [http://localhost:3000](http://localhost:3000)으로 이동합니다.
1. 다른 탭에서 [Webhook.site](https://webhook.site/)로 이동합니다.
1. Your unique URL을 복사합니다.

이제 웹훅 엔드포인트가 첫 번째 요청을 기다리고 있습니다.

다음으로 웹훅 엔드포인트로 알림을 보내도록 Grafana 경보 UI에서 수신 지점을 설정해 보겠습니다.

1. Grafana로 돌아갑니다. Grafana 사이드바에서 **Alerting** > **Notification configuration**을 클릭한 다음 **Contact points** 탭을 선택합니다.
1. **+ New contact point**를 클릭합니다.
1. **Name**에 **Webhook**을 입력합니다.
1. **Integration**에서 **Webhook**을 선택합니다.
1. **URL**에 웹훅 엔드포인트의 주소를 붙여 넣습니다.
1. **Test**를 클릭한 다음 **Send test notification**을 클릭하여 웹훅 엔드포인트로 테스트 경보를 보냅니다.
1. *Webhook.site*로 다시 이동합니다. 이제 왼쪽에 `POST /` 항목이 있습니다. 클릭하여 Grafana가 보낸 정보를 확인합니다.

    [그림: Webhook.site의 POST 항목](https://grafana.com/media/docs/alerting/alerting-webhook-detail.png)

1. Grafana로 돌아가 **Save contact point**를 클릭합니다.

더미 웹훅 엔드포인트를 만들고 Grafana에서 새 경보 수신 지점을 만들었습니다. 이제 경보 규칙을 만들어 이 새 통합에 연결할 수 있습니다.

## 경보 규칙 만들기

다음으로 경보 규칙이 트리거되고 해결될 때마다 알림을 받도록 Grafana 경보 안에 [경보 규칙](../../alerting/fundamentals/alert-rule-evaluation/index.md)을 설정하겠습니다.

1. Grafana에서 **Alerting** > **Alert rules로 이동합니다**.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다. 경보 알림에 표시되므로 짧고 설명적으로 지정하세요. 예를 들면 **web-requests-logs**입니다.

### 쿼리와 경보 조건 정의하기

이 절에서는 Grafana 관리형 경보 규칙 생성의 기본 옵션을 사용합니다. 기본 옵션을 사용하면 쿼리, 표현식(데이터를 조작하는 데 사용되며 UI의 `WHEN` 필드에 해당), 경보가 트리거되기 위해 충족해야 하는 조건(기본 모드에서는 임계값)을 정의할 수 있습니다.

1. 드롭다운에서 **Loki** 데이터 소스를 선택합니다.
1. 쿼리 편집기는 기본적으로 **Code** 모드로 열립니다. 대신 **Builder** 모드가 표시되면 오른쪽의 **Code**를 클릭합니다.
1. 아래 쿼리를 붙여 넣습니다.

    ```
    sum by (message)(count_over_time({filename="/var/log/web_requests.log"} != "status=200" | pattern "<_> <message> duration<_>" [10m]))
    ```

    이 쿼리는 상태 코드가 200(OK)이 아닌 로그 줄의 수를 센 다음 **인스턴트 쿼리**와 대괄호로 표시된 시간 간격을 사용하여 메시지 유형별로 결과 집합을 합산합니다. LogQL 패턴 파서를 사용하여 로그 줄의 level, method, url, status가 포함된 `message`라는 새 레이블을 추가합니다.

    **explain query** 토글 버튼을 사용하여 쿼리 구문에 대한 전체 설명을 볼 수 있습니다. 선택적인 로그 생성 스크립트는 아래와 비슷한 샘플 로그 줄을 만듭니다.

    ```
    2023-04-22T02:49:32.562825+00:00 level=info method=GET url=test.com status=200 duration=171ms
    ```

    !!! note

        자체 로그를 사용하는 경우 로그 메시지와 일치하도록 LogQL 쿼리를 수정하세요. [패턴 파서](https://grafana.com/docs/loki/latest/logql/log_queries/#pattern)를 이해하려면 Loki 문서를 참고하세요.

    자체 로그를 사용하는 경우 로그 메시지와 일치하도록 LogQL 쿼리를 수정하세요. [패턴 파서](https://grafana.com/docs/loki/latest/logql/log_queries/#pattern)를 이해하려면 Loki 문서를 참고하세요.

1. **Alert condition** 섹션에서 조건이 **WHEN QUERY IS ABOVE** `0`으로 되어 있는지 확인합니다. 이는 기본값이며 `0`은 경보 규칙이 트리거되어야 하는 임계값입니다. 이 값을 초과하면 트리거됩니다.

1. **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

    상태 코드가 200(OK)이 아니고 경보 조건을 충족한 로그 줄의 경보 인스턴스가 반환되어야 합니다. 경보 규칙이 발생하는 조건은 임계값 `0`을 초과하는 모든 경우입니다. Loki 쿼리가 0개를 초과하는 경보 인스턴스를 반환했으므로 경보 규칙은 `Firing`입니다.

    [그림: 발생 중인 경보 인스턴스의 미리보기](https://grafana.com/media/docs/alerting/firing-loki-alert-rule.png)

### 평가 동작 설정하기

[경보 규칙 평가](../../alerting/fundamentals/alert-rule-evaluation/index.md)는 다음 설정에 따라 경보 규칙이 트리거되는 조건을 정의합니다.

- **Evaluation group**: 모든 경보 규칙은 평가 그룹에 할당됩니다. 경보 규칙을 기존 평가 그룹에 할당하거나 새로 만들 수 있습니다.
- **Evaluation interval**: 경보 규칙을 확인하는 빈도를 결정합니다. 예를 들어 평가는 10초, 30초, 1분, 10분 등마다 이루어질 수 있습니다.
- **Pending period**: 경보 규칙을 트리거하기 위해 조건이 충족되어야 하는 기간입니다.
- **Keep firing for**: 경보 조건이 더 이상 참이 아니게 된 뒤 경보가 Firing 상태로 유지되어야 하는 기간을 정의합니다. 이 시간 동안 경보는 *Recovering* 상태가 되어 추가 알림을 억제하지만 경보는 활성 상태로 유지합니다. 노이즈가 많거나 불안정한 메트릭 때문에 경보가 발생과 해결 사이를 빠르게 오가는 경보 플래핑을 방지하는 데 도움이 됩니다.

평가를 설정하려면 다음과 같이 합니다.

1. **Folder**에서 **+ New folder**를 클릭하고 이름을 입력합니다. 예: *web-server-alerts*. 이 폴더에는 경보가 들어갑니다.
1. **Evaluation group and interval**에서 **+ New evaluation group**을 클릭합니다.
1. **Evaluation group name**에 *1m-evaluation*을 입력합니다.
1. 경보 규칙이 1분마다 평가되도록 **Evaluation interval**을 `1m`(1분)으로 유지한 다음 **Create**를 클릭합니다.
1. 대기 기간을 `0s`(0초)로 설정하여 조건이 충족되는 순간 경보 규칙이 발생하게 합니다.
1. **Keep firing for**를 `0s`로 설정하여 조건이 더 이상 참이 아니면 경보가 즉시 발생을 멈추게 합니다. 시스템이 다시 정상이 되는 즉시 경보가 해결되기를 원할 때 사용합니다.

### 레이블과 알림 설정하기

경보 알림을 받을 수신 지점을 선택합니다.

1. **Contact point** 아래의 드롭다운 메뉴에서 **Webhook**을 선택합니다.
1. 페이지 하단의 **Save**를 클릭합니다.

## 경보 규칙 트리거하기

Python 스크립트가 경보 규칙 조건과 일치하는 로그 데이터를 계속 생성하므로 평가 간격이 끝나면 웹훅 엔드포인트에서 경보 알림을 받아야 합니다.

[그림: 발생 중인 경보 알림 세부 정보](https://grafana.com/media/docs/alerting/alerting-webhook-firing-alert.png)

!!! tip

    [Grafana 경보 시작하기 - 2부](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스와 알림 라우팅을 살펴보며 기술을 발전시킬 수 있습니다.

> [Grafana 경보 시작하기 - 2부](https://grafana.com/tutorials/alerting-get-started-pt2/)에서는 경보 인스턴스와 알림 라우팅을 살펴보며 기술을 발전시킬 수 있습니다.
