<!-- 원문: https://prometheus.io/docs/tutorials/visualizing_metrics_using_grafana/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Grafana를 사용한 메트릭 시각화

이 튜토리얼에서는 [Grafana](https://github.com/grafana/grafana)를 사용해 [이전 튜토리얼](instrumenting_http_server_in_go.md)에서 계측한 `ping_request_count` 메트릭을 시각화하는 간단한 대시보드를 만듭니다.

Prometheus로 쿼리하고 그래프를 볼 수 있는데 왜 Grafana 같은 도구를 사용해야 하는지 궁금할 수 있습니다. Prometheus에서 쿼리를 실행할 때 보는 그래프는 임시 쿼리를 실행하기 위한 것이기 때문입니다.
Grafana와 [콘솔 템플릿](../visualization/consoles.md)이 그래프를 만드는 두 가지 권장 방법입니다.

## Grafana 설치와 설정

운영 체제에 맞게 [여기](https://grafana.com/docs/grafana/latest/installation/requirements/#supported-operating-systems)의 단계를 따라 Grafana를 설치하고 실행합니다.

Grafana를 설치하고 실행한 뒤 브라우저에서 [http://localhost:3000](http://localhost:3000)으로 이동합니다. 기본 자격 증명인 사용자 이름 `admin`과 비밀번호 `admin`으로 로그인하고 새 자격 증명을 설정합니다.

## Grafana에 Prometheus를 데이터 소스로 추가하기
사이드바의 톱니바퀴 아이콘을 클릭하고 `Data Sources`를 선택하여 Grafana에 데이터 소스를 추가합니다.
> ⚙ > Data Sources

Data Sources 화면에서 Grafana가 Graphite, PostgreSQL 등 여러 데이터 소스를 지원함을 볼 수 있습니다. Prometheus를 선택해 설정합니다.

HTTP 섹션 아래에 URL로 [http://localhost:9090](http://localhost:9090)을 입력하고 `Save and Test`를 클릭합니다.

<iframe width="560" height="315" src="https://www.youtube.com/embed/QT66dU_h9lo" frameborder="0" allowfullscreen></iframe>

## 첫 번째 대시보드 만들기

Prometheus를 데이터 소스로 성공적으로 추가했습니다. 다음으로 이전 튜토리얼에서 계측한 `ping_request_count` 메트릭에 대한 첫 번째 대시보드를 만들겠습니다.

1. 사이드바의 `+` 아이콘을 클릭하고 `Dashboard`를 선택합니다.
2. 다음 화면에서 `Add new panel` 버튼을 클릭합니다.
3. `Query` 탭에 PromQL 쿼리를 입력합니다. 이 경우 `ping_request_count`만 입력합니다.
4. `ping` 엔드포인트에 몇 번 접근하고 그래프를 새로 고쳐 예상대로 작동하는지 확인합니다.
4. 오른쪽 섹션의 `Panel Options` 아래에서 `Title`을 `Ping Request Count`로 설정합니다.
5. 오른쪽 모서리의 저장 아이콘을 클릭하여 대시보드를 저장합니다.

<iframe width="560" height="315" src="https://www.youtube.com/embed/giVZHO6akRA" frameborder="0" allowfullscreen></iframe>
