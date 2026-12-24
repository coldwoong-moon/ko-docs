<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/alerting-get-started-pt6/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 경보 시작하기 - 경보를 시각화에 연결하기

이 튜토리얼은 [Grafana 경보 시작하기 - 동적 레이블을 사용하여 경보 라우팅하기](https://grafana.com/tutorials/alerting-get-started-pt5/) 튜토리얼에서 이어집니다.

[동영상](https://www.youtube.com/watch?v=mqj_hN24zLU)

이 튜토리얼에서는 다음 방법을 배웁니다.

- 더 나은 시각화를 위해 경보 규칙을 시계열 패널에 연결하기
- 더 나은 컨텍스트를 위해 대시보드에서 직접 경보 어노테이션 보기
- Prometheus 쿼리 작성하기

## 시작하기 전에

- **대화형 학습 환경**
    - 또는 [대화형 학습 환경에서 이 예제를 사용해 볼](https://killercoda.com/grafana-labs/course/grafana/alerting-get-started-pt6/) 수 있습니다. 모든 종속성이 이미 설치된 완전히 구성된 환경입니다.

- **Grafana OSS**
    - Grafana 스택을 로컬에서 실행하려면 다음 애플리케이션이 설치되어 있는지 확인하세요.
        - Docker Compose(macOS 및 Windows용 Docker for Desktop에 포함)
        - Git

### Grafana 스택 설정하기

Grafana 스택을 사용하여 데이터를 관찰하려면 다음 파일을 다운로드하고 실행합니다.

1. [튜토리얼 환경 저장소](https://github.com/tonypowa/grafana-prometheus-alerting-demo.git)를 복제합니다.

    ```bash
    git clone https://github.com/tonypowa/grafana-prometheus-alerting-demo.git
    ```

1. 저장소를 복제한 디렉터리로 이동합니다.

    ```bash
    cd grafana-prometheus-alerting-demo
    ```

1. Grafana 스택을 빌드합니다.

    ```
    docker compose build
    ```

    ```bash
    docker-compose build
    ```

1. 컨테이너를 시작합니다.

    ```
    docker compose up -d
    ```

    ```bash
    docker-compose up -d
    ```

    `docker compose up -d`를 처음 실행하면 Docker가 튜토리얼에 필요한 모든 리소스를 다운로드합니다. 인터넷 연결 상태에 따라 몇 분 정도 걸릴 수 있습니다.

!!! note

    시스템에서 이미 Grafana, Loki 또는 Prometheus가 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려고 하므로 오류가 표시될 수 있습니다. 이런 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

참고:

시스템에서 이미 Grafana, Loki 또는 Prometheus가 실행 중이면 Docker 이미지가 로컬 설치에서 이미 사용 중인 포트를 사용하려고 하므로 오류가 표시될 수 있습니다. 이런 경우 서비스를 중지한 다음 명령을 다시 실행하세요.

## 사용 사례: Prometheus와 Grafana를 사용한 시스템 상태 모니터링 및 경보

이 사용 사례에서는 모니터링 구성의 일부로 시스템의 CPU, 메모리, 디스크 사용량을 모니터링하는 데 중점을 둡니다. [데모 앱](https://github.com/tonypowa/grafana-prometheus-alerting-demo)은 메트릭을 시뮬레이션하는 Python 스크립트가 포함된 스택을 실행하며, Grafana는 이 메트릭을 수집하여 시계열 시각화로 표시합니다.

이 스크립트는 **10초**마다 무작위 CPU 및 메모리 사용량 값(10%~100%)을 시뮬레이션하고 이를 Prometheus 메트릭으로 노출합니다.

### 목표

CPU와 메모리 사용량을 모니터링하는 시계열 시각화를 만들고, 임계값 기반 조건으로 경보 규칙을 정의하고, 해당 경보를 대시보드에 연결하여 임계값이 위반될 때 실시간 어노테이션을 표시합니다.

## 1단계: 메트릭을 모니터링하는 시각화 만들기

이러한 메트릭을 추적하기 위해 CPU 사용량과 메모리 소비량에 대한 시각화를 설정할 수 있습니다. 이렇게 하면 시스템의 성능을 더 쉽게 확인할 수 있습니다.

시계열 시각화는 어노테이션과 경보 규칙 상태의 형태로 더 많은 컨텍스트를 제공하는 경보 규칙을 지원합니다. 다음 단계에 따라 애플리케이션의 메트릭을 모니터링하는 시각화를 만듭니다.

1. Grafana에 로그인합니다.
    - Grafana가 실행 중이어야 하는 [http://localhost:3000](http://localhost:3000)으로 이동합니다.
    - 사용자 이름과 비밀번호: `admin`

1. 시계열 패널을 만듭니다.
    - **Dashboards**로 이동합니다.
    - **+ Create dashboard**를 클릭합니다.
    - **+ Add visualization**을 클릭합니다.
    - 데이터 소스로 **Prometheus**(데모와 함께 제공됨)를 선택합니다.
    - 패널의 제목을 입력합니다. 예: **CPU and Memory Usage**.

1. 메트릭에 대한 쿼리를 추가합니다.
    - 쿼리 영역에 다음 PromQL 쿼리를 복사하여 붙여 넣습니다.

        **아직 선택되지 않았다면 Code 모드로 전환하세요**

        ```promql
        flask_app_cpu_usage{instance="flask-prod:5000"}
        ```

    - **Run queries**를 클릭합니다.

    이 쿼리는 **prod** 환경의 시뮬레이션된 CPU 사용량 데이터를 표시합니다.

1. 메모리 사용량 쿼리를 추가합니다.
    - **+ Add query**를 클릭합니다.
    - 쿼리 영역에 다음 PromQL 쿼리를 붙여 넣습니다.

        ```promql
        flask_app_memory_usage{instance="flask-prod:5000"}
        ```

    [그림: 프로덕션의 CPU 및 메모리 사용량 메트릭을 표시하는 시계열 패널.](https://grafana.com/media/docs/alerting/cpu-mem-dash.png)

1. **Save dashboard**를 클릭합니다. 이름을 `cpu-and-memory-metrics`로 지정합니다.

이제 시계열 패널이 준비되었습니다. 메트릭을 `flask_app_cpu_usage{instance=“flask-staging:5000”}` 같은 레이블이나 `deployment` 같은 다른 레이블과 자유롭게 조합해 보세요.

## 2단계: 경보 규칙 만들기

다음 단계에 따라 경보 규칙을 수동으로 만들고 시각화에 연결합니다.

## CPU 사용량에 대한 경보 규칙 만들기

1. Grafana 사이드바에서 **Alerts & IRM > Alerting > Alert rules**로 이동합니다.
1. **+ New alert rule**을 클릭하여 새 경보를 만듭니다.

### 경보 규칙 이름 입력하기

경보 알림에 표시되므로 짧고 설명적인 이름으로 지정합니다. 예: `cpu-usage`.

### 쿼리와 경보 조건 정의하기

1. 드롭다운 메뉴에서 **Prometheus** 데이터 소스를 선택합니다.
1. 쿼리 섹션에 다음 쿼리를 입력합니다.

    **아직 선택되지 않았다면 Code 모드로 전환하세요**

    ```
    flask_app_cpu_usage{instance="flask-prod:5000"}
    ```

1. **경보 조건**
    - 경보의 임계값을 설정하기 위해 **WHEN QUERY IS ABOVE** 값으로 75를 입력합니다.
    - **Preview alert rule condition**을 클릭하여 쿼리를 실행합니다.

        [그림: Grafana에서 경보 인스턴스를 반환하는 쿼리의 미리 보기.](https://grafana.com/media/docs/alerting/alert-condition-details-prod.png)

    이 쿼리는 프로덕션 환경에 있는 Flask 애플리케이션의 CPU 사용량을 반환합니다. 이 경우 사용량은 `86.01%`로 설정된 임계값 `75%`를 초과하여 경보가 발생합니다.

### 폴더와 레이블 추가하기

1. **Folder**에서 **+ New folder**를 클릭하고 이름을 입력합니다. 예: `system-metrics`. 이 폴더에 경보 규칙이 들어 있습니다.

### 평가 동작 설정하기

1. + **New evaluation group**을 클릭합니다. 이름을 `system-usage`로 지정합니다.
1. **Evaluation interval**(경보가 평가되는 빈도)을 선택합니다. `1m`을 선택합니다.
1. 조건이 충족되는 순간 경보 규칙이 발생하도록 **pending period**를 `0s`(None)로 설정합니다(시연을 위해 대기 시간을 최소화합니다).
1. 조건이 더 이상 참이 아니면 즉시 경보 발생이 중지되도록 **Keep firing for**를 `0s`로 설정합니다.

### 알림 설정하기

- **Contact point**를 선택합니다. 수신 지점이 없으면 [수신 지점](../../alerting/configure-notifications/manage-contact-points/index.md#add-a-contact-point)을 추가합니다.

    빠른 테스트를 위해 [webhook.site](https://webhook.site/)의 공개 webhook을 사용하여 경보 알림을 캡처하고 살펴볼 수 있습니다. 이 방법을 선택하는 경우 수신 지점의 드롭다운 메뉴에서 **Webhook**을 선택하세요.

### 알림 메시지 설정하기

이 경보 규칙을 시각화에 연결하려면 [**Link dashboard and panel**](../../alerting/alerting-rules/link-alert-rules-to-panels.md#link-alert-rules-to-panels)을 클릭합니다

- 대시보드가 들어 있는 폴더를 선택합니다. 이 경우 **system-metrics**입니다
- **cpu-and-memory-metrics** 시각화를 선택합니다
- **confirm**을 클릭합니다

이 경보 규칙을 시각화에 성공적으로 연결했습니다!

CPU 사용량이 정의된 임계값을 초과하면 이벤트를 표시하는 어노테이션이 그래프에 나타나야 합니다. 마찬가지로 경보가 해결되면 정상으로 돌아온 순간을 나타내는 또 다른 어노테이션이 추가됩니다.

메모리 사용량 메트릭(`flask_app_memory_usage{instance="flask-prod:5000"`})을 사용하여 두 번째 경보 규칙을 추가해 보고 여러 경보를 결합하면 대시보드가 어떻게 향상되는지 확인해 보세요.

경보가 대시보드 패널에 연결된 지금 대시보드가 어떻게 보이는지 확인하세요.

## 3단계: 메트릭과 경보 어노테이션 시각화하기

경보 규칙이 시각화에 연결되면 연결된 패널에 **상태 표시기**(색상이 있는 하트 아이콘으로, 경보가 **Alerting** 상태이면 빨간색 하트, **Normal** 상태이면 녹색 하트)로 표시되어야 합니다. 또한 어노테이션은 경보가 트리거된 시간과 같은 유용한 컨텍스트를 제공합니다.

[그림: 상태 표시기와 어노테이션을 표시하는 시계열 패널.](https://grafana.com/media/docs/alerting/alert-in-panel.png)

## 4단계: 알림 받기

마지막으로 경보 과정의 일부로 연결된 수신 지점에서 알림을 받아야 합니다. 이메일로 경보를 받는 경우 기본 이메일 템플릿에는 두 개의 버튼이 포함됩니다.

- **View dashboard**: 경보가 발생한 패널이 있는 대시보드로 연결됩니다

- **View panel**: 경보가 트리거된 개별 패널로 직접 연결됩니다

[그림: 패널과 대시보드에 대한 링크가 있는 경보 알림.](https://grafana.com/media/docs/alerting/email-notification-w-url.png)

어느 버튼을 클릭하든 경보와 관련된 시간 범위가 미리 적용된 상태로 Grafana가 열립니다.

기본적으로 이 URL에는 경보 이벤트 전후의 시간 범위(경보 전후 1시간)를 반영하는 `from`과 `to` 쿼리 [매개변수](../../alerting/configure-notifications/template-notifications/reference.md#alert)가 포함됩니다. 이를 통해 경보가 발생한 시간 범위로 바로 이동하여 무슨 일이 있었는지 더 쉽게 분석할 수 있습니다.

더 의도적인 시간 범위를 정의하려면 [알림 템플릿](../../alerting/configure-notifications/template-notifications/examples.md#print-a-link-to-a-dashboard-with-time-range)을 사용하여 알림을 사용자 지정할 수 있습니다. 템플릿을 사용하면 `from`과 `to` 값을 명시적으로 설정하여 사용자가 대시보드 링크를 따라갈 때 보게 되는 내용을 더 정밀하게 제어할 수 있습니다. 최종 URL은 사용자 지정 어노테이션(예: `MyDashboardURL`)과 알림 템플릿에서 계산되는 `from` 및 `to` 매개변수를 사용하여 구성됩니다.

## 결론

이제 Prometheus 기반 경보 규칙을 Grafana 시각화에 연결하여 대시보드에 경보 어노테이션과 상태 표시기로 실시간 컨텍스트를 제공하게 되었습니다. 메트릭과 함께 경보를 시각화하면 대응 담당자가 무슨 일이 언제 일어나고 있는지 빠르게 이해할 수 있습니다. 또한 경보 알림에 영향을 받는 대시보드나 패널에 대한 직접 링크를 포함하여, 팀이 더 빠른 문제 해결을 위해 적절한 시간 범위로 바로 이동하도록 돕는 방법도 살펴보았습니다.

이 튜토리얼을 개선할 피드백이나 아이디어가 있나요? [알려 주세요](https://github.com/grafana/tutorials/issues/new).
