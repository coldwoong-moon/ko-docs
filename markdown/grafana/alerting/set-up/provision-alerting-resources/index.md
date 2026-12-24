<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 리소스 프로비저닝하기

경보 인프라는 복잡한 경우가 많으며 파이프라인의 많은 부분이 서로 다른 위치에 있는 경우가 흔합니다. 이를 여러 팀과 조직에 걸쳐 확장하는 것은 특히 어려운 작업입니다. Grafana 경보에서 경보 리소스를 가져오고 내보내면(또는 프로비저닝하면) 조직에 가장 적합한 방식으로 경보 데이터를 만들고, 관리하고, 유지할 수 있어 이 과정이 더 쉬워집니다.

경보 규칙, 수신 지점, 알림 정책, 음소거 시간, 템플릿을 가져올 수 있습니다.

가져온 경보 리소스는 가져오지 않은 경보 리소스와 같은 방식으로 Grafana UI에서 편집할 수 없습니다. 가져온 수신 지점, 알림 정책, 템플릿, 음소거 시간은 만들어진 원본에서만 편집할 수 있습니다. 예를 들어 디스크의 파일을 사용하여 경보 리소스를 관리하는 경우 Terraform이나 Grafana 안에서 데이터를 편집할 수 없습니다.

## 경보 리소스 가져오기

Grafana 경보 리소스를 가져오려면(또는 프로비저닝하려면) 아래 옵션 중에서 선택하세요.

1. 디스크의 파일을 통해 경보 규칙과 수신 지점 같은 [경보 리소스를 설정 파일을 사용하여 프로비저닝합니다](file-provisioning/index.md).

    !!! note

        - 파일로 프로비저닝된 리소스는 Grafana UI에서 편집할 수 없습니다.
        - 설정 파일을 사용한 프로비저닝은 Grafana Cloud에서 사용할 수 없습니다.

1. [Terraform을 사용하여 경보 리소스를 프로비저닝합니다](terraform-provisioning/index.md).

1. [`gcx`](gcx-provisioning/index.md)를 사용하여 명령줄에서 개별 경보 리소스를 프로비저닝하거나 관리합니다.

    !!! note

        - `gcx resources push`로 프로비저닝된 리소스는 Grafana UI에서 편집할 수 없습니다.
        - `gcx alert`로 작성한 리소스는 기본적으로 Grafana UI에서 편집할 수 있습니다.

1. [새 HTTP API](http-apis-provisioning/index.md)(`/apis`) 또는 레거시 [경보 프로비저닝 HTTP API](http-api-provisioning/index.md)를 사용하여 경보 리소스를 관리합니다.

많은 수의 경보 리소스를 관리하는 경우 도구가 API 속도 제한을 넘지 않도록 [경보 리소스를 프로비저닝할 때 API 속도 제한 피하기](../../guides/provisioning-rate-limits.md)를 참고하세요.

## 경보 리소스 내보내기

수동으로 만든 경보 리소스와 프로비저닝된 경보 리소스를 모두 내보낼 수 있습니다. 변경 사항을 적용하지 않고 경보 규칙을 편집하여 내보낼 수도 있습니다.

[`gcx`](gcx-provisioning/index.md#export-resources-for-provisioning)를 사용하여 명령줄에서 리소스를 내보낼 수도 있습니다.

다양한 내보내기 옵션에 대한 자세한 지침은 [경보 리소스 내보내기](export-alerting-resources/index.md)를 참고하세요.

## 프로비저닝된 경보 리소스 보기

Grafana에서 프로비저닝된 리소스를 보려면 다음 단계를 완료하세요.

1. Grafana 인스턴스를 엽니다.
1. Alerting으로 이동합니다.
1. 경보 리소스 폴더(예: Alert rules)를 클릭합니다.

프로비저닝된 리소스에는 **Provisioned** 레이블이 표시되어 수동으로 만들지 않았음을 분명히 알 수 있습니다.
