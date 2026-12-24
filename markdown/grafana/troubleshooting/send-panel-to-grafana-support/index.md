<!-- 원문: https://grafana.com/docs/grafana/latest/troubleshooting/send-panel-to-grafana-support/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Labs 지원팀에 패널 보내기

시각화에 문제가 발생하면 패널 JSON 모델을 Grafana Labs 기술 지원팀에 보내 문제 해결을 도와 달라고 요청할 수 있습니다.

보내는 패널에는 모든 쿼리 응답 데이터와 모든 시각화 설정이 포함됩니다. 패널을 받으면 Grafana Labs 기술 지원팀은 데이터를 로컬 버전의 Grafana로 가져와 문제를 조사하기 시작합니다.

1. Grafana Labs에 보내려는 패널이 포함된 대시보드를 엽니다.

1. 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 작업 메뉴를 표시합니다.

1. 메뉴를 클릭하고 **More > Get help**를 선택합니다.

    Grafana가 Grafana Labs 기술 지원팀에 보낼 데이터가 포함된 독립 실행형 지원 대시보드를 엽니다.

    iframe을 활성화하면 지원 대시보드에 다음 그림과 비슷한 시각화가 포함됩니다.

    [그림: 지원 패널](https://grafana.com/static/img/docs/troubleshooting/grafana-support-panel.png)

1. Github를 통해 Grafana Labs에 패널 데이터를 보내려면 다음을 수행합니다.

    a. **Copy to clipboard**를 클릭합니다.

    b. [Grafana/Grafana](https://github.com/grafana/grafana) 저장소에서 이슈를 만들고 지원 대시보드의 내용을 붙여 넣습니다.

1. 지원 티켓을 통해 Grafana Labs에 패널 데이터를 보내려면 다음을 수행합니다.

    a. **Dashboard**를 클릭합니다.

    Grafana가 지원 대시보드를 TXT 파일로 다운로드합니다.

    b. Grafana Labs 기술 지원팀에 보내는 지원 티켓에 TXT 파일을 첨부합니다.
